import { createFileRoute } from '@tanstack/react-router'

import { allPosts, feedHeaders, xmlEscape } from '@/lib/feeds'
import { populated } from '@/lib/payload/types'
import { SITE, absoluteUrl } from '@/lib/site'

export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: async () => {
        const posts = await allPosts(20)
        const items = posts.docs
          .map((p) => {
            const url = absoluteUrl(`/posts/${p.slug}`)
            const author = populated(p.author)
            return `    <item>
      <title>${xmlEscape(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xmlEscape(p.excerpt)}</description>
      ${p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''}
      ${author ? `<dc:creator>${xmlEscape(author.name)}</dc:creator>` : ''}
    </item>`
          })
          .join('\n')
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xmlEscape(SITE.name)}</title>
    <link>${absoluteUrl('/')}</link>
    <description>${xmlEscape(SITE.tagline)}</description>
    <language>en</language>
    <atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`
        return new Response(body, { headers: feedHeaders('application/rss+xml') })
      },
    },
  },
})
