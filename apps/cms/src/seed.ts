/**
 * Sample content so the blog has something to show on first run: `pnpm seed`.
 * Skips if any post exists. Create your admin user in /admin first.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { ensureWebUser } from './lib/web-user'

const text = (t: string) => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const base = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }
const p = (t: string) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(t)] })
const h = (tag: 'h2' | 'h3', t: string) => ({ ...base, type: 'heading', tag, children: [text(t)] })
const doc = (...children: object[]) => ({ root: { ...base, type: 'root', children } }) as never

const lorem =
  'This is sample content created by the seed script. Replace it with your own writing in the admin, then delete these posts.'

const payload = await getPayload({ config })

await ensureWebUser(payload)

const existing = await payload.count({ collection: 'posts' })
if (existing.totalDocs > 0) {
  payload.logger.info('Posts already exist, skipping seed.')
  process.exit(0)
}

const author = await payload.create({
  collection: 'authors',
  data: { name: 'Ted', slug: 'ted', role: 'Frontend developer', bio: 'Writes about interfaces, design engineering and the web platform.' },
})

const categories = await Promise.all(
  [
    { title: 'Frontend', tint: 'teal' as const, description: 'Components, frameworks and the web platform.' },
    { title: 'Design engineering', tint: 'violet' as const, description: 'Where design decisions meet code.' },
    { title: 'Performance', tint: 'coral' as const, description: 'Faster pages, better Core Web Vitals.' },
  ].map((data) => payload.create({ collection: 'categories', data: { ...data, slug: '' } })),
)

const tags = await Promise.all(
  ['React', 'CSS', 'SEO', 'Accessibility'].map((title) => payload.create({ collection: 'tags', data: { title, slug: '' } })),
)

const posts = [
  { title: 'Why the layout works, then build it', excerpt: 'A practical way to read a design before you write a line of CSS.', cat: 1, featured: true },
  { title: 'Shipping a blog with zero layout shift', excerpt: 'Reserving space for images, fonts and skeletons so nothing jumps.', cat: 2, featured: true },
  { title: 'Server-rendered SEO with TanStack Start', excerpt: 'Per-route head tags, JSON-LD and sitemaps without a framework fight.', cat: 0, featured: true },
  { title: 'Motion that earns its place', excerpt: 'When to animate, which curve to use and how long it should take.', cat: 1, featured: false },
  { title: 'A headless CMS that looks like your brand', excerpt: 'White-labelling Payload so the admin feels like part of the product.', cat: 0, featured: false },
]

for (const [i, post] of posts.entries()) {
  await payload.create({
    collection: 'posts',
    data: {
      title: post.title,
      slug: '',
      excerpt: post.excerpt,
      author: author.id,
      categories: [categories[post.cat]!.id],
      tags: [tags[i % tags.length]!.id],
      featured: post.featured,
      publishedAt: new Date(Date.now() - i * 3 * 86_400_000).toISOString(),
      _status: 'published',
      content: doc(p(lorem), h('h2', 'The idea'), p(lorem), p(lorem), h('h3', 'In practice'), p(lorem), h('h2', 'Takeaways'), p(lorem)),
    },
  })
}

payload.logger.info(`Seeded ${posts.length} posts.`)
process.exit(0)
