import { createFileRoute, notFound } from '@tanstack/react-router'

import { ListingPage, postCount } from '@/components/listing-page'
import { JsonLd } from '@/components/json-ld'
import { NotFound, PostGridSkeleton } from '@/components/states'
import { pageFromSearch } from '@/lib/format'
import { getTaxonomyPage } from '@/lib/payload/queries'
import { breadcrumbs, seo, termDescription } from '@/lib/seo'

export const Route = createFileRoute('/categories/$slug')({
  validateSearch: pageFromSearch,
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ params, deps }) => {
    const data = await getTaxonomyPage({ data: { collection: 'categories', slug: params.slug, page: deps.page } })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, params }) =>
    seo({
      title: loaderData ? `${loaderData.term.title} articles` : 'Category not found',
      description: loaderData && (('description' in loaderData.term && loaderData.term.description) || termDescription(loaderData.term.title, loaderData.posts.docs)),
      path: `/categories/${params.slug}`,
      page: loaderData?.posts.page,
      noindex: !loaderData?.posts.docs.length,
    }),
  pendingComponent: () => <PostGridSkeleton />,
  notFoundComponent: () => <NotFound title="Category not found" body="There's no category with that name. Browse all posts instead." />,
  component: Page,
})

function Page() {
  const { term, posts } = Route.useLoaderData()
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: 'Posts', path: '/' }, { name: term.title, path: `/categories/${term.slug}` }])} />
      <ListingPage
        kicker="Category"
        title={term.title}
        description={'description' in term ? term.description : undefined}
        aside={postCount(posts.totalDocs)}
        posts={posts}
      />
    </>
  )
}
