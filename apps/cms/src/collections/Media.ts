import type { CollectionConfig } from 'payload'

import { editorWrites } from '../access'

import { revalidateHooks } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true, ...editorWrites },
  admin: { group: 'Content' },
  hooks: revalidateHooks,
  upload: {
    // Raster only: SVG can carry scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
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
