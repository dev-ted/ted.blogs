import { formatDate } from '@/lib/format'
import { populated } from '@/lib/payload/types'
import type { PostSummary } from '@/lib/payload/types'

/** Author, date and reading time as separate items, not a dot-joined string. */
export function PostMeta({ post, className = '' }: { post: PostSummary; className?: string }) {
  const author = populated(post.author)
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground ${className}`}>
      {author && <span className="text-foreground/80">{author.name}</span>}
      {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
      {post.readingTime ? <span>{post.readingTime} min read</span> : null}
    </div>
  )
}
