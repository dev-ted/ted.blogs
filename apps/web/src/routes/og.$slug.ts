import { createFileRoute } from '@tanstack/react-router'

import { renderOg } from '@/lib/og'
import { payloadFetch } from '@/lib/payload/client'
import type { Category, Paginated, PostSummary } from '@/lib/payload/types'

/**
 * Per-post share image (PNG, since social sites don't accept SVG). Rendered once, then served from
 * the edge for a week; publishing purges it with the rest of the site's cache tag.
 */
export const Route = createFileRoute('/og/$slug')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const res = await payloadFetch<Paginated<PostSummary>>('posts', {
          where: { and: [{ _status: { equals: 'published' } }, { slug: { equals: params.slug } }] },
          select: { title: true, slug: true, readingTime: true, categories: true },
          limit: 1,
          depth: 1,
        }).catch(() => null)
        const post = res?.docs[0]
        if (!post) return new Response('Not found', { status: res ? 404 : 503, headers: { 'Cache-Control': 'no-store' } })

        const category = post.categories?.find((c): c is Category => typeof c === 'object')
        const png = await renderOg({ title: post.title, slug: post.slug, topic: category?.title ?? null, tint: category?.tint ?? null, readingTime: post.readingTime ?? null })
        return new Response(new Uint8Array(png), {
          headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' },
        })
      },
    },
  },
})
