import type { SerializedEditorState, SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical'
import type { HTMLConvertersFunctionAsync } from '@payloadcms/richtext-lexical/html-async'

import { codeToHtml } from 'shiki'

import { slugify } from '../fields/slug'

type Node = SerializedLexicalNode & { text?: string; children?: Node[] }

export const textOf = (node: Node): string =>
  node.text ?? (node.children ?? []).map(textOf).join(node.type === 'root' ? ' ' : '')

export const readingTime = (state: SerializedEditorState | null | undefined) => {
  if (!state?.root) return 1
  const words = textOf(state.root as Node).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 225))
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Cloudinary resize + automatic format/quality. */
export const cld = (url: string, width: number) =>
  url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`)

type Upload = { url?: string | null; alt?: string | null; width?: number | null; height?: number | null; caption?: string | null }
type CodeFields = { code?: string; language?: string; filename?: string }

/** Headings get ids (for the table of contents), images become responsive Cloudinary <img>, code blocks become <pre>. */
export const htmlConverters: HTMLConvertersFunctionAsync = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: async ({ node, nodesToHTML }) => {
    const tag = ['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h2'
    const inner = (await nodesToHTML({ nodes: node.children })).join('')
    return `<${tag} id="${slugify(textOf(node as Node))}">${inner}</${tag}>`
  },
  upload: async ({ node, populate }) => {
    const value = node.value as Upload | number | string
    const doc =
      typeof value === 'object' ? value : await populate?.<Upload & { id: number }>({ collectionSlug: node.relationTo, id: value })
    if (!doc?.url) return ''
    const widths = [480, 768, 1080, 1440]
    const srcset = widths.map((w) => `${escape(cld(doc.url!, w))} ${w}w`).join(', ')
    const caption = doc.caption ? `<figcaption>${escape(doc.caption)}</figcaption>` : ''
    return `<figure><img src="${escape(cld(doc.url, 1080))}" srcset="${srcset}" sizes="(min-width: 768px) 720px, 100vw" alt="${escape(doc.alt ?? '')}" width="${doc.width ?? ''}" height="${doc.height ?? ''}" loading="lazy" decoding="async" />${caption}</figure>`
  },
  blocks: {
    // Highlighted here so readers download no highlighter; the web app adds the copy button behaviour.
    Code: async ({ node }: { node: { fields: CodeFields } }) => {
      const { code = '', language = 'text', filename } = node.fields
      const pre = await codeToHtml(code, { lang: language, theme: 'github-dark-default' }).catch(() =>
        codeToHtml(code, { lang: 'text', theme: 'github-dark-default' }),
      )
      const label = filename ? `<span class="code-name">${escape(filename)}</span>` : `<span class="code-lang">${escape(language)}</span>`
      return `<figure class="code" data-language="${escape(language)}"><figcaption>${label}<button type="button" class="code-copy" data-copy>Copy</button></figcaption>${pre}</figure>`
    },
  },
})
