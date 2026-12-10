import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { confirmSubscription } from '@/lib/newsletter'
import { seo } from '@/lib/seo'

type Status = { state: 'idle' | 'sending' | 'done' } | { state: 'error'; message: string }

/**
 * The link in the confirmation email. Confirming needs a button press (a POST), because mail
 * scanners open links on their own and would otherwise subscribe anyone.
 */
export const Route = createFileRoute('/newsletter/confirm')({
  validateSearch: (search: Record<string, unknown>) => ({ token: typeof search.token === 'string' ? search.token : '' }),
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  head: () => seo({ title: 'Confirm your subscription', path: '/newsletter/confirm', noindex: true }),
  component: ConfirmPage,
})

const btn = 'inline-flex h-11 items-center rounded-full px-6 text-sm font-medium transition-transform duration-150 ease-out active:scale-[0.97]'

function ConfirmPage() {
  const { token } = Route.useSearch()
  const [status, setStatus] = useState<Status>({ state: 'idle' })

  const confirm = async () => {
    setStatus({ state: 'sending' })
    try {
      const res = await confirmSubscription({ data: token })
      setStatus(res.ok ? { state: 'done' } : { state: 'error', message: res.message })
    } catch {
      setStatus({ state: 'error', message: 'Could not subscribe right now. Try again in a minute.' })
    }
  }

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-24 sm:px-6 sm:py-32">
      {status.state === 'done' ? (
        <>
          <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)]">You're subscribed</h1>
          <p className="mt-4 text-lg text-foreground/80">The next post will land in your inbox. Every email has a one-click unsubscribe link.</p>
          <Link to="/" className={`${btn} mt-8 border hover:bg-muted`}>
            Read the latest posts
          </Link>
        </>
      ) : (
        <>
          <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)]">Confirm your subscription</h1>
          <p className="mt-4 text-lg text-foreground/80">Press the button to get one email whenever a new post is published.</p>
          <button
            type="button"
            onClick={confirm}
            disabled={!token || status.state === 'sending'}
            className={`${btn} mt-8 bg-accent text-accent-foreground disabled:opacity-60`}
          >
            {status.state === 'sending' ? 'Confirming' : 'Confirm subscription'}
          </button>
          <p role="status" className="mt-4 min-h-6 text-[#d64545] dark:text-[#ff7a78]">
            {!token ? 'This link is missing its token. Use the link from the email.' : status.state === 'error' ? status.message : ''}
          </p>
        </>
      )}
    </main>
  )
}
