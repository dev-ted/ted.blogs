import type { Author, Category, Media, Post, Tag } from '@ted/types'

export type { Author, Category, Media, Post, Tag }

export type Paginated<T> = {
  docs: T[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

/** Relationships come back populated at depth ≥ 1; this narrows the `number | Doc` unions. */
export const populated = <T extends { id: number }>(value: number | T | null | undefined): T | undefined =>
  typeof value === 'object' && value !== null ? value : undefined

export const populatedList = <T extends { id: number }>(values: (number | T)[] | null | undefined): T[] =>
  (values ?? []).filter((v): v is T => typeof v === 'object')

/** Post as shown in lists: body fields are not fetched. */
export type PostSummary = Omit<Post, 'content' | 'contentHtml'>

/** Post page: rendered HTML only; the Lexical JSON stays in the CMS. */
export type PostDetail = Omit<Post, 'content'>
