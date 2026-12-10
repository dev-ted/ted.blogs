import { useId } from 'react'
import type { ReactNode } from 'react'

import { motifFor, rng } from '@/lib/cover'
import type { Motif } from '@/lib/cover'

// Drawing area: objects stand on the waterline; the reflection fills the space below it.
const W = 1600
const LINE = 640
export type Palette = { ink: string; tint: string; paper: string }
/** In the page, colours follow the theme and the parent's data-tint. */
const CSS_PALETTE: Palette = { ink: 'var(--foreground)', tint: 'var(--tint)', paper: 'var(--card)' }

type Rand = () => number
const between = (r: Rand, a: number, b: number) => a + r() * (b - a)

/** Uneven blocks standing side by side, like a layout seen edge-on. */
function layout(r: Rand, c: Palette) {
  const n = 4 + Math.floor(r() * 3)
  const gap = 28
  const total = 1100
  const widths = Array.from({ length: n }, () => between(r, 0.6, 1.4))
  const sum = widths.reduce((a, b) => a + b, 0)
  const hero = Math.floor(r() * n)
  let x = (W - total) / 2
  return widths.map((w, i) => {
    const width = (w / sum) * (total - gap * (n - 1))
    const h = between(r, 140, 400)
    const el = (
      <rect key={i} x={x} y={LINE - h} width={width} height={h} rx={28} fill={i === hero ? c.tint : i % 2 ? c.paper : c.ink} stroke={c.ink} strokeOpacity={i % 2 && i !== hero ? 0.25 : 0} strokeWidth={4} />
    )
    x += width + gap
    return el
  })
}

/** An easing curve with its handles, and dots spaced by the ease. */
function motion(r: Rand, c: Palette) {
  const x0 = 260
  const x1 = 1340
  const y0 = LINE - 30
  const y1 = 200
  const c1 = [x0 + between(r, 250, 550), y0 - between(r, 0, 80)] as const
  const c2 = [x1 - between(r, 300, 600), y1 + between(r, 0, 60)] as const
  const at = (t: number, a: number, b: number, c: number, d: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
  const dots = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    return <circle key={i} cx={at(t, x0, c1[0], c2[0], x1)} cy={at(t, y0, c1[1], c2[1], y1)} r={i === 8 ? 26 : 13} fill={i === 8 ? c.tint : c.ink} />
  })
  return [
    <path key="h" d={`M${x0} ${y0}L${c1[0]} ${c1[1]}M${x1} ${y1}L${c2[0]} ${c2[1]}`} stroke={c.tint} strokeWidth={5} />,
    <circle key="c1" cx={c1[0]} cy={c1[1]} r={16} fill={c.paper} stroke={c.tint} strokeWidth={5} />,
    <circle key="c2" cx={c2[0]} cy={c2[1]} r={16} fill={c.paper} stroke={c.tint} strokeWidth={5} />,
    <path key="p" d={`M${x0} ${y0}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${x1} ${y1}`} stroke={c.ink} strokeWidth={8} fill="none" strokeLinecap="round" />,
    ...dots,
  ]
}

/** A loading waterfall: staggered bars, the last one in the topic colour. */
function performance(r: Rand, c: Palette) {
  const rows = 5 + Math.floor(r() * 2)
  const h = 44
  const gap = 22
  let start = 260
  const els: ReactNode[] = []
  for (let i = 0; i < rows; i++) {
    const y = LINE - (rows - i) * (h + gap)
    const w = between(r, 220, 520)
    els.push(<rect key={i} x={start} y={y} width={w} height={h} rx={h / 2} fill={i === rows - 1 ? c.tint : c.ink} opacity={i === rows - 1 ? 1 : 0.35 + (i / rows) * 0.6} />)
    start = Math.min(start + between(r, 90, 200), 1340 - w)
  }
  const mark = between(r, 900, 1250)
  els.push(<path key="m" d={`M${mark} ${LINE - rows * (h + gap) - 40}V${LINE}`} stroke={c.tint} strokeWidth={5} strokeDasharray="14 12" />)
  return els
}

