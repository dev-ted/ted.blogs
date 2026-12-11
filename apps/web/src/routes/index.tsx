import { Link, createFileRoute } from '@tanstack/react-router'

import { JsonLd } from '@/components/json-ld'
import { Newsletter } from '@/components/newsletter'
import { Pagination } from '@/components/pagination'
import { PostGrid } from '@/components/post-grid'
import { SearchForm } from '@/components/search-form'
import { EmptyState, PostGridSkeleton, emptyActionClass } from '@/components/states'
import { pageFromSearch } from '@/lib/format'
import { getHome } from '@/lib/payload/queries'
import { seo } from '@/lib/seo'
import { SITE, absoluteUrl } from '@/lib/site'

export const Route = createFileRoute('/')({
  validateSearch: pageFromSearch,
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: ({ deps }) => getHome({ data: deps.page }),
  head: ({ loaderData: posts }) => {
    const page = posts?.page ?? 1
    return seo({ path: '/', page, noindex: page > 1 && !posts?.docs.length })
  },
  pendingComponent: () => <PostGridSkeleton />,
  component: HomePage,
})

function HomePage() {
  const posts = Route.useLoaderData()
  const empty = posts.totalDocs === 0

  return (
    <main id="main">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          // WebSite sets the site name Google shows; Blog describes what it is.
          '@graph': [
            { '@type': 'WebSite', '@id': absoluteUrl('/#website'), name: SITE.name, alternateName: 'Ted Blogs', url: absoluteUrl('/'), inLanguage: 'en-ZA' },
            { '@type': 'Blog', '@id': absoluteUrl('/#blog'), name: SITE.name, description: SITE.description, url: absoluteUrl('/'), isPartOf: { '@id': absoluteUrl('/#website') } },
          ],
        }}
      />
      {posts.page === 1 && <Hero />}

      {empty ? (
        <div className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
          <EmptyState
            title="First post coming soon"
            body="Notes on interfaces, design engineering and the web platform are on the way. Follow along so you don't miss it."
            action={
              <a href="/rss.xml" className={emptyActionClass}>
                Follow by RSS
              </a>
            }
          />
        </div>
      ) : (
        <section aria-labelledby="posts-title" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          {/* Later pages have no hero, so this is their h1. */}
          <SectionHeading id="posts-title" as={posts.page === 1 ? 'h2' : 'h1'}>
            {posts.page === 1 ? 'All posts' : `All posts, page ${posts.page}`}
          </SectionHeading>
          <PostGrid
            posts={posts.docs}
            empty={
              <EmptyState
                title="You've reached the end"
                body="There are no posts on this page. The newest ones are back at the start."
                action={
                  <Link to="/" className={emptyActionClass}>
                    Back to the newest posts
                  </Link>
                }
              />
            }
          />
          <Pagination page={posts.page} totalPages={posts.totalPages} />
        </section>
      )}

      <Newsletter />
    </main>
  )
}

function SectionHeading({ id, as: Tag = 'h2', children }: { id: string; as?: 'h1' | 'h2'; children: React.ReactNode }) {
  return (
    <Tag id={id} className="reveal font-display mb-8 text-[clamp(2.25rem,4.5vw,3.25rem)]">
      {children}
    </Tag>
  )
}

/** Deep teal panel; the headline sits on a teal waterline with its reflection below it. */
function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-3 pt-4 sm:px-4">
      <div className="dark overflow-hidden rounded-[32px] bg-deep px-5 pt-12 pb-10 text-foreground sm:px-10 sm:pt-16 sm:pb-12">
        <h1 className="font-display text-[clamp(3rem,10vw,8rem)]">
          <span className="hero-line">
            <span>Notes on</span>
          </span>
          <span className="hero-line [--i:1]">
            <span>interfaces</span>
          </span>
        </h1>
        <div className="hero-waterline mt-3 h-px bg-accent/60" />
        <p aria-hidden="true" className="font-display reflection h-[0.6em] overflow-hidden text-[clamp(3rem,10vw,8rem)]">
          interfaces
        </p>
        <div className="mt-6 grid gap-7 md:grid-cols-2 md:items-center">
          <p className="max-w-md text-lg text-foreground">Design engineering, frontend craft and the web platform, written up as I build.</p>
          <SearchForm className="w-full max-w-md md:justify-self-end [&_input]:border-white/15 [&_input]:bg-white/10 [&_input]:shadow-none" />
        </div>
      </div>
    </section>
  )
}
