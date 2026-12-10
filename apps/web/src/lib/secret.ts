import { timingSafeEqual } from 'node:crypto'

/** Constant-time comparison so secrets can't be guessed byte by byte from response timing. */
export function secretMatches(given: string | null | undefined, expected: string | undefined) {
  if (!given || !expected) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Only same-site relative paths, so /api/preview can't be used as an open redirect. */
export const safePath = (path: string | null) => (path && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\') ? path : '/')
