import { Search01Icon } from '@hugeicons/core-free-icons'

import { cn } from '@/lib/utils'

import { Icon } from './icon'

/** Plain GET form: works before hydration and without JavaScript. */
export function SearchForm({ defaultValue, className }: { defaultValue?: string; className?: string }) {
  return (
    <form action="/search" method="get" role="search" className={cn('relative w-full', className)}>
      <label htmlFor="q" className="sr-only">
        Search posts
      </label>
      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-current opacity-60">
        <Icon icon={Search01Icon} />
      </span>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search posts"
        autoComplete="off"
        className="h-12 w-full rounded-full border border-input bg-card pr-28 pl-11 text-base shadow-card outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/30 focus-visible:outline-none"
      />
      <button
        type="submit"
        className="pressable absolute top-1.5 right-1.5 h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Search
      </button>
    </form>
  )
}
