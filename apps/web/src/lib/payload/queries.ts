import { createServerFn } from '@tanstack/react-start'
import { getCookie, getRequestHeader, getRequestIP, setResponseHeader } from '@tanstack/react-start/server'
import { createHash } from 'node:crypto'

import { secretMatches } from '@/lib/secret'
import { PUBLIC_CACHE } from '@/start'

import { PayloadError, baseUrl, payloadFetch } from './client'
import type { SearchDoc } from '@/lib/search'

import type { Author, Category, Paginated, Post, PostSummary, Tag } from './types'

export const PAGE_SIZE = 9
export const PREVIEW_COOKIE = 'ted_preview'

const listSelect = { select: { content: false, contentHtml: false } }
const published = { _status: { equals: 'published' } }

export type PostFilter = { page?: number; category?: number; tag?: number; author?: number; limit?: number }

function postWhere({ category, tag, author }: PostFilter) {
  const and: Record<string, unknown>[] = [published]
  if (category) and.push({ categories: { in: [category] } })
  if (tag) and.push({ tags: { in: [tag] } })
  if (author) and.push({ author: { equals: author } })
  return { and }
}

const fetchPosts = (filter: PostFilter) =>
  payloadFetch<Paginated<PostSummary>>('posts', {
    ...listSelect,
    where: postWhere(filter),
    sort: '-publishedAt',
    limit: filter.limit ?? PAGE_SIZE,
    page: filter.page ?? 1,
  })

const bySlug = async <T>(collection: string, slug: string) => {
  const res = await payloadFetch<Paginated<T>>(collection, { where: { slug: { equals: slug } }, limit: 1 })
  return res.docs[0] ?? null
}

/**
 * Server functions are plain GET requests, so the CDN can cache them like pages. Client-side
 * navigation then costs no CMS query until the next publish purges the cache.
 */
const edgeCache = () => setResponseHeader('Cache-Control', PUBLIC_CACHE)

/** True when the visitor came through /api/preview with the right secret. */
const isPreview = () => {
  const secret = process.env.PREVIEW_SECRET
  return secretMatches(getCookie(PREVIEW_COOKIE), secret)
}

export const getHome = createServerFn({ method: 'GET' })
  .validator((page: number) => page)
  .handler(async ({ data: page }) => {
    edgeCache()
    const [latest, featured] = await Promise.all([
      fetchPosts({ page }),
      payloadFetch<Paginated<PostSummary>>('posts', {
        ...listSelect,
        where: { and: [published, { featured: { equals: true } }] },
        sort: '-publishedAt',
        limit: 4,
      }),
    ])
    return { latest, featured: featured.docs }
  })

export const getPost = createServerFn({ method: 'GET' })
  .validator((input: { slug: string; preview?: boolean }) => input)
  .handler(async ({ data: { slug, preview } }) => {
    // Preview requests have their own URL (?preview=1) and are never cached, so the CDN can't hand a
    // published copy to the editor or a draft to the public.
    if (preview) setResponseHeader('Cache-Control', 'private, no-store')
    else edgeCache()
    const draft = Boolean(preview) && isPreview()
    const res = await payloadFetch<Paginated<Post>>(
      'posts',
      { where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] }, limit: 1, depth: 2 },
      { draft },
    )
    const found = res.docs[0]
    if (!found) return null
    // contentHtml is derived from content on read, so content must be fetched; it's dropped here.
    const { content: _content, ...post } = found

    const categoryIds = (post.categories ?? []).map((c) => (typeof c === 'object' ? c.id : c))
    const related = categoryIds.length
      ? await payloadFetch<Paginated<PostSummary>>('posts', {
          ...listSelect,
          where: { and: [published, { categories: { in: categoryIds } }, { id: { not_equals: post.id } }] },
          sort: '-publishedAt',
          limit: 3,
        })
      : null

    return { post, related: related?.docs ?? [], preview: draft, cmsUrl: (process.env.PAYLOAD_URL ?? '').replace(/\/$/, '') }
  })

type Taxonomy = 'categories' | 'tags'

export const getTaxonomyPage = createServerFn({ method: 'GET' })
  .validator((input: { collection: Taxonomy; slug: string; page: number }) => input)
  .handler(async ({ data }) => {
    edgeCache()
    const term = await bySlug<Category | Tag>(data.collection, data.slug)
    if (!term) return null
    const key = data.collection === 'categories' ? 'category' : 'tag'
    const posts = await fetchPosts({ page: data.page, [key]: term.id })
    return { term, posts }
  })

export const getAuthorPage = createServerFn({ method: 'GET' })
  .validator((input: { slug: string; page: number }) => input)
  .handler(async ({ data }) => {
    edgeCache()
    const author = await bySlug<Author>('authors', data.slug)
    if (!author) return null
    const posts = await fetchPosts({ page: data.page, author: author.id })
    return { author, posts }
  })

export const getCategories = createServerFn({ method: 'GET' }).handler(async () => {
  edgeCache()
  const res = await payloadFetch<Paginated<Category>>('categories', { limit: 50, sort: 'title', depth: 0 })
  return res.docs
})

/**
 * Every published post's title, summary and category in one small response, for instant search in
 * the browser. One cached request per visitor instead of a CMS query per keystroke.
 * ponytail: fine up to a few thousand posts; past that, move matching to the server.
 */
export const getSearchIndex = createServerFn({ method: 'GET' }).handler(async (): Promise<SearchDoc[]> => {
  edgeCache()
  const res = await payloadFetch<Paginated<PostSummary>>('posts', {
    where: published,
    select: { title: true, slug: true, excerpt: true, publishedAt: true, readingTime: true, categories: true },
    sort: '-publishedAt',
    limit: 1000,
    depth: 1,
  })
  return res.docs.map((p) => {
    const c = p.categories?.find((x): x is Category => typeof x === 'object')
    return {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      publishedAt: p.publishedAt ?? null,
      readingTime: p.readingTime ?? null,
      category: c ? { title: c.title, slug: c.slug, tint: c.tint } : null,
    }
  })
})

export { PayloadError }

const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp|curl|wget|python|node-fetch/i

/** Counts one view. Fire-and-forget: a failed count must never break reading the post. */
export const recordView = createServerFn({ method: 'POST' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const key = process.env.PAYLOAD_API_KEY
    if (!key) return
    const ua = getRequestHeader('user-agent') ?? ''
    if (!ua || BOTS.test(ua)) return
    // Anonymous daily visitor id: salted with the server-only key and the date, so it can't be reversed
    // to an IP and doesn't link the same reader across days. The CMS counts each id once per post per day.
    // ponytail: someone rotating IPs can still add views; add Vercel's firewall rate limit if it matters.
    const day = new Date().toISOString().slice(0, 10)
    const visitor = createHash('sha256').update(`${key}:${day}:${getRequestIP({ xForwardedFor: true }) ?? ''}:${ua}`).digest('hex')
    await fetch(`${baseUrl()}/api/posts/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `users API-Key ${key}` },
      body: JSON.stringify({ slug, visitor }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => undefined)
  })
