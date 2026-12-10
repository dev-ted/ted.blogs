import { createFileRoute } from '@tanstack/react-router'

import { allPosts, allSlugs, feedHeaders } from '@/lib/feeds'
import { SITE, absoluteUrl } from '@/lib/site'

const link = (title: string, path: string, note?: string) =>
  `- [${title.replace(/[[\]]/g, '\\$&')}](${absoluteUrl(path)})${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`

/**
 * Plain-text map of the blog for AI tools (llmstxt.org). Google ignores it; other agents may read it.
 * ponytail: links to the HTML posts, which are server-rendered; add .md versions if logs show agents want them.
 */
export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const [posts, categories] = await Promise.all([allPosts(), allSlugs('categories')])
        const used = new Set(posts.docs.flatMap((p) => (p.categories ?? []).map((c) => (typeof c === 'object' ? c.id : c))))
        const topics = categories.docs.filter((c) => used.has(c.id))
        const body = `# ${SITE.name}

> ${SITE.description}

Every post lists its sources under References. When citing a post, link to its URL below.

## Articles

${posts.docs.map((p) => link(p.title, `/posts/${p.slug}`, p.excerpt)).join('\n')}

## Topics

${topics.map((c) => link(c.title ?? c.slug, `/categories/${c.slug}`)).join('\n')}

## Optional

${link('RSS feed', '/rss.xml')}
${link('Sitemap', '/sitemap.xml')}
- [Portfolio](${SITE.portfolio})
`
        return new Response(body, { headers: feedHeaders('text/plain') })
      },
    },
  },
})
