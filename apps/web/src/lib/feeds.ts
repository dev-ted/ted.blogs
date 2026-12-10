import { payloadFetch } from './payload/client'
import type { Paginated, PostSummary } from './payload/types'

const published = { _status: { equals: 'published' } }

export const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

export const feedHeaders = (type: string) => ({
  'Content-Type': `${type}; charset=utf-8`,
  'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
})

export const allPosts = (limit = 0) =>
  payloadFetch<Paginated<PostSummary>>('posts', {
    where: published,
    sort: '-publishedAt',
    select: { slug: true, title: true, excerpt: true, publishedAt: true, updatedAt: true, author: true },
    ...(limit ? { limit } : { pagination: false }),
  })

export const allSlugs = (collection: 'categories' | 'tags' | 'authors') =>
  payloadFetch<Paginated<{ slug: string; updatedAt: string }>>(collection, { select: { slug: true, updatedAt: true }, pagination: false, depth: 0 })
