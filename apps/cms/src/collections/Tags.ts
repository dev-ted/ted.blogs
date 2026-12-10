import type { CollectionConfig } from 'payload'

import { editorWrites } from '../access'

import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Tags: CollectionConfig = {
  slug: 'tags',
  access: { read: () => true, ...editorWrites },
  admin: { useAsTitle: 'title', group: 'Taxonomy' },
  hooks: revalidateHooks,
  fields: [{ name: 'title', type: 'text', required: true }, slugField()],
}
