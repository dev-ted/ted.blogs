import { createFileRoute } from '@tanstack/react-router'

import { feedHeaders } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /search\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`, {
          headers: feedHeaders('text/plain'),
        }),
    },
  },
})
