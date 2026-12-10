import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Suspense, lazy, useEffect } from 'react'

import { Avatar, AuthorCard } from '@/components/author-card'
import { CategoryChip } from '@/components/category-chip'
import { CoverArt } from '@/components/cover-art'
import { JsonLd } from '@/components/json-ld'
import { PostCard } from '@/components/post-card'
import { NotFound } from '@/components/states'
import { formatDate } from '@/lib/format'
import { cld, imageProps } from '@/lib/payload/image'
import { getPost, recordView } from '@/lib/payload/queries'
import { populated, populatedList } from '@/lib/payload/types'
import type { PostDetail } from '@/lib/payload/types'
import { breadcrumbs, personLd, seo } from '@/lib/seo'
import { SITE, absoluteUrl } from '@/lib/site'
import { tocFromHtml } from '@/lib/toc'

const LivePreview = lazy(() => import('@/components/live-preview'))
const COVER_SIZES = '(min-width: 1152px) 1104px, 100vw'

export const Route = createFileRoute('/posts/$slug')({
  validateSearch: (search: Record<string, unknown>): { preview?: 1 } => (search.preview === 1 || search.preview === '1' ? { preview: 1 } : {}),
  loaderDeps: ({ search }) => ({ preview: search.preview === 1 }),
  loader: async ({ params, deps }) => {
    const data = await getPost({ data: { slug: params.slug, preview: deps.preview } })
    if (!data) throw notFound()
    return data
  },
  headers: ({ loaderData }) => (loaderData?.preview ? { 'Cache-Control': 'private, no-store' } : undefined),
  head: ({ loaderData, params }) => {
    if (!loaderData) return seo({ title: 'Post not found', path: `/posts/${params.slug}`, noindex: true })
    const { post, preview } = loaderData
    const cover = populated(post.coverImage)
    const ogImage = populated(post.meta?.image) ?? cover
    const base = seo({
      title: post.meta?.title || post.title,
      description: post.meta?.description || post.excerpt,
      path: `/posts/${post.slug}`,
      canonical: post.meta?.canonicalUrl,
      // An uploaded image wins; otherwise the generated share image for this post.
      image: ogImage?.url ? cld(ogImage.url, 1200).replace('c_limit,w_1200', 'c_fill,g_auto,w_1200,h_630') : absoluteUrl(`/og/${post.slug}`),
      type: 'article',
      noindex: preview,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
    })
    const img = imageProps(cover)
    const preload = img ? [{ rel: 'preload', as: 'image', imageSrcSet: img.srcSet, imageSizes: COVER_SIZES, fetchPriority: 'high' as const }] : []
    return { ...base, links: [...base.links, ...preload] }
  },
  notFoundComponent: () => <NotFound title="Post not found" body="This post doesn't exist, or it hasn't been published yet." />,
  component: PostPage,
})

