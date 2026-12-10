export type TocItem = { id: string; text: string; level: 2 | 3 }

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")

/** Table of contents from the heading ids the CMS writes into contentHtml. */
export function tocFromHtml(html: string): TocItem[] {
  return [...html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)].map((m) => ({
    level: Number(m[1]) as 2 | 3,
    id: m[2]!,
    text: decode(m[3]!),
  }))
}
