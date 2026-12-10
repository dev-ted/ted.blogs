import { Link } from '@tanstack/react-router'

import { populatedList } from '@/lib/payload/types'
import type { PostSummary } from '@/lib/payload/types'
import { cn } from '@/lib/utils'

import { CategoryChip } from './category-chip'
import { PostMeta } from './post-meta'
import { PostThumb } from './post-thumb'

type Props = { post: PostSummary; headingLevel?: 'h2' | 'h3'; sizes?: string; row?: boolean }

/** A rounded panel with the thumbnail inset. Whole card is clickable through the title link's ::after. `row` puts the thumbnail beside the text on large screens. */
export function PostCard({ post, headingLevel = 'h3', sizes = '(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw', row }: Props) {
  const Heading = headingLevel
  const category = populatedList(post.categories)[0]
  return (
    <article
      className={cn(
        'reveal group relative flex h-full flex-col gap-1 rounded-[24px] border bg-card p-2.5 shadow-card transition-[border-color] duration-200 hover:border-foreground/20',
        row && 'lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-stretch lg:gap-2',
      )}
    >
      <PostThumb post={post} sizes={sizes} className={cn(row && 'lg:aspect-auto lg:h-full lg:min-h-44')} />
      <div className="flex flex-1 flex-col gap-2.5 px-3 pt-4 pb-3">
        {category && (
          <div>
            <CategoryChip category={category} />
          </div>
        )}
        <Heading className="text-xl leading-snug font-semibold tracking-[-0.025em]">
          <Link to="/posts/$slug" params={{ slug: post.slug }} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
            {post.title}
          </Link>
        </Heading>
        <p className={cn('line-clamp-2 text-foreground/90', row && 'lg:line-clamp-1')}>{post.excerpt}</p>
        <PostMeta post={post} className="mt-auto pt-1" />
      </div>
    </article>
  )
}
