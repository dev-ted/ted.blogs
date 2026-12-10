import type { CollectionConfig } from 'payload'

import { editorWrites } from '../access'

import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Authors: CollectionConfig = {
  slug: 'authors',
  access: { read: () => true, ...editorWrites },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'role', 'slug'] },
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'role', type: 'text', admin: { description: 'e.g. Frontend developer' } },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea', maxLength: 400 },
    {
      name: 'links',
      type: 'group',
      fields: [
        { name: 'website', type: 'text' },
        { name: 'github', type: 'text' },
        { name: 'x', type: 'text', label: 'X / Twitter' },
        { name: 'linkedin', type: 'text' },
      ],
    },
  ],
}
