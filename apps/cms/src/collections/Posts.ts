import { sql } from '@payloadcms/db-postgres'
import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { CollectionConfig } from 'payload'
import {
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
  lexicalHTMLField,
} from '@payloadcms/richtext-lexical'

import { editorWrites } from '../access'
import { codeBlock } from '../blocks/code'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'
import { WEB_URL } from '../lib/env'
import { htmlConverters, readingTime } from '../lib/lexical'

const previewURL = (slug: unknown) =>
  `${WEB_URL}/api/preview?secret=${encodeURIComponent(process.env.PREVIEW_SECRET ?? '')}&path=${encodeURIComponent(`/posts/${String(slug ?? '')}`)}`

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'author', 'publishedAt', 'views', '_status'],
    livePreview: { url: ({ data }) => previewURL(data?.slug) },
    preview: (doc) => previewURL(doc?.slug),
  },
  access: {
    // Anonymous readers only ever see published posts; the web app's API key can read drafts.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    ...editorWrites,
  },
  endpoints: [
    {
      // POST /api/posts/view { slug, visitor } — called by the web app with its API key. Counts once per
      // visitor per post per UTC day (see PostViews). Plain SQL on purpose: no version, no hooks, so a
      // view never purges the CDN cache.
      path: '/view',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
        const { slug, visitor } = ((await req.json?.()) ?? {}) as { slug?: unknown; visitor?: unknown }
        if (typeof slug !== 'string' || !/^[a-z0-9-]{1,200}$/.test(slug)) return Response.json({ error: 'Bad slug' }, { status: 400 })
        if (typeof visitor !== 'string' || !/^[a-f0-9]{64}$/.test(visitor)) return Response.json({ error: 'Bad visitor' }, { status: 400 })
        const db = (req.payload.db as unknown as PostgresAdapter).drizzle
        const day = new Date().toISOString().slice(0, 10)
        await db.execute(sql`
          with first as (
            insert into post_views (visitor, slug, day, updated_at, created_at)
            values (${visitor}, ${slug}, ${day}, now(), now())
            on conflict do nothing
            returning 1
          )
          update posts set views = coalesce(views, 0) + 1
          where slug = ${slug} and _status = 'published' and exists (select 1 from first)`)
        // ponytail: prune on ~2% of calls instead of a cron job.
        if (Math.random() < 0.02) {
          const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
          await db.execute(sql`delete from post_views where day < ${yesterday}`)
        }
        return new Response(null, { status: 204 })
      },
    },
  ],
  versions: {
    drafts: { autosave: { interval: 375 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  hooks: {
    ...revalidateHooks,
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        data.readingTime = readingTime(data.content)
        // The live count only changes through /view. Publishing copies the draft's (stale) copy over the
        // post, so always carry the current database value forward instead.
        if (originalDoc?.id) {
          const { rows } = await (req.payload.db as unknown as PostgresAdapter).drizzle.execute(
            sql`select views from posts where id = ${originalDoc.id}`,
          )
          data.views = Number((rows[0] as { views?: unknown } | undefined)?.views ?? 0)
        }
        if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 220, admin: { description: 'Shown on cards and used as the default meta description.' } },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => f.key !== 'heading'),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          BlocksFeature({ blocks: [codeBlock] }),
          EXPERIMENTAL_TableFeature(),
          FixedToolbarFeature(),
        ],
      }),
    },
    {
      name: 'references',
      type: 'array',
      admin: { description: 'Sources this post relies on: docs, specs, articles, repos. Shown as a numbered list at the end of the post.', initCollapsed: true },
      labels: { singular: 'Reference', plural: 'References' },
      fields: [
        { type: 'row', fields: [
          { name: 'title', type: 'text', required: true, admin: { width: '50%' } },
          { name: 'url', type: 'text', required: true, admin: { width: '50%' }, validate: (v: unknown) => (typeof v === 'string' && /^https?:\/\/\S+$/.test(v)) || 'Use a full http(s) link.' },
        ] },
        { type: 'row', fields: [
          { name: 'publisher', type: 'text', admin: { width: '50%', placeholder: 'e.g. MDN, React docs, W3C' } },
          { name: 'accessed', type: 'date', admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } } },
        ] },
      ],
    },
    lexicalHTMLField({ htmlFieldName: 'contentHtml', lexicalFieldName: 'content', converters: htmlConverters }),
    slugField(),
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true, admin: { position: 'sidebar' } },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', index: true, admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    // Unused since the home page became one list; hidden rather than dropped to avoid a migration.
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
    {
      name: 'views',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true, description: 'Readers on the blog, counted once per browser per day.' },
    },
    { name: 'readingTime', type: 'number', admin: { position: 'sidebar', readOnly: true, description: 'Minutes, calculated on save.' } },
  ],
}
