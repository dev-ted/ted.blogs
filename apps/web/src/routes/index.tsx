import { Link, createFileRoute } from '@tanstack/react-router'

import { CategoryChip } from '@/components/category-chip'
import { JsonLd } from '@/components/json-ld'
import { Newsletter } from '@/components/newsletter'
import { Pagination } from '@/components/pagination'
import { PostCard } from '@/components/post-card'
import { PostGrid } from '@/components/post-grid'
import { PostMeta } from '@/components/post-meta'
import { PostThumb } from '@/components/post-thumb'
import { SearchForm } from '@/components/search-form'
import { EmptyState, PostGridSkeleton, emptyActionClass } from '@/components/states'
import { pageFromSearch } from '@/lib/format'
import { imageProps } from '@/lib/payload/image'
import { getHome } from '@/lib/payload/queries'
import { populated, populatedList } from '@/lib/payload/types'
import type { PostSummary } from '@/lib/payload/types'
import { seo } from '@/lib/seo'
import { SITE, absoluteUrl } from '@/lib/site'

const HERO_SIZES = '(min-width: 1024px) 560px, 100vw'

export const Route = createFileRoute('/')({
  validateSearch: pageFromSearch,
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const { latest, featured } = await getHome({ data: deps.page })
    const first = deps.page === 1 ? latest.docs[0] : undefined
    return {
      hero: first,
      top: featured.filter((p) => p.id !== first?.id).slice(0, 3),
      latest,
    }
  },
  head: ({ loaderData }) => {
    const page = loaderData?.latest.page ?? 1
    const base = seo({ path: '/', page, noindex: page > 1 && !loaderData?.latest.docs.length })
    const hero = imageProps(populated(loaderData?.hero?.coverImage))
    // Preload the LCP image so it starts downloading before the stylesheet is parsed.
    const preload = hero ? [{ rel: 'preload', as: 'image', imageSrcSet: hero.srcSet, imageSizes: HERO_SIZES, fetchPriority: 'high' as const }] : []
    return { ...base, links: [...base.links, ...preload] }
  },
  pendingComponent: () => <PostGridSkeleton />,
  component: HomePage,
})

function HomePage() {
  const { hero, top, latest } = Route.useLoaderData()
  const empty = latest.totalDocs === 0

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
      {latest.page === 1 && <Hero post={hero} />}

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
        <>
          {top.length > 0 && <TopPosts posts={top} />}
          <section aria-labelledby="latest-title" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
            {/* Later pages have no hero, so this is their h1. */}
            <SectionHeading id="latest-title" as={latest.page === 1 ? 'h2' : 'h1'}>
              {latest.page === 1 ? 'Latest' : `Latest, page ${latest.page}`}
            </SectionHeading>
            <PostGrid
              posts={latest.docs}
              empty={
                <EmptyState
                  title="You've reached the end"
                  body="There are no posts on this page. The newest ones are back at the start."
                  action={
                    <Link to="/" className={emptyActionClass}>
                      Back to the latest posts
                    </Link>
                  }
                />
              }
            />
            <Pagination page={latest.page} totalPages={latest.totalPages} />
          </section>
        </>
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
function Hero({ post }: { post?: PostSummary }) {
  const category = post ? populatedList(post.categories)[0] : undefined
  return (
    <section className="mx-auto max-w-6xl px-3 pt-4 sm:px-4">
      <div className="dark grid gap-10 overflow-hidden rounded-[32px] bg-deep px-5 pt-12 pb-5 text-foreground sm:px-10 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-10">
        <div className="flex flex-col">
          <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)]">
            <span className="hero-line">
              <span>Notes on</span>
            </span>
            <span className="hero-line [--i:1]">
              <span>interfaces</span>
            </span>
          </h1>
          <div className="hero-waterline mt-3 h-px bg-accent/60" />
          <p aria-hidden="true" className="font-display reflection h-[0.6em] overflow-hidden text-[clamp(3rem,7vw,5.5rem)]">
            interfaces
          </p>
          <p className="mt-6 max-w-md text-lg text-foreground">Design engineering, frontend craft and the web platform, written up as I build.</p>
          <SearchForm className="mt-7 max-w-md [&_input]:border-white/15 [&_input]:bg-white/10 [&_input]:shadow-none" />
        </div>

        {post && (
          <article className="hero-card group relative rounded-[24px] border bg-card p-2.5 transition-[border-color] duration-200 hover:border-white/25">
            <PostThumb post={post} sizes={HERO_SIZES} priority />
            <div className="flex flex-col gap-3 px-3 pt-5 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-accent">Newest post</span>
                {category && <CategoryChip category={category} />}
              </div>
              <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em]">
                <Link to="/posts/$slug" params={{ slug: post.slug }} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="line-clamp-2 text-foreground/90">{post.excerpt}</p>
              <PostMeta post={post} />
            </div>
          </article>
        )}
      </div>
    </section>
  )
}

/** One large featured post beside two stacked ones. */
function TopPosts({ posts }: { posts: PostSummary[] }) {
  const [lead, ...rest] = posts
  if (!lead) return null
  return (
    <section aria-labelledby="top-title" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
      <SectionHeading id="top-title">Top posts</SectionHeading>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <PostCard post={lead} sizes="(min-width: 1024px) 640px, 100vw" />
        {rest.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {rest.map((post) => (
              <li key={post.id}>
                <PostCard post={post} row={rest.length > 1} sizes="(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
