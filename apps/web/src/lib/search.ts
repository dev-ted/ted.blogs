export type SearchDoc = {
  slug: string
  title: string
  excerpt: string
  publishedAt: string | null
  readingTime: number | null
  category: { title: string; slug: string; tint: string } | null
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export const terms = (q: string) => norm(q).split(/\s+/).filter(Boolean).slice(0, 8)

/**
 * Every term must appear somewhere. Title hits weigh most, then category, then summary; a title that
 * starts with a term gets a bonus. Ties keep the newest-first order of the index.
 */
export function searchDocs(docs: SearchDoc[], q: string, limit = Infinity) {
  const ts = terms(q)
  if (!ts.length) return []
  const scored: { doc: SearchDoc; score: number }[] = []
  for (const doc of docs) {
    const title = norm(doc.title)
    const cat = norm(doc.category?.title ?? '')
    const excerpt = norm(doc.excerpt)
    let score = 0
    for (const t of ts) {
      const s = (title.includes(t) ? 6 : 0) + (title.startsWith(t) || title.includes(` ${t}`) ? 3 : 0) + (cat.includes(t) ? 3 : 0) + (excerpt.includes(t) ? 1 : 0)
      if (!s) {
        score = 0
        break
      }
      score += s
    }
    if (score) scored.push({ doc, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.doc)
}

/** Splits text into plain and matched parts so the caller can wrap matches in <mark>. */
export function highlight(text: string, q: string): { text: string; hit: boolean }[] {
  const ts = terms(q)
  if (!ts.length) return [{ text, hit: false }]
  const lower = norm(text)
  const hits = new Array<boolean>(text.length).fill(false)
  for (const t of ts) {
    for (let i = lower.indexOf(t); i !== -1; i = lower.indexOf(t, i + 1)) hits.fill(true, i, i + t.length)
  }
  const parts: { text: string; hit: boolean }[] = []
  for (let i = 0; i < text.length; i++) {
    const last = parts.at(-1)
    if (last && last.hit === hits[i]) last.text += text[i]
    else parts.push({ text: text[i]!, hit: hits[i]! })
  }
  return parts
}
