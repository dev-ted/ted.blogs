import { Resvg, initWasm } from '@resvg/resvg-wasm'
import wasm from '@resvg/resvg-wasm/index_bg.wasm?base64'
import font500 from '@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff?base64'
import font600 from '@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff?base64'
import { renderToStaticMarkup } from 'react-dom/server'
import satori from 'satori'

import { CoverArt } from '@/components/cover-art'

// Same values as [data-tint] in styles.css; the renderer has no stylesheet.
const TINTS: Record<string, string> = { teal: '#14b8a6', violet: '#8b5cf6', coral: '#f25f5c', amber: '#f59e0b', sky: '#0ea5e9', ink: '#737373' }
const DEEP = '#0b3836'

// Inlined into the server bundle as base64 (see vite.config.ts), so nothing is read from disk at runtime.
const bytes = (b64: string) => Buffer.from(b64, 'base64')
const fonts = [
  { name: 'Instrument Sans', data: bytes(font500), weight: 500 as const, style: 'normal' as const },
  { name: 'Instrument Sans', data: bytes(font600), weight: 600 as const, style: 'normal' as const },
]
let ready: Promise<void> | null = null

/** Mixes a hex colour into white, like color-mix(in srgb, tint p%, white). */
const mix = (hex: string, p: number) => {
  const n = parseInt(hex.slice(1), 16)
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * p + 255 * (1 - p))
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`
}

const svgData = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#072624"/><rect x="6" y="5.5" width="12" height="3.2" rx="1.6" fill="#fff"/><rect x="6" y="10.4" width="7.5" height="3.2" rx="1.6" fill="#fff"/><rect x="6" y="15.3" width="7.5" height="1.8" rx=".9" fill="#2dd4bf" opacity=".75"/><rect x="6" y="18.2" width="12" height="1.2" rx=".6" fill="#2dd4bf" opacity=".35"/></svg>`

export type OgPost = { title: string; slug: string; topic: string | null; tint: string | null; readingTime: number | null }

/** 1200×630 share image: deep teal panel with the title, and the post's generated cover beside it. */
export async function renderOg(post: OgPost) {
  // Hot reload in dev can re-run this module while resvg stays initialised; that's fine.
  ready ??= initWasm(bytes(wasm)).catch((err: unknown) => {
    if (!String(err).includes('Already initialized')) throw err
  })
  await ready

  const tint = TINTS[post.tint ?? 'teal'] ?? TINTS.teal!
  const cover = renderToStaticMarkup(
    <CoverArt title={post.title} slug={post.slug} topic={post.topic} palette={{ ink: '#171717', tint, paper: '#ffffff' }} />,
  ).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="1000"')
  const size = post.title.length > 60 ? 50 : post.title.length > 36 ? 60 : 70

  const svg = await satori(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: DEEP, padding: 56, gap: 48, fontFamily: 'Instrument Sans' }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: 560, height: 518, justifyContent: 'space-between', paddingTop: 8, paddingBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src={svgData(LOGO)} width={52} height={52} />
          <div style={{ display: 'flex', fontSize: 30, fontWeight: 600, color: '#fff', letterSpacing: -0.8 }}>
            ted<span style={{ color: '#2dd4bf' }}>.</span>blogs
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: size, fontWeight: 600, lineHeight: 1.02, letterSpacing: size * -0.04, color: '#fff' }}>{post.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 500, color: '#a3c9c4' }}>
          {post.topic && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '2px solid rgba(255,255,255,0.18)', borderRadius: 999, padding: '6px 18px', color: '#fff' }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, background: tint }} />
              {post.topic}
            </div>
          )}
          {post.readingTime ? <div style={{ display: 'flex' }}>{post.readingTime} min read</div> : null}
        </div>
      </div>
      <div style={{ display: 'flex', flexShrink: 0, width: 480, height: 518, borderRadius: 32, overflow: 'hidden', background: mix(tint, 0.14) }}>
        <img src={svgData(cover)} width={829} height={518} style={{ flexShrink: 0, marginLeft: -175 }} />
      </div>
    </div>,
    { width: 1200, height: 630, fonts },
  )
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
}

