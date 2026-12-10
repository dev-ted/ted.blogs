import { createFileRoute, notFound } from '@tanstack/react-router'

import { Avatar } from '@/components/author-card'
import { JsonLd } from '@/components/json-ld'
import { ListingPage } from '@/components/listing-page'
import { NotFound, PostGridSkeleton } from '@/components/states'
import { pageFromSearch } from '@/lib/format'
import { getAuthorPage } from '@/lib/payload/queries'
import { personLd, seo } from '@/lib/seo'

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
      title: loaderData ? [loaderData.author.name, loaderData.author.role].filter(Boolean).join(', ') : 'Author not found',
      description: loaderData?.author.bio ?? undefined,
      path: `/authors/${params.slug}`,
      page: loaderData?.posts.page,
      type: 'profile',
      noindex: !loaderData,
    }),
  pendingComponent: () => <PostGridSkeleton />,
  notFoundComponent: () => <NotFound title="Author not found" body="There's no author with that name." />,
  component: AuthorPage,
})

function AuthorPage() {
  const { author, posts } = Route.useLoaderData()
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personLd(author) }} />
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
