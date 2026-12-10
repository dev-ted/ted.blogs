import type { CollectionConfig } from 'payload'

import { editorWrites, isEditor } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Admin' },
  // API keys let the web app read drafts for preview, server-side only.
  auth: { useAPIKey: true },
  // Only editors see or change accounts; the web app's API user can't (first-user signup bypasses this).
  access: { admin: isEditor, read: isEditor, ...editorWrites },
  fields: [{ name: 'name', type: 'text' }],
}
