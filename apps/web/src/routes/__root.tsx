import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'

import { NotFound, ErrorPage } from '@/components/states'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { themeScript } from '@/components/theme-toggle'
import { SITE } from '@/lib/site'
import { PUBLIC_CACHE } from '@/start'
import instrumentSans from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    ],
    links: [
      { rel: 'preload', href: instrumentSans, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'alternate', type: 'application/rss+xml', title: `${SITE.name} RSS`, href: '/rss.xml' },
      { rel: 'describedby', type: 'text/plain', href: '/llms.txt' },
    ],
    scripts: [{ children: themeScript }],
  }),
  // Public pages are cached at the edge and purged by /api/revalidate when content is published.
  headers: () => ({ 'Cache-Control': PUBLIC_CACHE }),
  shellComponent: RootDocument,
  component: () => <Outlet />,
  notFoundComponent: () => <NotFound />,
  errorComponent: ({ error, reset }) => <ErrorPage error={error} reset={reset} />,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-svh flex-col">
        <a href="#main" className="sr-only rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">
          Skip to content
        </a>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Scripts />
      </body>
    </html>
  )
}
