import { Link } from '@tanstack/react-router'

import { formatDate } from '@/lib/format'
import { highlight } from '@/lib/search'
import type { SearchDoc } from '@/lib/search'
import { cn } from '@/lib/utils'

/** Text with the query's terms wrapped in <mark>. */
export function Highlight({ text, q }: { text: string; q: string }) {
  return (
    <>
      {highlight(text, q).map((part, i) =>
        part.hit ? (
          <mark key={i} className="rounded-[3px] bg-accent/20 text-inherit shadow-[0_1px_0_var(--accent)]">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  )
}

type Props = { doc: SearchDoc; q: string; id?: string; active?: boolean; large?: boolean; onPick?: () => void }

/** One search hit: category colour, highlighted title and summary, meta. New rows fade in as they mount. */
export function SearchResult({ doc, q, id, active, large, onPick }: Props) {
  return (
    <li id={id} role={id ? 'option' : undefined} aria-selected={id ? active : undefined} className="search-row">
      <Link
        to="/posts/$slug"
        params={{ slug: doc.slug }}
        onClick={onPick}
        tabIndex={id ? -1 : undefined}
        data-tint={doc.category?.tint ?? 'teal'}
        className={cn(
          'group flex gap-4 rounded-2xl px-3 py-3 transition-colors duration-150 hover:bg-muted/70',
          active && 'bg-muted/70',
          large && 'gap-5 px-4 py-5',
        )}
      >
        <span
          aria-hidden="true"
          className={cn('mt-1 grid size-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--tint)_16%,var(--card))]', large && 'size-12 rounded-2xl')}
        >
          <span className="h-4 w-1.5 rounded-full bg-[var(--tint)]" />
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className={cn('font-semibold tracking-[-0.02em]', large ? 'text-xl sm:text-2xl' : 'text-base')}>
            <Highlight text={doc.title} q={q} />
          </span>
          <span className={cn('line-clamp-1 text-sm text-foreground/90', large && 'line-clamp-2 text-base')}>
            <Highlight text={doc.excerpt} q={q} />
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {[doc.category?.title, formatDate(doc.publishedAt), doc.readingTime ? `${doc.readingTime} min read` : null].filter(Boolean).join('  /  ')}
          </span>
        </span>
      </Link>
    </li>
  )
}
