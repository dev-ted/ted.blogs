import type { CollectionConfig } from 'payload'

/**
 * One row per (anonymous visitor, post, UTC day), so a view only counts once per visitor per day
 * even if the browser blocks storage or someone replays requests. `visitor` is a salted SHA-256
 * from the web app; no IP or user agent is stored. Rows older than yesterday are pruned.
 * Written only by raw SQL in Posts' /view endpoint; hidden and closed to the API.
 */
export const PostViews: CollectionConfig = {
  slug: 'post-views',
  admin: { hidden: true },
  access: { read: () => false, create: () => false, update: () => false, delete: () => false },
  indexes: [{ fields: ['visitor', 'slug', 'day'], unique: true }],
  fields: [
    { name: 'visitor', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true },
    { name: 'day', type: 'text', required: true, index: true },
  ],
}
