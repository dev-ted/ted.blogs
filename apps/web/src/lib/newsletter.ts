import { createServerFn } from '@tanstack/react-start'

export type SubscribeResult = { ok: true } | { ok: false; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Adds the email to Resend contacts (optionally a segment, via RESEND_SEGMENT_ID). ponytail: no double opt-in yet; add a confirm email if spam shows up. */
export const subscribe = createServerFn({ method: 'POST' })
  .validator((email: unknown) => (typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : ''))
  .handler(async ({ data: email }): Promise<SubscribeResult> => {
    if (!EMAIL.test(email)) return { ok: false, message: 'Enter a valid email address.' }
    const key = process.env.RESEND_API_KEY
    const segment = process.env.RESEND_SEGMENT_ID
    if (!key) return { ok: false, message: 'Subscriptions are not set up yet. Try again later.' }

    const res = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null)

    // Signing up twice shouldn't look like an error.
    if (res && !res.ok && /already exists/i.test(await res.text())) return { ok: true }
    if (!res?.ok) return { ok: false, message: 'Could not subscribe right now. Try again in a minute.' }
    return { ok: true }
  })
