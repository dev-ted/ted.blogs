import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { WEB_URL } from '../lib/env'

type Doc = { id: number | string; _status?: 'draft' | 'published' | null }

// ponytail: the web app tags every cached page with one "content" tag, so any publish purges the
// whole (small) site. Send per-slug tags here if the blog ever gets big enough to matter.
const ping = async (log: { error: (msg: string) => void }) => {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) return
  try {
    const res = await fetch(`${WEB_URL}/api/revalidate`, {
      method: 'POST',
      headers: { 'x-revalidate-secret': secret },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) log.error(`Revalidate failed: ${res.status}`)
  } catch (err) {
    log.error(`Revalidate failed: ${err instanceof Error ? err.message : String(err)}`)
  }
}

/** Purge the frontend cache when published content changes. Draft autosaves are ignored. */
export const revalidateAfterChange: CollectionAfterChangeHook<Doc> = ({ doc, previousDoc, req }) => {
  const touchesLive = doc._status === undefined || doc._status === 'published' || previousDoc?._status === 'published'
  if (touchesLive) void ping(req.payload.logger)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  void ping(req.payload.logger)
  return doc
}

export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}
