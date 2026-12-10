type Ref = number | { id: number }
type SitemapPost = { slug: string; updatedAt: string; author?: Ref | null; categories?: Ref[] | null; tags?: Ref[] | null }
type Term = { id: number; slug: string; updatedAt: string }

// ISO strings in UTC sort as text.
const newest = (dates: string[]) => [...dates].sort().at(-1)
const idOf = (ref: Ref) => (typeof ref === 'object' ? ref.id : ref)

/** A list page changes when its posts do. Lists with no posts are left out: they're noindex. */
function listEntries(prefix: string, terms: Term[], posts: SitemapPost[], refs: (post: SitemapPost) => Ref[]) {
  return terms.flatMap((term) => {
    const own = posts.filter((p) => refs(p).some((ref) => idOf(ref) === term.id))
    return own.length ? [{ path: `${prefix}/${term.slug}`, lastmod: newest([term.updatedAt, ...own.map((p) => p.updatedAt)]) }] : []
  })
}

export function sitemapEntries(posts: SitemapPost[], terms: { categories: Term[]; tags: Term[]; authors: Term[] }) {
  return [
    { path: '/', lastmod: newest(posts.map((p) => p.updatedAt)) },
    ...posts.map((p) => ({ path: `/posts/${p.slug}`, lastmod: p.updatedAt })),
    ...listEntries('/categories', terms.categories, posts, (p) => p.categories ?? []),
    ...listEntries('/tags', terms.tags, posts, (p) => p.tags ?? []),
    ...listEntries('/authors', terms.authors, posts, (p) => (p.author ? [p.author] : [])),
  ]
}
