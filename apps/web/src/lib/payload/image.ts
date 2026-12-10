import type { Media } from './types'

const WIDTHS = [320, 480, 640, 768, 1080, 1440, 1920]

/** Cloudinary delivery URL with resize + automatic format/quality. Non-Cloudinary URLs pass through. */
export const cld = (url: string, width: number) =>
  url.includes('res.cloudinary.com') ? url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`) : url

export function imageProps(media: Media | undefined, maxWidth = 1920) {
  if (!media?.url) return undefined
  const url = media.url
  const widths = WIDTHS.filter((w) => w <= maxWidth)
  return {
    src: cld(url, Math.min(maxWidth, 1080)),
    srcSet: widths.map((w) => `${cld(url, w)} ${w}w`).join(', '),
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    alt: media.alt,
  }
}
