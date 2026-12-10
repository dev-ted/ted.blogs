import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Admin' },
  // API keys let the web app read drafts for preview, server-side only.
  auth: { useAPIKey: true },
  fields: [{ name: 'name', type: 'text' }],
}
