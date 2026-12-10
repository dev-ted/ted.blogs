export const SITE = {
  name: 'ted.blogs',
  tagline: 'Notes on interfaces, design engineering and the web platform.',
  /** Home page <title> and meta description: what people search for, in plain words. */
  title: 'Frontend, CSS and design engineering articles',
  description: 'Articles on CSS, interfaces, motion and design engineering, written up as I build: working code, browser support, accessibility notes and sources.',
  url: (import.meta.env.VITE_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  portfolio: 'https://frontendted.co.za',
  locale: 'en_ZA',
} as const

export const absoluteUrl = (path = '/') => new URL(path, SITE.url).toString()
