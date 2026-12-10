import { createFileRoute, notFound } from '@tanstack/react-router'

import { Avatar } from '@/components/author-card'
import { JsonLd } from '@/components/json-ld'
import { ListingPage } from '@/components/listing-page'
import { NotFound, PostGridSkeleton } from '@/components/states'
import { pageFromSearch } from '@/lib/format'
import { cld } from '@/lib/payload/image'
import { getAuthorPage } from '@/lib/payload/queries'
import { populated } from '@/lib/payload/types'
import { seo } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'

export const Route = createFileRoute('/authors/$slug')({
  validateSearch: pageFromSearch,
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ params, deps }) => {
    const data = await getAuthorPage({ data: { slug: params.slug, page: deps.page } })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, params }) =>
    seo({
      title: loaderData?.author.name ?? 'Author not found',
      description: loaderData?.author.bio ?? undefined,
      path: `/authors/${params.slug}`,
      type: 'profile',
      noindex: !loaderData,
    }),
  pendingComponent: () => <PostGridSkeleton />,
  notFoundComponent: () => <NotFound title="Author not found" body="There's no author with that name." />,
  component: AuthorPage,
})

function AuthorPage() {
  const { author, posts } = Route.useLoaderData()
  const avatar = populated(author.avatar)
  const sameAs = Object.values(author.links ?? {}).filter((v): v is string => typeof v === 'string' && v.length > 0)
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: author.name,
          url: absoluteUrl(`/authors/${author.slug}`),
          ...(author.role ? { jobTitle: author.role } : {}),
          ...(author.bio ? { description: author.bio } : {}),
          ...(avatar?.url ? { image: cld(avatar.url, 400) } : {}),
          ...(sameAs.length ? { sameAs } : {}),
        }}
      />
      <ListingPage
        kicker={author.role ?? 'Author'}
        title={author.name}
        description={author.bio}
        aside={<Avatar author={author} size={96} />}
        posts={posts}
      />
    </>
  )
}
