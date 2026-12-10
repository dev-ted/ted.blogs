import type { CollectionConfig } from 'payload'

import { editorWrites } from '../access'

import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: { read: () => true, ...editorWrites },
  admin: { useAsTitle: 'title', group: 'Taxonomy', defaultColumns: ['title', 'tint', 'slug'] },
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'description', type: 'textarea', maxLength: 200 },
    {
      name: 'tint',
      type: 'select',
      required: true,
      defaultValue: 'teal',
      admin: { description: 'Card colour on the blog. Keep to the brand palette.' },
      options: ['teal', 'violet', 'coral', 'amber', 'sky', 'ink'].map((v) => ({ label: v, value: v })),
    },
  ],
}
