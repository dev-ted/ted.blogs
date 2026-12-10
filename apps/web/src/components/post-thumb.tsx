import { imageProps } from '@/lib/payload/image'
import { populated } from '@/lib/payload/types'
import type { PostSummary } from '@/lib/payload/types'
import { cn } from '@/lib/utils'

import { CoverArt } from './cover-art'

type Props = { post: PostSummary; sizes: string; priority?: boolean; className?: string }

/**
 * Cover image, or (when there is none) the post's generated cover on a panel tinted by its category.
 * Fixed aspect ratio either way, so nothing shifts on load.
 */
export function PostThumb({ post, sizes, priority, className }: Props) {
  const category = populated(post.categories?.[0])
  const image = imageProps(populated(post.coverImage))

  return (
    <div
      data-tint={category?.tint ?? 'teal'}
      className={cn('relative isolate aspect-[16/10] overflow-hidden rounded-[16px] bg-[color-mix(in_oklab,var(--tint)_14%,var(--card))]', className)}
    >
      {image ? (
        <img
          {...image}
          alt={image.alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-(--ease-out) group-hover:scale-[1.03]"
        />
      ) : (
        <CoverArt title={post.title} slug={post.slug} topic={category?.title} className="absolute inset-0 size-full" />
      )}
    </div>
  )
}
