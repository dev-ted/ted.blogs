export const SITE = {
  name: 'ted.blogs',
  tagline: 'Notes on interfaces, design engineering and the web platform.',
  url: (import.meta.env.VITE_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  portfolio: 'https://frontendted.co.za',
  locale: 'en_ZA',
} as const

export const absoluteUrl = (path = '/') => new URL(path, SITE.url).toString()
