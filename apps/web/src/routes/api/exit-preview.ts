import { createFileRoute } from '@tanstack/react-router'

import { PREVIEW_COOKIE } from '@/lib/payload/queries'
import { safePath } from '@/lib/secret'

export const Route = createFileRoute('/api/exit-preview')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url)
        return new Response(null, {
          status: 307,
          headers: {
            Location: safePath(url.searchParams.get('path')),
            'Set-Cookie': `${PREVIEW_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
            'Cache-Control': 'no-store',
          },
        })
      },
    },
  },
})
