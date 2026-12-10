import { useEffect, useRef, useState } from 'react'

import { subscribe } from '@/lib/newsletter'

type Status = { state: 'idle' | 'sending' } | { state: 'done' } | { state: 'error'; message: string }

export function Newsletter() {
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = Date.now()
  }, [])

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setStatus({ state: 'sending' })
    try {
      const res = await subscribe({ data: { email: form.get('email'), website: form.get('website'), elapsed: Date.now() - shownAt.current } })
      setStatus(res.ok ? { state: 'done' } : { state: 'error', message: res.message })
    } catch {
      setStatus({ state: 'error', message: 'Could not subscribe right now. Try again in a minute.' })
    }
  }

  return (
    <section aria-labelledby="newsletter-title" className="mx-auto mt-28 max-w-6xl px-4 sm:px-6">
      <div className="reveal dark relative overflow-hidden rounded-[32px] bg-neutral-900 px-6 py-14 text-white sm:px-12 sm:py-16">
        <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <h2 id="newsletter-title" className="font-display max-w-[14ch] text-[clamp(2.5rem,5vw,4rem)]">
              New posts, in your inbox
            </h2>
            <p className="mt-4 max-w-md text-white/70">One email when something new is published. No tracking pixels, unsubscribe in one click.</p>
          </div>
          {status.state === 'done' ? (
            <p role="status" className="rounded-xl border border-white/15 bg-white/5 p-5 text-white">
              Almost there. Check your inbox for a confirmation link; it works for 48 hours.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-3" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              {/* Honeypot: hidden from people and screen readers, filled in by bots. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
              <div className="relative">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={status.state === 'error' || undefined}
                  aria-describedby="newsletter-msg"
                  className="h-12 w-full rounded-full border border-white/15 bg-white/10 pr-32 pl-5 text-base text-white outline-none placeholder:text-white/45 focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/30"
                />
                <button
                  type="submit"
                  disabled={status.state === 'sending'}
                  className="absolute top-1.5 right-1.5 h-9 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-[transform,opacity] duration-150 ease-out active:scale-[0.97] disabled:opacity-60"
                >
                  {status.state === 'sending' ? 'Subscribing' : 'Subscribe'}
                </button>
              </div>
              <p id="newsletter-msg" role="status" className="min-h-5 pl-5 text-sm text-[#ff7a78]">
                {status.state === 'error' ? status.message : ''}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
