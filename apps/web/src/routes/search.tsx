import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { SearchResult } from '@/components/search-result'
import { EmptyState } from '@/components/states'
import { getSearchIndex } from '@/lib/payload/queries'
import { searchDocs } from '@/lib/search'
import { seo } from '@/lib/seo'

/**
 * Full results. Kept for shareable ?q= links, "See all results", and visitors without JavaScript
 * (the form is a plain GET). Matching runs on the same cached index as the header search, so typing
 * here costs no requests: the URL updates in place and the loader never re-runs.
 */
export const Route = createFileRoute('/search')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === 'string' && search.q.trim() ? search.q.trim().slice(0, 100) : undefined,
  }),
  loader: () => getSearchIndex(),
  head: ({ match }) => seo({ title: match.search.q ? `Search: ${match.search.q}` : 'Search', path: '/search', noindex: true }),
  component: SearchPage,
})

function SearchPage() {
  const docs = Route.useLoaderData()
  const initial = Route.useSearch().q ?? ''
  const [q, setQ] = useState(initial)
  const navigate = useNavigate({ from: '/search' })
  const query = q.trim()
  const results = query ? searchDocs(docs, query) : []

  const topics = [...new Map(docs.flatMap((d) => (d.category ? [[d.category.slug, d.category] as const] : []))).values()]

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 pt-14 sm:px-6 sm:pt-20">
      <form action="/search" method="get" role="search" className="search-field" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="search-page-q" className="mb-3 block text-sm text-muted-foreground">
          Search {docs.length} posts
        </label>
        <input
          id="search-page-q"
          name="q"
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            const next = e.target.value.trim() || undefined
            void navigate({ search: { q: next }, replace: true, resetScroll: false, viewTransition: false })
          }}
          placeholder="Type to search"
          autoComplete="off"
          spellCheck={false}
          autoFocus
          className="font-display w-full bg-transparent pb-4 text-[clamp(2.5rem,7vw,4.5rem)] outline-none placeholder:text-muted-foreground/45 [&::-webkit-search-cancel-button]:hidden"
        />
      </form>

      <p role="status" className="mt-5 min-h-6 font-mono text-xs text-muted-foreground">
        {query ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for “${query}”` : ''}
      </p>

      {!query ? (
        <div className="mt-8 grid gap-12">
          {topics.length > 0 && (
            <section aria-labelledby="topics-title">
              <h2 id="topics-title" className="mb-4 text-sm text-muted-foreground">
                Browse by topic
              </h2>
              <ul className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <li key={t.slug} className="search-row">
                    <Link
                      to="/categories/$slug"
                      params={{ slug: t.slug }}
                      data-tint={t.tint}
                      className="pressable inline-flex h-10 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:border-[color-mix(in_oklab,var(--tint)_55%,var(--border))]"
                    >
                      <span className="size-2 rounded-full bg-[var(--tint)]" aria-hidden="true" />
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="recent-title">
            <h2 id="recent-title" className="mb-2 text-sm text-muted-foreground">
              Recent posts
            </h2>
            <ul className="-mx-4">
              {docs.slice(0, 6).map((doc) => (
                <SearchResult key={doc.slug} doc={doc} q="" large />
              ))}
            </ul>
          </section>
        </div>
      ) : results.length ? (
        <ul className="-mx-4 mt-4">
          {results.map((doc) => (
            <SearchResult key={doc.slug} doc={doc} q={query} large />
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState title={`No posts match “${query}”`} body="Try a shorter or different word. Search looks at titles, summaries and topics." />
        </div>
      )}
    </main>
  )
}