/** Stacked pages with text lines, the front one headed in the topic colour. */
function web(r: Rand, c: Palette) {
  const w = 620
  const h = 400
  const cx = W / 2 + between(r, -120, 120)
  return [2, 1, 0].map((layer) => {
    const x = cx - w / 2 + layer * 70
    const y = LINE - h - layer * 60
    const front = layer === 0
    const lines = front ? [0.8, 0.95, 0.6, 0.85] : []
    return (
      <g key={layer} opacity={front ? 1 : 0.55 - layer * 0.12}>
        <rect x={x} y={y} width={w} height={h} rx={32} fill={front ? c.paper : c.ink} stroke={c.ink} strokeOpacity={0.2} strokeWidth={4} />
        {front && <rect x={x + 48} y={y + 52} width={between(r, 220, 360)} height={40} rx={20} fill={c.tint} />}
        {lines.map((f, i) => (
          <rect key={i} x={x + 48} y={y + 130 + i * 56} width={(w - 96) * f} height={22} rx={11} fill={c.ink} opacity={0.75} />
        ))}
      </g>
    )
  })
}

/** A grid of content blocks, one picked out. */
function content(r: Rand, c: Palette) {
  const cols = 3
  const rows = 2
  const size = 170
  const gap = 30
  const x0 = (W - (cols * size + (cols - 1) * gap)) / 2
  const pick = Math.floor(r() * cols * rows)
  const els: ReactNode[] = []
  for (let i = 0; i < cols * rows; i++) {
    const x = x0 + (i % cols) * (size + gap)
    const y = LINE - (rows - Math.floor(i / cols)) * (size + gap) + gap
    const shape = Math.floor(r() * 3)
    els.push(<rect key={`b${i}`} x={x} y={y} width={size} height={size} rx={shape === 0 ? size / 2 : 36} fill={i === pick ? c.tint : i % 2 ? c.ink : c.paper} stroke={c.ink} strokeOpacity={0.2} strokeWidth={4} />)
  }
  return els
}

/** Plain shapes in a seeded arrangement, for topics without their own picture. */
function shapes(r: Rand, c: Palette) {
  const s = between(r, 220, 320)
  const x = between(r, 300, 520)
  return [
    <circle key="c" cx={x + s / 2} cy={LINE - s / 2} r={s / 2} fill={c.tint} />,
    <rect key="r" x={x + s + 50} y={LINE - s * 1.4} width={s * 1.1} height={s * 1.4} rx={40} fill={c.ink} />,
    <rect key="p" x={x + s * 2.3 + 100} y={LINE - s * 0.7} width={s * 1.6} height={s * 0.7} rx={s * 0.35} fill={c.paper} stroke={c.ink} strokeOpacity={0.25} strokeWidth={4} />,
  ]
}

const MOTIFS: Record<Motif, (r: Rand, c: Palette) => ReactNode[]> = { layout, motion, performance, web, content, shapes }

type Props = { title: string; slug: string; topic?: string | null; className?: string; palette?: Palette }

/**
 * Generated cover for posts without an uploaded image: a picture chosen from the title and topic,
 * varied by the slug, standing on a waterline with its reflection below (the blog's hero idea).
 * Inline SVG, so it costs no request and never shifts layout. Colours follow the parent's
 * data-tint and the current theme.
 */
export function CoverArt({ title, slug, topic, className, palette: c = CSS_PALETTE }: Props) {
  const id = useId().replace(/[^\w-]/g, '')
  const r = rng(slug)
  const motif = motifFor(title, topic, slug)
  const sun = { cx: between(r, 280, 1320), cy: between(r, 160, 360), r: between(r, 120, 220) }
  const objects = MOTIFS[motif](r, c)

  return (
    <svg viewBox={`0 0 ${W} 1000`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" data-motif={motif}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1={LINE} x2="0" y2="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y={LINE} width={W} height={1000 - LINE}>
          <rect x="0" y={LINE} width={W} height={1000 - LINE} fill={`url(#${id}f)`} />
        </mask>
        <g id={`${id}o`}>
          <circle {...sun} fill={c.tint} opacity={0.18} />
          {objects}
        </g>
      </defs>
      <use href={`#${id}o`} />
      <g mask={`url(#${id}m)`}>
        <use href={`#${id}o`} transform={`translate(0 ${LINE * 2}) scale(1 -1)`} />
      </g>
      <path d={`M0 ${LINE + 2}H${W}`} stroke={c.tint} strokeWidth={4} opacity={0.7} />
    </svg>
  )
}
