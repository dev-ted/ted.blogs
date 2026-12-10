import { SITE, absoluteUrl } from './site'

type SeoInput = {
  title?: string
  description?: string
  path: string
  image?: string | null
  type?: 'website' | 'article' | 'profile'
  canonical?: string | null
  noindex?: boolean
  publishedTime?: string | null
  modifiedTime?: string | null
}

/** Every route's head(): title, description, canonical, Open Graph and Twitter tags in one call. */
export function seo({ title, description = SITE.tagline, path, image, type = 'website', canonical, noindex, publishedTime, modifiedTime }: SeoInput) {
  const fullTitle = title ? (title.includes(SITE.name) ? title : `${title} · ${SITE.name}`) : `${SITE.name} · ${SITE.tagline}`
  const url = canonical || absoluteUrl(path)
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
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage },
    ...(noindex ? [{ name: 'robots', content: 'noindex, follow' }] : []),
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