function postJsonLd(post: PostDetail) {
  const author = populated(post.author)
  const cover = populated(post.coverImage)
  const url = absoluteUrl(`/posts/${post.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: [cover?.url ? cld(cover.url, 1200) : absoluteUrl(`/og/${post.slug}`)],
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    ...(post.readingTime ? { timeRequired: `PT${post.readingTime}M` } : {}),
    keywords: populatedList(post.tags).map((t) => t.title).join(', ') || undefined,
    articleSection: populatedList(post.categories)[0]?.title,
    inLanguage: 'en-ZA',
    isPartOf: { '@id': absoluteUrl('/#blog') },
    author: author ? personLd(author) : undefined,
    citation: post.references?.length ? post.references.map((r) => r.url) : undefined,
    publisher: { '@type': 'Person', name: 'Ted', url: SITE.portfolio },
  }
}

function PostPage() {
  const { post, related, preview, cmsUrl } = Route.useLoaderData()
  const author = populated(post.author)
  const categories = populatedList(post.categories)
  const tags = populatedList(post.tags)
  const cover = imageProps(populated(post.coverImage))
  const html = post.contentHtml ?? ''
  const toc = tocFromHtml(html)

  // One view per browser per post per day; drafts and previews don't count.
  useEffect(() => {
    if (preview) return
    const key = `viewed:${post.slug}`
    const today = new Date().toISOString().slice(0, 10)
    try {
      if (localStorage.getItem(key) === today) return
      localStorage.setItem(key, today)
    } catch {
      // Storage blocked: still count, just without the daily dedupe.
    }
    void recordView({ data: post.slug })
  }, [post.slug, preview])

  return (
    <main id="main">
      <JsonLd data={postJsonLd(post)} />
      <JsonLd
        data={breadcrumbs([
          { name: 'Posts', path: '/' },
          ...(categories[0] ? [{ name: categories[0].title, path: `/categories/${categories[0].slug}` }] : []),
          { name: post.title, path: `/posts/${post.slug}` },
        ])}
      />
      {preview && (
        <>
          <Suspense>
            <LivePreview serverURL={cmsUrl} />
          </Suspense>
          <div role="status" className="sticky top-16 z-30 border-b border-accent/30 bg-[color-mix(in_oklab,var(--accent)_12%,var(--background))] px-4 py-2 text-center text-sm">
            Preview mode: you're seeing the latest draft.{' '}
            <a href={`/api/exit-preview?path=/posts/${post.slug}`} className="font-medium underline underline-offset-4">
              Exit preview
            </a>
          </div>
        </>
      )}

      <article>
        <header className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
          <nav aria-label="Breadcrumb" className="mb-8 font-mono text-xs text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link to="/" className="hover:text-foreground">
                  Posts
                </Link>
              </li>
              {categories[0] && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link to="/categories/$slug" params={{ slug: categories[0].slug }} className="hover:text-foreground">
                      {categories[0].title}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>
          <div className="max-w-3xl space-y-6">
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <CategoryChip key={c.id} category={c} />
                ))}
              </div>
            )}
            <h1 className="text-[clamp(2.25rem,5.5vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.04em]">{post.title}</h1>
            <p className="text-xl text-foreground">{post.excerpt}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {author && (
                <Link to="/authors/$slug" params={{ slug: author.slug }} className="flex items-center gap-3 font-medium hover:underline">
                  <Avatar author={author} size={36} />
                  {author.name}
                </Link>
              )}
              <div className="flex gap-4 font-mono text-xs text-muted-foreground">
                {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
                {post.readingTime ? <span>{post.readingTime} min read</span> : null}
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
          {cover ? (
            <img
              {...cover}
              alt={cover.alt}
              sizes={COVER_SIZES}
              loading="eager"
              fetchPriority="high"
              className="aspect-[16/9] w-full rounded-[24px] border object-cover"
            />
          ) : (
            <div data-tint={categories[0]?.tint ?? 'teal'} className="aspect-[16/9] overflow-hidden rounded-[24px] bg-[color-mix(in_oklab,var(--tint)_14%,var(--card))]">
              <CoverArt title={post.title} slug={post.slug} topic={categories[0]?.title} className="size-full" />
            </div>
          )}
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0">
            {html ? (
              // The click bubbles up from the CMS-rendered "Copy" buttons on code blocks.
              <div className="prose" onClick={copyCode} dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="text-muted-foreground">This post has no content yet.</p>
            )}

            {post.references && post.references.length > 0 && (
              <section aria-labelledby="references" className="mt-14 border-t border-border pt-8">
                <h2 id="references" className="text-lg font-semibold tracking-tight">
                  References
                </h2>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-[0.9375rem] marker:font-mono marker:text-xs marker:text-muted-foreground">
                  {post.references.map((r) => (
                    <li key={r.id ?? r.url}>
                      <a href={r.url} rel="noopener" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-accent">
                        {r.title}
                      </a>
                      {r.publisher && <>, {r.publisher}</>}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {tags.length > 0 && (
              <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li key={t.id}>
                    <Link
                      to="/tags/$slug"
                      params={{ slug: t.slug }}
                      className="inline-flex h-7 items-center rounded-full bg-muted px-3 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      #{t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {author && (
              <div className="mt-12 max-w-[68ch]">
                <AuthorCard author={author} />
              </div>
            )}
          </div>

          {toc.length > 1 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-24 space-y-3 border-l pl-5">
                <p className="text-sm font-semibold">On this page</p>
                <ol className="space-y-2 text-sm">
                  {toc.map((item) => (
                    <li key={item.id} className={item.level === 3 ? 'pl-3' : undefined}>
                      <a href={`#${item.id}`} className="text-muted-foreground transition-colors hover:text-foreground">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
          <h2 id="related-title" className="reveal font-display mb-8 text-[clamp(2.25rem,4.5vw,3.25rem)]">
            Keep reading
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

function copyCode(e: React.MouseEvent) {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]')
  const code = button?.closest('figure')?.querySelector('pre')?.textContent
  if (!button || code == null) return
  void navigator.clipboard.writeText(code).then(() => {
    button.textContent = 'Copied'
    setTimeout(() => (button.textContent = 'Copy'), 1500)
  })
}
