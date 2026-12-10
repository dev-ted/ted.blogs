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

const cmsOrigin = (() => {
  try {
    return new URL(process.env.PAYLOAD_URL ?? '').origin
  } catch {
    return ''
  }
})()

const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  // Only the CMS may frame the blog (live preview); everything else is refused.
  'Content-Security-Policy': `frame-ancestors 'self' ${cmsOrigin}; base-uri 'self'; object-src 'none'`.replace('  ', ' '),
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

const securityHeaders = createMiddleware().server(async ({ next }) => {
  const result = await next()
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) result.response.headers.set(key, value)
  return result
})

export const startInstance = createStart(() => ({ requestMiddleware: [securityHeaders, cacheTag] }))
