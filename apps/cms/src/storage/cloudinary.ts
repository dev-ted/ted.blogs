import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { v2 as cloudinary } from 'cloudinary'
import path from 'path'

const FOLDER = 'ted-blogs'

const publicId = (filename: string, prefix?: string) =>
  path.posix.join(FOLDER, prefix ?? '', filename.replace(/\.[^.]+$/, ''))

const fileURL = (filename: string, prefix?: string) =>
  cloudinary.url(`${publicId(filename, prefix)}${path.extname(filename)}`, { secure: true })

/**
 * Images live in Cloudinary and are served straight from its CDN. The frontend asks for
 * resized/format-negotiated variants through URL transforms, so Payload keeps no image sizes.
 */
export const cloudinaryAdapter = (): Adapter => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })

  return ({ prefix }) => ({
    name: 'cloudinary',
    generateURL: ({ filename }) => fileURL(filename, prefix),
    handleUpload: async ({ file }) => {
      await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            { public_id: publicId(file.filename, prefix), overwrite: true, resource_type: 'image' },
            (err, result) => (err ? reject(err) : resolve(result)),
          )
          .end(file.buffer)
      })
    },
    handleDelete: async ({ filename }) => {
      await cloudinary.uploader.destroy(publicId(filename, prefix), { resource_type: 'image' })
    },
    staticHandler: (_req, { params }) => Response.redirect(fileURL(params.filename, prefix), 302),
  })
}
