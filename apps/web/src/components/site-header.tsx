import { Link } from '@tanstack/react-router'

import { SITE } from '@/lib/site'

import { Logo } from './logo'
import { SearchDialog } from './search-dialog'
import { ThemeToggle } from './theme-toggle'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border border-border/70 bg-background/75 pr-2 pl-5 shadow-card backdrop-blur-md">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link
            to="/"
            className="hidden rounded-full px-3 py-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground sm:inline-flex"
            activeOptions={{ exact: true }}
          >
            Posts
          </Link>
          <a href={SITE.portfolio} className="hidden rounded-full px-3 py-2 text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
            Portfolio
          </a>
          <SearchDialog />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
