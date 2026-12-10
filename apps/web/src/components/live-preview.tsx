import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from '@tanstack/react-router'

/** Loaded only in preview mode: re-runs the route loader whenever the editor autosaves. */
export default function LivePreview({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  return <RefreshRouteOnSave serverURL={serverURL} refresh={() => void router.invalidate()} />
}
