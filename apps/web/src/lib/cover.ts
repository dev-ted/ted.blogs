export type Motif = 'layout' | 'motion' | 'performance' | 'web' | 'content' | 'shapes'

const KEYWORDS: [Motif, RegExp][] = [
  ['motion', /\b(motion|animat\w*|spring|eas(e|ing)|transition|gesture)\b/i],
  ['performance', /\b(perf\w*|speed|fast|shift|lcp|cache|caching|load\w*|vitals|bundle)\b/i],
  ['web', /\b(seo|server|ssr|render\w*|head|meta|api|router|tanstack|next\.?js|frontend)\b/i],
  ['content', /\b(cms|payload|headless|content|brand\w*|white-?label|data\w*|blocks?)\b/i],
  ['layout', /\b(layout|grid|css|design\w*|responsive|spacing|typograph\w*|type)\b/i],
]
const ALL: Motif[] = ['layout', 'motion', 'performance', 'web', 'content', 'shapes']

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Deterministic random numbers from a string (mulberry32), so a post's cover never changes. */
export function rng(seed: string) {
  let a = hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const match = (text: string) => KEYWORDS.find(([, re]) => re.test(text))?.[0]

/** A keyword in the title picks the picture, then one in the topic, otherwise the slug does. */
export const motifFor = (title: string, topic: string | null | undefined, slug: string): Motif => match(title) ?? match(topic ?? '') ?? ALL[hash(slug) % ALL.length]!
