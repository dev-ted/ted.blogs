import { cld } from './payload/image'
import { populated } from './payload/types'
import type { Author } from './payload/types'
import { SITE, absoluteUrl } from './site'

type SeoInput = {
  title?: string
  description?: string
  path: string
  /** Page of a paginated list. Each page is its own canonical URL, as Google asks. */
  page?: number
  image?: string | null
  type?: 'website' | 'article' | 'profile'
  canonical?: string | null
  noindex?: boolean
  publishedTime?: string | null
  modifiedTime?: string | null
}

/** Every route's head(): title, description, canonical, Open Graph and Twitter tags in one call. */
export function seo({ title, description = SITE.description, path, page = 1, image, type = 'website', canonical, noindex, publishedTime, modifiedTime }: SeoInput) {
  const paged = page > 1
  const base = title ?? SITE.title
  const name = paged ? `${base}, page ${page}` : base
  const fullTitle = name.includes(SITE.name) ? name : `${name} · ${SITE.name}`
  const url = canonical || absoluteUrl(paged ? `${path}?page=${page}` : path)
  const ogImage = image ?? absoluteUrl('/og.png')

  const meta = [
    { title: fullTitle },
    { name: 'description', content: description },
    { property: 'og:site_name', content: SITE.name },
    { property: 'og:locale', content: SITE.locale },
    { property: 'og:type', content: type },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: ogImage },
    // Every share image on the site is made at this size.
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: name },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage },
    { name: 'robots', content: noindex ? 'noindex, follow' : 'max-image-preview:large' },
    ...(publishedTime ? [{ property: 'article:published_time', content: publishedTime }] : []),
    ...(modifiedTime ? [{ property: 'article:modified_time', content: modifiedTime }] : []),
  ]

  return { meta, links: [{ rel: 'canonical', href: url }] }
}

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
})

/** The same Person (one @id) wherever the author appears, so search engines join them up. */
export function personLd(author: Author) {
  const url = absoluteUrl(`/authors/${author.slug}`)
  const avatar = populated(author.avatar)
  const sameAs = Object.values(author.links ?? {}).filter((v): v is string => typeof v === 'string' && v.length > 0)
  return {
    '@type': 'Person',
    '@id': url,
    name: author.name,
    url,
    ...(author.role ? { jobTitle: author.role } : {}),
    ...(author.bio ? { description: author.bio } : {}),
    ...(avatar?.url ? { image: cld(avatar.url, 400) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
}

/** Description for a category or tag without its own: names real posts, so no two pages share one. */
export const termDescription = (title: string, posts: { title: string }[]) =>
  posts.length ? `${title} articles on ${SITE.name}, including “${posts.slice(0, 2).map((p) => p.title).join('” and “')}”.` : `${title} articles on ${SITE.name}.`
