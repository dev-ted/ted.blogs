import assert from 'node:assert/strict'

import { highlight, searchDocs } from './search.ts'
import type { SearchDoc } from './search.ts'

const doc = (title: string, excerpt = '', category = 'Frontend'): SearchDoc => ({ slug: title, title, excerpt, publishedAt: null, readingTime: 1, category: { title: category, slug: 'c', tint: 'teal' } })
const docs = [doc('Server-rendered SEO', 'head tags'), doc('Motion that earns its place', 'spring and SEO notes', 'Design'), doc('Zero layout shift')]

assert.deepEqual(searchDocs(docs, 'seo').map((d) => d.title), ['Server-rendered SEO', 'Motion that earns its place'])
assert.deepEqual(searchDocs(docs, 'seo design').map((d) => d.title), ['Motion that earns its place'])
assert.deepEqual(searchDocs(docs, '   '), [])
assert.deepEqual(searchDocs(docs, 'nothing'), [])
assert.deepEqual(highlight('Café SEO', 'cafe seo'), [{ text: 'Café', hit: true }, { text: ' ', hit: false }, { text: 'SEO', hit: true }])
assert.deepEqual(highlight('abc', ''), [{ text: 'abc', hit: false }])
console.log('search ok')

const { motifFor, rng } = await import('./cover.ts')
assert.equal(motifFor('Motion that earns its place', null, 'a'), 'motion')
assert.equal(motifFor('A headless CMS that looks like your brand', 'Frontend', 'c'), 'content')
assert.equal(motifFor('Untitled', 'Frontend', 'd'), 'web')
assert.equal(motifFor('Shipping a blog with zero layout shift', 'Performance', 'b'), 'performance')
assert.equal(motifFor('Notes', null, 'same'), motifFor('Notes', null, 'same'))
const a = rng('x')
const b = rng('x')
assert.equal(a(), b())
assert.ok(a() >= 0 && a() < 1)
console.log('cover ok')
