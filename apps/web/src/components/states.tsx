import { Link, useRouter } from '@tanstack/react-router'

import { PayloadError } from '@/lib/payload/client'

const btn = 'inline-flex h-10 items-center rounded-full px-5 text-sm font-medium transition-transform duration-150 ease-out active:scale-[0.97]'

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border bg-card/60 px-6 py-16 text-center">
      <p className="text-lg font-semibold tracking-[-0.02em]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** Shared full-page message for 404 and errors. */
function StatusPage({ code, title, body, children }: { code: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      <p className="font-display text-[clamp(6rem,18vw,12rem)] text-accent-ink/80" aria-hidden="true">
        {code}
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-lg text-lg text-muted-foreground">{body}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </main>
  )
}

export function NotFound({ title = 'Page not found', body = "There's nothing at this address. It may have moved, or the link has a typo." }: { title?: string; body?: string }) {
  return (
    <StatusPage code="404" title={title} body={body}>
      <Link to="/" className={`${btn} bg-primary text-primary-foreground`}>
        Go to all posts
      </Link>
      <Link to="/search" className={`${btn} border hover:bg-muted`}>
        Search posts
      </Link>
    </StatusPage>
  )
}

export function ErrorPage({ error, reset }: { error: unknown; reset?: () => void }) {
  const router = useRouter()
  const down = error instanceof PayloadError ? error.status >= 500 : true
  const retry = () => {
    reset?.()
    void router.invalidate()
  }
  return (
    <StatusPage
      code={down ? '503' : '500'}
      title={down ? "Posts couldn't load" : 'Something went wrong'}
      body={down ? "The content server didn't respond. This is usually brief, so try again in a moment." : 'This page hit an unexpected error. Reload to try again.'}
    >
      <button type="button" onClick={retry} className={`${btn} bg-primary text-primary-foreground`}>
        Try again
      </button>
      <Link to="/" className={`${btn} border hover:bg-muted`}>
        Go to all posts
      </Link>
    </StatusPage>
  )
}

/** Same footprint as PostGrid so the swap to real content doesn't shift layout. */
export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-busy="true" aria-label="Loading posts">
      <div className="mb-10 h-10 w-56 animate-pulse rounded-lg bg-muted" />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex flex-col gap-4">
            <div className="aspect-[16/10] animate-pulse rounded-[24px] bg-muted" />
            <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
            <div className="h-6 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
          </li>
        ))}
      </ul>
    </div>
  )
}
