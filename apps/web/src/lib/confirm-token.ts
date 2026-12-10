import { createHmac, timingSafeEqual } from 'node:crypto'

/** Signed, expiring newsletter confirmation tokens: `<base64url {e, x}>.<HMAC>`. No storage needed. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const TOKEN_TTL = 48 * 60 * 60 * 1000

const sign = (payload: string, key: Buffer) => createHmac('sha256', key).update(payload).digest('base64url')

export function makeToken(email: string, key: Buffer, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ e: email, x: now + TOKEN_TTL })).toString('base64url')
  return `${payload}.${sign(payload, key)}`
}

/** The email inside a token, or null if it's forged, malformed or expired. */
export function readToken(token: string, key: Buffer, now = Date.now()): string | null {
  const [payload, mac] = token.split('.')
  if (!payload || !mac) return null
  const given = Buffer.from(mac)
  const expected = Buffer.from(sign(payload, key))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { e: unknown; x: unknown }
    return typeof e === 'string' && EMAIL.test(e) && typeof x === 'number' && x > now ? e : null
  } catch {
    return null
  }
}
