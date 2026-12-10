import { stringify } from 'qs-esm'

/** Thrown for every CMS failure so routes can tell "missing" (404) from "CMS down" (5xx). */
export class PayloadError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'PayloadError'
  }
}

type FetchOptions = { draft?: boolean }

export const baseUrl = () => (process.env.PAYLOAD_URL ?? 'http://localhost:3001').replace(/\/$/, '')

/**
 * The only place the web app talks to Payload's REST API. Server-side only: it is called from
 * server functions and server routes, so the API key never reaches the browser.
 */
export async function payloadFetch<T>(path: string, query: Record<string, unknown> = {}, { draft }: FetchOptions = {}) {
  const qs = stringify({ depth: 1, ...query, ...(draft ? { draft: 'true' } : {}) }, { addQueryPrefix: true })
  const headers: HeadersInit = { Accept: 'application/json' }
  if (draft) {
    const key = process.env.PAYLOAD_API_KEY
    if (!key) throw new PayloadError('PAYLOAD_API_KEY is not set, so drafts cannot be read.', 500)
    headers.Authorization = `users API-Key ${key}`
  }

  let res: Response
  try {
    res = await fetch(`${baseUrl()}/api/${path}${qs}`, { headers, signal: AbortSignal.timeout(8000) })
  } catch {
    throw new PayloadError('The content server did not respond.', 503)
  }
  if (!res.ok) throw new PayloadError(`Content request failed (${res.status}).`, res.status)
  return (await res.json()) as T
}
