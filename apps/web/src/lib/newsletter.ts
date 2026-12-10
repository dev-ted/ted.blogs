import { createServerFn } from '@tanstack/react-start'
import { getRequestIP } from '@tanstack/react-start/server'
import { createHash } from 'node:crypto'

import { makeToken, readToken } from '@/lib/confirm-token'
import { SITE } from '@/lib/site'

export type SubscribeResult = { ok: true } | { ok: false; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FROM = process.env.NEWSLETTER_FROM || 'ted.blogs <blog@frontendted.co.za>'
const NOT_READY = 'Subscriptions are not set up yet. Try again later.'
const FAILED = 'Could not subscribe right now. Try again in a minute.'

// Confirmation links are signed with a key derived from an existing server secret, so there's no new env var.
const signingKey = () => {
  const secret = process.env.REVALIDATE_SECRET
  return secret ? createHash('sha256').update(`newsletter-confirm:${secret}`).digest() : null
}

// ponytail: per-instance memory, so limits reset on cold starts and aren't shared across instances.
// Enough to stop casual abuse; move to Vercel Firewall rate limiting or a KV store if it gets hit.
const hits = new Map<string, number[]>()
function limited(key: string, max: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= max) return true
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return false
}

type SubscribeInput = { email: string; website: string; elapsed: number }

/**
 * Step 1 of double opt-in: email a signed confirmation link. Nothing is stored until it's confirmed,
 * so a stranger's address can't be added to the list. `website` is a hidden honeypot and `elapsed`
 * is how long the form was on screen; bots fill both wrong and get a fake success.
 */
export const subscribe = createServerFn({ method: 'POST' })
  .validator((input: unknown): SubscribeInput => {
    const i = (input ?? {}) as Record<string, unknown>
    return {
      email: typeof i.email === 'string' ? i.email.trim().toLowerCase().slice(0, 254) : '',
      website: typeof i.website === 'string' ? i.website : '',
      elapsed: typeof i.elapsed === 'number' ? i.elapsed : 0,
    }
  })
  .handler(async ({ data: { email, website, elapsed } }): Promise<SubscribeResult> => {
    if (!EMAIL.test(email)) return { ok: false, message: 'Enter a valid email address.' }
    if (website || elapsed < 2000) return { ok: true }

    const ip = getRequestIP({ xForwardedFor: true }) ?? 'unknown'
    if (limited(`ip:${ip}`, 5, 60 * 60 * 1000)) return { ok: false, message: 'Too many sign-ups from here. Try again in an hour.' }
    // Quietly ignore repeats so nobody can flood one inbox with confirmation emails.
    if (limited(`email:${email}`, 1, 10 * 60 * 1000)) return { ok: true }

    const key = process.env.RESEND_API_KEY
    const signing = signingKey()
    if (!key || !signing) return { ok: false, message: NOT_READY }

    const link = `${SITE.url}/newsletter/confirm?token=${makeToken(email, signing)}`
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: email,
        subject: 'Confirm your ted.blogs subscription',
        text: `Confirm you'd like new posts from ${SITE.name} by email:\n\n${link}\n\nThe link works for 48 hours. If you didn't ask for this, ignore this email and nothing happens.`,
        html: `<p>Confirm you'd like new posts from ${SITE.name} by email.</p><p><a href="${link}">Confirm subscription</a></p><p>The link works for 48 hours. If you didn't ask for this, ignore this email and nothing happens.</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null)

    return res?.ok ? { ok: true } : { ok: false, message: FAILED }
  })

/** Step 2: the reader pressed Confirm on /newsletter/confirm. Adds them to Resend contacts. */
export const confirmSubscription = createServerFn({ method: 'POST' })
  .validator((token: unknown) => (typeof token === 'string' ? token.slice(0, 1000) : ''))
  .handler(async ({ data: token }): Promise<SubscribeResult> => {
    const signing = signingKey()
    const email = signing && readToken(token, signing)
    if (!email) return { ok: false, message: 'This link has expired or is invalid. Sign up again from the home page.' }
    const key = process.env.RESEND_API_KEY
    if (!key) return { ok: false, message: NOT_READY }

    const segment = process.env.RESEND_SEGMENT_ID
    const res = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null)

    // Confirming twice shouldn't look like an error.
    if (res && !res.ok && /already exists/i.test(await res.text())) return { ok: true }
    return res?.ok ? { ok: true } : { ok: false, message: FAILED }
  })
