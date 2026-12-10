/**
 * Turn a Markdown draft into a Payload draft post: `pnpm post:import content/posts/<slug>.md`
 * Creates the post or updates the draft with the same slug. Never publishes; that stays a human step.
 */
import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { getPayload } from 'payload'
import type { RichTextField } from 'payload'
import { parse } from 'yaml'

type Front = {
  title: string
  slug?: string
  excerpt: string
  author?: string
  categories?: string[]
  tags?: string[]
  references?: { title: string; url: string; publisher?: string; accessed?: string }[]
}

const file = process.argv.find((a) => a.endsWith('.md'))
if (!file) throw new Error('Usage: pnpm post:import content/posts/<slug>.md')
const raw = readFileSync(resolve(process.env.INIT_CWD ?? process.cwd(), file), 'utf8')
const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw)
if (!match) throw new Error(`${file}: missing --- frontmatter ---`)
const front = parse(match[1]!) as Front
const markdown = match[2]!.trim()
if (!front.title || !front.excerpt) throw new Error(`${file}: frontmatter needs title and excerpt`)
if (/!\[[^\]]*\]\(/.test(markdown)) console.warn('⚠ Markdown images are not imported. Upload them in the admin and insert them there.')

const payload = await getPayload({ config })
const posts = payload.collections.posts.config
const field = posts.flattenedFields.find((f) => f.name === 'content') as RichTextField
const content = convertMarkdownToLexical({ editorConfig: editorConfigFactory.fromField({ field }), markdown })

const ids = async (collection: 'categories' | 'tags' | 'authors', slugs: string[] = []) => {
  if (!slugs.length) return []
  const { docs } = await payload.find({ collection, where: { slug: { in: slugs } }, limit: slugs.length, depth: 0 })
  const missing = slugs.filter((s) => !docs.some((d) => d.slug === s))
  if (missing.length) console.warn(`⚠ No ${collection} with slug: ${missing.join(', ')} (create them in the admin)`)
  return docs.map((d) => d.id)
}

const [author] = front.author ? await ids('authors', [front.author]) : (await payload.find({ collection: 'authors', limit: 1, depth: 0 })).docs.map((d) => d.id)
if (!author) throw new Error('No author found. Create one in the admin first.')

const data = {
  title: front.title,
  excerpt: front.excerpt,
  content: content as never,
  author,
  categories: await ids('categories', front.categories),
  tags: await ids('tags', front.tags),
  references: (front.references ?? []).map((r) => ({ ...r, accessed: r.accessed ? `${r.accessed}T12:00:00.000Z` : undefined })),
  ...(front.slug ? { slug: front.slug } : {}),
}

const slug = front.slug ?? file.split('/').pop()!.replace(/\.md$/, '')
const existing = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, draft: true, limit: 1, depth: 0 })
const doc = existing.docs[0]
  ? await payload.update({ collection: 'posts', id: existing.docs[0].id, data: { ...data, slug }, draft: true })
  : await payload.create({ collection: 'posts', data: { ...data, slug }, draft: true })

console.log(`✓ Draft saved: ${doc.title}\n  ${process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3001'}/admin/collections/posts/${doc.id}`)
process.exit(0)
