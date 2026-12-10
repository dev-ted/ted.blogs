import { Link } from '@tanstack/react-router'

import type { Category } from '@/lib/payload/types'

export function CategoryChip({ category }: { category: Category }) {
  return (
    <Link
      to="/categories/$slug"
      params={{ slug: category.slug }}
      data-tint={category.tint}
      className="relative z-10 inline-flex h-6 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-[color-mix(in_oklab,var(--tint)_50%,var(--border))]"
    >
      <span className="size-1.5 rounded-full bg-[var(--tint)]" aria-hidden="true" />
      {category.title}
    </Link>
  )
}
