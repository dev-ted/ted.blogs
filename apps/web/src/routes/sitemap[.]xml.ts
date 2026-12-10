import { createFileRoute } from '@tanstack/react-router'

import { allPosts, allSlugs, feedHeaders, xmlEscape } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const [posts, categories, tags, authors] = await Promise.all([allPosts(), allSlugs('categories'), allSlugs('tags'), allSlugs('authors')])
        const entries = [
          { loc: absoluteUrl('/'), lastmod: posts.docs[0]?.updatedAt },
          ...posts.docs.map((p) => ({ loc: absoluteUrl(`/posts/${p.slug}`), lastmod: p.updatedAt })),
          ...categories.docs.map((c) => ({ loc: absoluteUrl(`/categories/${c.slug}`), lastmod: c.updatedAt })),
          ...tags.docs.map((t) => ({ loc: absoluteUrl(`/tags/${t.slug}`), lastmod: t.updatedAt })),
          ...authors.docs.map((a) => ({ loc: absoluteUrl(`/authors/${a.slug}`), lastmod: a.updatedAt })),
        ]
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${xmlEscape(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`
        return new Response(body, { headers: feedHeaders('application/xml') })
      },
    },
  },
})
