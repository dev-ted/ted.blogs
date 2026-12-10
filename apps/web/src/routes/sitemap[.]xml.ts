import { createFileRoute } from '@tanstack/react-router'

import { allPosts, allSlugs, feedHeaders, xmlEscape } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'
import { sitemapEntries } from '@/lib/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const [posts, categories, tags, authors] = await Promise.all([allPosts(), allSlugs('categories'), allSlugs('tags'), allSlugs('authors')])
        const entries = sitemapEntries(posts.docs, { categories: categories.docs, tags: tags.docs, authors: authors.docs })
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${xmlEscape(absoluteUrl(e.path))}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`
        return new Response(body, { headers: feedHeaders('application/xml') })
      },
    },
  },
})
