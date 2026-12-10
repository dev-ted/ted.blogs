import { useEffect, useState } from 'react'

import { getSearchIndex } from '@/lib/payload/queries'
import type { SearchDoc } from '@/lib/search'

let pending: Promise<SearchDoc[]> | null = null

/** Starts the (edge-cached) index download once per page load; call on hover to get a head start. */
export function loadSearchIndex() {
  pending ??= getSearchIndex().catch((err: unknown) => {
    pending = null
    throw err
  })
  return pending
}

export function useSearchIndex(enabled: boolean) {
  const [state, setState] = useState<{ docs: SearchDoc[] | null; failed: boolean }>({ docs: null, failed: false })
  useEffect(() => {
    if (!enabled || state.docs) return
    let live = true
    loadSearchIndex().then(
      (docs) => live && setState({ docs, failed: false }),
      () => live && setState({ docs: null, failed: true }),
    )
    return () => {
      live = false
    }
  }, [enabled, state.docs])
  return state
}
