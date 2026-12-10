import { RssIcon } from '@hugeicons/core-free-icons'
import { Link } from '@tanstack/react-router'

import { SITE } from '@/lib/site'

import { Icon } from './icon'
import { LogoMark } from './logo'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="max-w-sm space-y-3">
          <div className="flex items-center gap-1.5 font-semibold tracking-[-0.03em]">
            <LogoMark className="size-5" />
            <span>
              ted<span className="text-accent">.</span>blogs
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{SITE.tagline}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Posts
          </Link>
          <Link to="/search" className="hover:text-foreground">
            Search
          </Link>
          <a href={SITE.portfolio} className="hover:text-foreground">
            Portfolio
          </a>
          <a href="/rss.xml" className="inline-flex items-center gap-1.5 hover:text-foreground">
            <Icon icon={RssIcon} /> RSS
          </a>
        </nav>
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-10 font-mono text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} Ted. Built with Payload and TanStack Start.
      </div>
    </footer>
  )
}
