import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState } from 'react'

import { searchDocs } from '@/lib/search'
import { loadSearchIndex, useSearchIndex } from '@/lib/use-search-index'

import { Icon } from './icon'
import { SearchResult } from './search-result'

const SHOWN = 6

/**
 * Header search. Without JavaScript it's a link to /search. With it, a panel drops from the top
 * (the page behind blurs) and results appear as you type, matched in the browser against one
 * cached index. Open with the icon, ⌘K / Ctrl+K or "/".
 */
export function SearchDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const { docs, failed } = useSearchIndex(open)
  const navigate = useNavigate()
  const id = useId()

  const show = () => {
    ref.current?.showModal()
    setOpen(true)
    input.current?.select()
  }
  const close = () => ref.current?.close()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable="true"]')
      if (((e.metaKey || e.ctrlKey) && e.key === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault()
        if (ref.current?.open) close()
        else show()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = docs && q.trim() ? searchDocs(docs, q) : []
  const shown = q.trim() ? results.slice(0, SHOWN) : (docs ?? []).slice(0, 4)

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = shown.length
      if (n) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const pick = shown[active]
      close()
      if (pick) void navigate({ to: '/posts/$slug', params: { slug: pick.slug } })
      else if (q.trim()) void navigate({ to: '/search', search: { q: q.trim() } })
    }
  }

  return (
    <>
      <a
        href="/search"
        aria-label="Search"
        aria-keyshortcuts="Meta+K"
        onPointerEnter={() => void loadSearchIndex().catch(() => {})}
        onFocus={() => void loadSearchIndex().catch(() => {})}
        onClick={(e) => {
          e.preventDefault()
          show()
        }}
        className="pressable inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon icon={Search01Icon} className="size-[18px]" />
      </a>

      <dialog
        ref={ref}
        aria-label="Search posts"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="search-dialog"
      >
        <div className="mx-auto max-w-3xl px-5 pt-6 pb-8 sm:px-8 sm:pt-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <Icon icon={Search01Icon} className="size-6 shrink-0 text-muted-foreground sm:size-7" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setActive(0)
              }}
              onKeyDown={onInputKey}
              placeholder="Search ted.blogs"
              aria-label="Search posts"
              role="combobox"
              aria-expanded={shown.length > 0}
              aria-controls={`${id}-list`}
              aria-activedescendant={shown.length ? `${id}-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
              className="font-display min-w-0 flex-1 bg-transparent text-[clamp(1.75rem,4.5vw,2.75rem)] outline-none placeholder:text-muted-foreground/60 [&::-webkit-search-cancel-button]:hidden"
            />
            <button type="button" onClick={close} aria-label="Close search" className="pressable inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
              <Icon icon={Cancel01Icon} className="size-[18px]" />
            </button>
          </div>

          <div className="mt-6 min-h-24" aria-live="polite">
            {failed ? (
              <p className="px-3 text-muted-foreground">Search couldn't load. Press Enter to search on the full results page.</p>
            ) : !docs ? (
              <ul className="space-y-2" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="h-16 animate-pulse rounded-2xl bg-muted/60" />
                ))}
              </ul>
            ) : (
              <>
                <p className="mb-2 px-3 text-sm text-muted-foreground">
                  {!q.trim() ? 'Recent posts' : results.length ? `${results.length} ${results.length === 1 ? 'post' : 'posts'}` : `Nothing matches “${q.trim()}”. Try a shorter word.`}
                </p>
                <ul id={`${id}-list`} role="listbox" aria-label="Results">
                  {shown.map((doc, i) => (
                    <SearchResult key={doc.slug} doc={doc} q={q} id={`${id}-${i}`} active={i === active} onPick={close} />
                  ))}
                </ul>
                {results.length > SHOWN && (
                  <Link to="/search" search={{ q: q.trim() }} onClick={close} className="mt-3 inline-flex px-3 text-sm font-medium text-accent-ink underline-offset-4 hover:underline">
                    See all {results.length} results
                  </Link>
                )}
              </>
            )}
          </div>
          <p className="mt-6 hidden gap-4 px-3 font-mono text-xs text-muted-foreground sm:flex">
            <span>↑↓ to move</span>
            <span>↵ to open</span>
            <span>esc to close</span>
          </p>
        </div>
      </dialog>
    </>
  )
}
