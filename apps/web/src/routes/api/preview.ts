import { createFileRoute } from '@tanstack/react-router'

import { PREVIEW_COOKIE } from '@/lib/payload/queries'
import { safePath, secretMatches } from '@/lib/secret'

/** Entry point for the CMS's Preview / Live preview: checks the secret, sets an httpOnly cookie, redirects. */
export const Route = createFileRoute('/api/preview')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url)
        const secret = process.env.PREVIEW_SECRET
        if (!secretMatches(url.searchParams.get('secret'), secret)) {
          return new Response('Invalid preview secret', { status: 401, headers: { 'Cache-Control': 'no-store' } })
        }
        const target = new URL(safePath(url.searchParams.get('path')), url.origin)
        // Separate URL from the public page so the CDN never serves a cached published copy here.
        target.searchParams.set('preview', '1')
        const secure = url.protocol === 'https:' ? '; Secure' : ''
        return new Response(null, {
          status: 307,
          headers: {
            Location: target.pathname + target.search,
            'Set-Cookie': `${PREVIEW_COOKIE}=${secret}; Path=/; HttpOnly; SameSite=Lax; Max-Age=3600${secure}`,
            'Cache-Control': 'no-store',
          },
        })
      },
    },
  },
})
