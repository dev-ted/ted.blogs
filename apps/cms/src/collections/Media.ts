import type { CollectionConfig } from 'payload'

import { revalidateHooks } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  admin: { group: 'Content' },
  hooks: revalidateHooks,
  upload: {
    mimeTypes: ['image/*'],
    // Cloudinary serves every size through URL transforms; nothing is resized here.
    disableLocalStorage: true,
    focalPoint: false,
    crop: false,
  },
  fields: [
    { name: 'alt', type: 'text', required: true, admin: { description: 'Describe the image for screen readers.' } },
    { name: 'caption', type: 'text' },
  ],
}
