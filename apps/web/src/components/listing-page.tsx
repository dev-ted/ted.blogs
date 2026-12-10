import { Pagination } from './pagination'
import { PostGrid } from './post-grid'
import type { Paginated, PostSummary } from '@/lib/payload/types'

/** Header + paginated grid, shared by category, tag, author and search pages. */
export function ListingPage({ kicker, title, description, aside, posts, empty }: { kicker: string; title: string; description?: string | null; aside?: React.ReactNode; posts: Paginated<PostSummary>; empty?: React.ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
      <header className="mb-12 flex flex-col gap-6 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs text-muted-foreground">{kicker}</p>
          <h1 className="font-display text-[clamp(3rem,8vw,5.5rem)]">{title}</h1>
          {description && <p className="text-lg">{description}</p>}
        </div>
        {aside}
      </header>
      <PostGrid posts={posts.docs} empty={empty} />
      <Pagination page={posts.page} totalPages={posts.totalPages} />
    </main>
  )
}

export const postCount = (n: number) => (
  <p className="shrink-0 font-mono text-xs text-muted-foreground">
    {n} {n === 1 ? 'post' : 'posts'}
  </p>
)
