import { createMiddleware, createStart } from '@tanstack/react-start'
import { addCacheTag } from '@vercel/functions'

export const CACHE_TAG = 'content'
/** Edge-cached for an hour, served stale for a day while it refreshes; purged on publish by /api/revalidate. */
export const PUBLIC_CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'

// ponytail: one tag for the whole site, so a publish purges everything. Per-post tags if it ever matters.
const cacheTag = createMiddleware().server(async ({ next }) => {
  await addCacheTag(CACHE_TAG)
  return next()
})

export const startInstance = createStart(() => ({ requestMiddleware: [cacheTag] }))
