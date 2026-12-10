import assert from 'node:assert/strict'

import { sitemapEntries } from './sitemap.ts'

const posts = [
  { slug: 'new', updatedAt: '2026-12-02T00:00:00.000Z', author: { id: 1 }, categories: [{ id: 1 }], tags: [] },
  { slug: 'old', updatedAt: '2026-12-05T00:00:00.000Z', author: 1, categories: [], tags: [2] },
]
const term = (id: number, slug: string) => ({ id, slug, updatedAt: '2026-12-03T00:00:00.000Z' })

assert.deepEqual(sitemapEntries(posts, { categories: [term(1, 'frontend'), term(9, 'empty')], tags: [term(2, 'css')], authors: [term(1, 'ted')] }), [
  // An edit to an older post still counts as a change to the home page.
  { path: '/', lastmod: '2026-12-05T00:00:00.000Z' },
  { path: '/posts/new', lastmod: '2026-12-02T00:00:00.000Z' },
  { path: '/posts/old', lastmod: '2026-12-05T00:00:00.000Z' },
  { path: '/categories/frontend', lastmod: '2026-12-03T00:00:00.000Z' },
  { path: '/tags/css', lastmod: '2026-12-05T00:00:00.000Z' },
  { path: '/authors/ted', lastmod: '2026-12-05T00:00:00.000Z' },
])
assert.deepEqual(sitemapEntries([], { categories: [term(1, 'x')], tags: [], authors: [] }), [{ path: '/', lastmod: undefined }])
console.log('sitemap ok')
