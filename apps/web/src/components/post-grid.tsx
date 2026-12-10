import type { PostSummary } from '@/lib/payload/types'

import { PostCard } from './post-card'
import { EmptyState } from './states'

export function PostGrid({ posts, empty }: { posts: PostSummary[]; empty?: React.ReactNode }) {
  if (!posts.length) return <>{empty ?? <EmptyState title="No posts yet" body="New writing will show up here once it's published." />}</>
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  )
}
