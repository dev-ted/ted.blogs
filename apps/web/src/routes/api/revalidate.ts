import { createFileRoute } from '@tanstack/react-router'
import { invalidateByTag } from '@vercel/functions'

import { CACHE_TAG } from '@/start'
import { secretMatches } from '@/lib/secret'

/** Called by the CMS after a publish. Marks every cached page stale; the next visit re-renders it. */
export const Route = createFileRoute('/api/revalidate')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!secretMatches(request.headers.get('x-revalidate-secret'), process.env.REVALIDATE_SECRET)) {
          return Response.json({ ok: false }, { status: 401 })
        }
        await invalidateByTag(CACHE_TAG)
        return Response.json({ ok: true, tag: CACHE_TAG, at: new Date().toISOString() })
      },
    },
  },
})
