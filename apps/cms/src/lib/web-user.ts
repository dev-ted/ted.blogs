import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'

import { WEB_USER_EMAIL as email } from '../access'

/**
 * A login-less user whose API key the web app uses (drafts, view counts). Created or re-keyed from
 * PAYLOAD_API_KEY, the same value as the web app's, once the first admin exists (on the next start).
 */
export async function ensureWebUser(payload: Payload) {
  const apiKey = process.env.PAYLOAD_API_KEY
  if (!apiKey) return
  // Payload only offers "create first user" while there are no users, so wait for a real admin.
  const admins = await payload.count({ collection: 'users', where: { email: { not_equals: email } } })
  if (!admins.totalDocs) {
    await payload.delete({ collection: 'users', where: { email: { equals: email } } })
    return
  }
  const { docs } = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, showHiddenFields: true })
  const user = docs[0] as { id: number | string; apiKey?: string | null } | undefined
  if (!user) {
    await payload.create({
      collection: 'users',
      data: { email, name: 'Web app (preview)', password: randomBytes(24).toString('hex'), enableAPIKey: true, apiKey },
    })
    payload.logger.info('Created the web app API user.')
  } else if (user.apiKey !== apiKey) {
    await payload.update({ collection: 'users', id: user.id, data: { enableAPIKey: true, apiKey } })
    payload.logger.info('Updated the web app API key.')
  }
}
