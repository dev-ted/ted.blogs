import { Link } from '@tanstack/react-router'

import { imageProps } from '@/lib/payload/image'
import { populated } from '@/lib/payload/types'
import type { Author } from '@/lib/payload/types'

export function Avatar({ author, size = 40 }: { author: Author; size?: number }) {
  const img = imageProps(populated(author.avatar), size * 2)
  if (img) {
    return <img {...img} sizes={`${size}px`} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full border object-cover" style={{ width: size, height: size }} />
  }
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {author.name.charAt(0)}
    </span>
  )
}

export function AuthorCard({ author }: { author: Author }) {
  return (
    <aside aria-label="About the author" className="reveal relative flex gap-4 rounded-[24px] border bg-card p-6 shadow-card">
      <Avatar author={author} size={56} />
      <div className="space-y-1.5">
        <p className="font-semibold">
          <Link to="/authors/$slug" params={{ slug: author.slug }} className="after:absolute after:inset-0 hover:underline">
            {author.name}
          </Link>
        </p>
        {author.role && <p className="font-mono text-xs text-muted-foreground">{author.role}</p>}
        {author.bio && <p>{author.bio}</p>}
      </div>
    </aside>
  )
}
