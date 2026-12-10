import { createFileRoute } from '@tanstack/react-router'

import { feedHeaders } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'

/**
 * AI crawlers, named so the choice to let them in is explicit. Sources, checked December 2026:
 * developers.openai.com/api/docs/bots, support.claude.com (article 8896518),
 * docs.perplexity.ai/docs/resources/perplexity-crawlers, Google's common crawlers page.
 */
const AI_CRAWLERS = [
  // Search and answers: these are what get a post found, linked and cited.
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  // Model training. Remove these three to opt out without losing AI search.
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
]

// One shared group: a crawler that finds its own name ignores the `*` rules, so they must live together.
// /search isn't disallowed, because crawlers have to fetch it to see its noindex.
const body = `User-agent: *
${AI_CRAWLERS.map((bot) => `User-agent: ${bot}`).join('\n')}
Allow: /
Disallow: /api/

Sitemap: ${absoluteUrl('/sitemap.xml')}
`

export const Route = createFileRoute('/robots.txt')({
  server: { handlers: { GET: () => new Response(body, { headers: feedHeaders('text/plain') }) } },
})
