import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { PostViews } from './collections/PostViews'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { SERVER_URL, WEB_URL } from './lib/env'
import { ensureWebUser } from './lib/web-user'
import { cloudinaryAdapter } from './storage/cloudinary'
import type { Post } from '@ted/types'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  onInit: ensureWebUser,
  serverURL: SERVER_URL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · ted.blogs',
      description: 'Content studio for blog.frontendted.co.za',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
      robots: 'noindex, nofollow',
    },
    components: {
      graphics: { Logo: '/components/Logo#Logo', Icon: '/components/Logo#Icon' },
    },
    livePreview: {
      collections: ['posts'],
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 834, height: 1112 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Posts, Authors, Categories, Tags, Media, Users, PostViews],
  cors: [WEB_URL],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { declare: false, outputFile: path.resolve(dirname, '../../../packages/types/payload-types.ts') },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || '' } }),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || 'blog@frontendted.co.za',
        defaultFromName: 'ted.blogs',
      })
    : undefined,
  plugins: [
    cloudStoragePlugin({
      enabled: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
      collections: { media: { adapter: cloudinaryAdapter(), disableLocalStorage: true, disablePayloadAccessControl: true } },
    }),
    seoPlugin({
      collections: ['posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => `${(doc as Post).title} · ted.blogs`,
      generateDescription: ({ doc }) => (doc as Post).excerpt,
      generateImage: ({ doc }) => {
        const cover = (doc as Post).coverImage
        return typeof cover === 'object' && cover ? cover.id : (cover ?? '')
      },
      generateURL: ({ doc }) => `${WEB_URL}/posts/${(doc as Post).slug}`,
      fields: ({ defaultFields }) => [
        ...defaultFields,
        {
          name: 'canonicalUrl',
          type: 'text',
          label: 'Canonical URL',
          admin: { description: 'Only set this if the post first appeared elsewhere. Defaults to the post URL.' },
        },
      ],
    }),
  ],
})
