import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Link } from '@tanstack/react-router'

import { Icon } from './icon'

const btn =
  'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-[background-color,transform] duration-150 ease-out hover:bg-muted active:scale-[0.97]'

/** Prev/next by `?page=`. Links keep the current path and other search params. */
export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link to="." search={(prev: Record<string, unknown>) => ({ ...prev, page: page - 1 > 1 ? page - 1 : undefined })} className={btn} rel="prev">
          <Icon icon={ArrowLeft01Icon} /> Newer
        </Link>
      ) : (
        <span />
      )}
      <span className="font-mono text-xs text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link to="." search={(prev: Record<string, unknown>) => ({ ...prev, page: page + 1 })} className={btn} rel="next">
          Older <Icon icon={ArrowRight01Icon} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
