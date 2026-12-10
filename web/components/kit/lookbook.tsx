'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react'

/**
 * Lookbook · StackD Kit · editorial
 * A small printed lookbook you turn with your finger. Grab a page anywhere and it curls from the corner: the fold
 * follows your finger, the back of the page comes over with its own shading, a crease catches the light and the page
 * below darkens under it. The paper stays bound at the spine, so it never stretches. Let go past the middle (or
 * flick) and it turns over; before that it falls back. Hover a corner and it lifts a little. Closed, the cover sits
 * in the middle; open, the book slides over to show both pages.
 *
 *   <Lookbook looks={looks} onChange={(i) => setLook(i)} />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type LookbookLook = {
  name: string
  /** The colour's name and its hex (the drawn garment takes it if there is no picture). */
  color: string
  hex: string
  price?: string
  /** A line about it, and a reference number, for the caption. */
  note?: string
  ref?: string
  /** The look's picture (it covers the right-hand page) and a close-up for the left-hand page (else the picture, closer). */
  image?: string
  detail?: string
  /** Drawn instead when there is no picture (or it doesn't load). */
  kind?: 'tee' | 'knit' | 'trousers' | 'coat' | 'tote'
}

const DEFAULT_LOOKS: LookbookLook[] = [
  { name: 'Camel blazer', color: 'Camel', hex: '#C8A97E', price: '89,95 EUR', ref: '2761/044', note: 'Blazer in a wool blend', image: '/product/camel-1.jpg', detail: '/product/camel-3.jpg', kind: 'coat' },
  { name: 'Ivory suit', color: 'Ivory', hex: '#ECE5D8', price: '119,00 EUR', ref: '1564/210', note: 'Double-breasted suit in crepe', image: '/product/cream-1.jpg', detail: '/product/cream-3.jpg', kind: 'coat' },
  { name: 'Ink suit', color: 'Ink', hex: '#1F2024', price: '129,00 EUR', ref: '0706/318', note: 'Oversize suit in cool wool', image: '/product/ink-1.jpg', detail: '/product/ink-3.jpg', kind: 'coat' },
  { name: 'Sun tracksuit', color: 'Yellow', hex: '#E7B21E', price: '59,95 EUR', ref: '3920/101', note: 'Cropped hoodie and joggers', image: '/density/01.jpg', kind: 'knit' },
  { name: 'Shirt dress', color: 'Slate', hex: '#6E747C', price: '69,95 EUR', ref: '7484/052', note: 'Shirt dress in cotton poplin', image: '/density/04.jpg', kind: 'tee' },
]

type Props = {
  looks?: LookbookLook[]
  /** The cover's picture. */
  cover?: string
  /** Called with the look on show: -1 on the cover, looks.length at the end. */
  onChange?: (look: number) => void
  /** Turns its pages on its own, then riffles back to the cover, on a loop. Stops when touched. */
  autoplay?: boolean
  /** The card's size. Everything scales to fit; 360 × 640 makes a 9:16 video frame. Leave both out to fill the parent. */
  width?: number
  height?: number
  theme?: 'light' | 'dark'
  /** Words, for another language. */
  labels?: { title?: string; season?: string; coverline?: string; looks?: string; look?: string; cover?: string; end?: string; prev?: string; next?: string }
  className?: string
}

// The design box (its height grows with the card), and one page
const BW = 440
const BH = 560
const W = 205
const H = 270
const PAPER = '#FAF9F7'
const SERIF = '"Didot", "Bodoni 72", "Bodoni MT", "Bodoni Moda", Georgia, serif'
const PRINT = '#1A1917'
// room around the turning page for its shadow box (the page can reach over the other page, and above and below)
const PADX = 60
const PADY = 140
const COVER = '#1D1C1A'
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const pad = (n: number) => String(n).padStart(2, '0')

// ── The geometry of a turning page ─────────────────────────────────────────────────────────────────────────────
// In the turning page's own frame: the spine at x = 0, the outer edge at x = W. The corner C is pulled to P; the
// fold is the line halfway between them, and what lies past it is mirrored over it (the back of the page).
type V = { x: number; y: number }
const RECT: V[] = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }]
function clip(poly: V[], f: (p: V) => number) {
  const out: V[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const fa = f(a)
    const fb = f(b)
    if (fa >= 0) out.push(a)
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  return out
}
const polygon = (ps: V[]) => (ps.length < 3 ? 'polygon(0 0, 0 0, 0 0)' : `polygon(${ps.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(', ')})`)
function geom(P: V, cy: number) {
  const dx = W - P.x
  const dy = cy - P.y
  const len = Math.hypot(dx, dy)
  if (len < 0.5) return null
  const n = { x: dx / len, y: dy / len }
  const M = { x: (W + P.x) / 2, y: (cy + P.y) / 2 }
  const side = (p: V) => (p.x - M.x) * n.x + (p.y - M.y) * n.y
  const md = M.x * n.x + M.y * n.y
  return {
    n, M, len,
    stay: clip(RECT, (p) => -side(p)),
    flap: clip(RECT, side),
    // mirror over the fold
    matrix: `matrix(${1 - 2 * n.x * n.x}, ${-2 * n.x * n.y}, ${-2 * n.x * n.y}, ${1 - 2 * n.y * n.y}, ${2 * md * n.x}, ${2 * md * n.y})`,
  }
}
// A gradient across a page, measured in px from the fold along direction n
function grad(n: V, M: V, stops: [number, string][]) {
  const th = Math.atan2(n.x, -n.y)
  const L = Math.abs(W * Math.sin(th)) + Math.abs(H * Math.cos(th))
  const s0 = (M.x - W / 2) * n.x + (M.y - H / 2) * n.y + L / 2
  let last = -1e9
  return `linear-gradient(${(th * 180) / Math.PI}deg, ${stops.map(([d, c]) => { last = Math.max(last + 0.5, s0 + d); return `${c} ${last.toFixed(1)}px` }).join(', ')})`
}
// The paper is bound: the corner can't go further from the spine than the page is wide
function bound(P: V, cy: number): V {
  const A = { x: 0, y: cy }
  const B = { x: 0, y: H - cy }
  const R = Math.hypot(W, H)
  let p = P
  for (let k = 0; k < 2; k++) {
    let d = Math.hypot(p.x - A.x, p.y - A.y)
    if (d > W) p = { x: A.x + ((p.x - A.x) * W) / d, y: A.y + ((p.y - A.y) * W) / d }
    d = Math.hypot(p.x - B.x, p.y - B.y)
    if (d > R) p = { x: B.x + ((p.x - B.x) * R) / d, y: B.y + ((p.y - B.y) * R) / d }
  }
  return p
}
// eases in like a page being lifted, and falls the last part without creeping to a stop
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

// ── Drawn garments ─────────────────────────────────────────────────────────────────────────────────────────────
const SHAPES: Record<NonNullable<LookbookLook['kind']>, { d: string; seams: string }> = {
  tee: { d: 'M30 18 L42 14 Q50 22 58 14 L70 18 L86 32 L77 42 L70 37 L70 86 L30 86 L30 37 L23 42 L14 32 Z', seams: 'M31 82 L69 82 M18 36 L25 39 M82 36 L75 39' },
  knit: { d: 'M32 16 L43 13 Q50 19 57 13 L68 16 L80 26 L88 70 L79 72 L70 38 L70 86 L30 86 L30 38 L21 72 L12 70 L20 26 Z', seams: 'M30 80 L70 80 M33 83 L33 86 M38 83 L38 86 M43 83 L43 86 M48 83 L48 86 M53 83 L53 86 M58 83 L58 86 M63 83 L63 86 M67 83 L67 86 M13 66 L21 68 M87 66 L79 68' },
  trousers: { d: 'M32 12 L68 12 L73 88 L56 88 L50 36 L44 88 L27 88 Z', seams: 'M32 18 L68 18 M41 18 L42 32 M59 18 L58 32 M50 18 L50 30' },
  coat: { d: 'M30 14 L44 12 L50 28 L56 12 L70 14 L84 28 L87 82 L77 82 L72 40 L72 90 L28 90 L28 40 L23 82 L13 82 L16 28 Z', seams: 'M50 28 L50 90 M33 56 L45 56 L45 68 L33 68 Z M55 56 L67 56 L67 68 L55 68 Z M58 32 L66 32 L66 40 L58 40 Z' },
  tote: { d: 'M24 38 L76 38 L80 90 L20 90 Z', seams: 'M24 44 L76 44 M38 38 Q37 12 50 12 Q63 12 62 38' },
}
function Garment({ kind, hex }: { kind: NonNullable<LookbookLook['kind']>; hex: string }) {
  const s = SHAPES[kind]
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible">
      <ellipse cx="50" cy="94" rx="30" ry="2.2" fill="rgba(0,0,0,.10)" />
      {kind === 'tote' ? <path d="M38 38 Q37 12 50 12 Q63 12 62 38" fill="none" stroke={hex} strokeWidth="3" strokeLinecap="round" /> : null}
      <path d={s.d} fill={hex} stroke="rgba(0,0,0,.22)" strokeWidth=".5" strokeLinejoin="round" />
      <path d={s.d} fill="url(#lb-sheen)" />
      <path d={s.seams} fill="none" stroke="rgba(0,0,0,.20)" strokeWidth=".45" strokeDasharray={kind === 'knit' ? undefined : '1.4 1'} />
      <defs>
        <linearGradient id="lb-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".08" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// ── Pages ──────────────────────────────────────────────────────────────────────────────────────────────────────
type PageSpec = { type: 'cover' | 'end' | 'text' | 'picture'; i: number } | null
type Words = Required<NonNullable<Props['labels']>>

/** A picture that fills its box; if there is none (or it doesn't load), the drawn garment on its colour */
function Photo({ src, look, zoom = 1, at = '50% 50%' }: { src?: string; look: LookbookLook; zoom?: number; at?: string }) {
  const [bad, setBad] = useState(false)
  if (!src || bad) {
    return (
      <div className="absolute inset-0" style={{ background: `color-mix(in srgb, ${look.hex} 18%, #ECE9E3)` }}>
        <div className="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2" style={{ transform: `translate(-50%, -50%) scale(${zoom})`, transformOrigin: at }}><Garment kind={look.kind ?? 'tee'} hex={look.hex} /></div>
      </div>
    )
  }
  return <img src={src} alt={look.name} draggable={false} onError={() => setBad(true)} className="absolute inset-0 h-full w-full object-cover" style={{ transform: zoom !== 1 ? `scale(${zoom})` : undefined, transformOrigin: at }} />
}

const cap = 'text-[6.5px] uppercase leading-[1.5] tracking-[0.12em]'

function Page({ spec, looks, cover, L }: { spec: PageSpec; looks: LookbookLook[]; cover?: string; L: Words }) {
  if (!spec) return null
  const right = spec.type === 'cover' || spec.type === 'picture'
  // the gutter: paper curving down into the binding, a soft light where it rises again
  const gutter = `linear-gradient(${right ? 90 : 270}deg, rgba(0,0,0,.24), rgba(0,0,0,.08) 3.5%, rgba(255,255,255,.07) 7%, rgba(0,0,0,0) 15%, rgba(0,0,0,0) 85%, rgba(0,0,0,.035))`
  let body: ReactNode
  if (spec.type === 'cover') {
    const first = looks[0]
    body = (
      <div className="absolute inset-0 bg-[#1D1C1A]">
        {first ? <Photo src={cover ?? first.image} look={first} /> : null}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(0,0,0,.34), rgba(0,0,0,0) 34%, rgba(0,0,0,0) 70%, rgba(0,0,0,.30))' }} />
        <div className="absolute inset-x-0 top-[14px] text-center text-white">
          <span className="block text-[30px] uppercase leading-none tracking-[-0.02em]" style={{ fontFamily: SERIF }}>{L.title}</span>
          <span className={`mt-[6px] block ${cap}`}>{L.season} — Nº {pad(looks.length)}</span>
        </div>
        <div className={`absolute bottom-[14px] left-[14px] text-white ${cap}`}>
          <span className="block text-[9px] normal-case tracking-[0] leading-tight" style={{ fontFamily: SERIF }}>{L.coverline}</span>
          <span className="block opacity-80">{pad(looks.length)} {L.looks}</span>
        </div>
      </div>
    )
  } else if (spec.type === 'end') {
    body = (
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: PAPER, color: PRINT }}>
        <span className="text-[22px] leading-none" style={{ fontFamily: SERIF }}>Fin.</span>
        <span className={`mt-2 ${cap} opacity-60`}>{L.title} {L.season}</span>
      </div>
    )
  } else {
    const l = looks[spec.i]
    body =
      spec.type === 'picture' ? (
        // the look, full bleed
        <div className="absolute inset-0 bg-[#E9E6E0]">
          <Photo src={l.image} look={l} />
          <div className="absolute inset-x-0 bottom-0 h-[30%]" style={{ background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.22))' }} />
          <span className={`absolute bottom-[12px] left-[14px] text-white ${cap}`}>{L.look} {pad(spec.i + 1)}</span>
          <span className={`absolute bottom-[12px] right-[12px] text-white ${cap}`}>{pad(spec.i * 2 + 2)}</span>
        </div>
      ) : (
        // the magazine page: a huge serif name, a close-up, a small caption with the reference and price
        <div className="absolute inset-0" style={{ background: PAPER, color: PRINT }}>
          <div className={`absolute inset-x-[14px] top-[12px] flex justify-between ${cap}`}>
            <span>{L.season}</span>
            <span>{L.look} {pad(spec.i + 1)}</span>
          </div>
          <span className="absolute inset-x-[12px] top-[26px] block text-[37px] uppercase leading-[0.84] tracking-[-0.015em]" style={{ fontFamily: SERIF }}>{l.name}</span>
          <div className="absolute overflow-hidden bg-[#E9E6E0]" style={{ left: 84, right: 14, top: 106, bottom: 44 }}>
            <Photo src={l.detail ?? l.image} look={l} zoom={l.detail ? 1 : 1.9} at="50% 42%" />
          </div>
          <div className={`absolute left-[14px] ${cap}`} style={{ top: 106, width: 62 }}>
            <span className="block">{l.note ?? l.name}</span>
            <span className="mt-[6px] flex items-center gap-[4px]"><span className="inline-block h-[5px] w-[5px]" style={{ background: l.hex, boxShadow: 'inset 0 0 0 .4px rgba(0,0,0,.25)' }} />{l.color}</span>
          </div>
          <div className={`absolute inset-x-[14px] bottom-[14px] flex items-end justify-between ${cap}`}>
            <span>{l.ref ? `Ref. ${l.ref}` : ''}</span>
            <span className="text-[7.5px] tracking-[0.08em]">{l.price}</span>
          </div>
          <span className={`absolute bottom-[3px] left-1/2 -translate-x-1/2 ${cap} opacity-40`}>{pad(spec.i * 2 + 1)}</span>
        </div>
      )
  }
  return (
    <div className="absolute inset-0 overflow-hidden">
      {body}
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: `${GRAIN}, ${gutter}` }} />
    </div>
  )
}

type Turn = { dir: 1 | -1; cy: number }
type Fly = { P0: V; P1: V; t0: number; dur: number; lift: number; commit: boolean }

export function Lookbook({ looks = DEFAULT_LOOKS, cover: coverProp, onChange, autoplay = false, width: w0, height: h0, theme = 'light', labels, className = '' }: Props) {
  const L = { title: 'Lookbook', season: 'SS27', coverline: 'The new tailoring', looks: 'looks', look: 'Look', cover: 'Cover', end: 'Fin', prev: 'Prev', next: 'Next', ...labels }
  const N = looks.length
  const cover = coverProp ?? (looks === DEFAULT_LOOKS ? '/product/cream-2.jpg' : undefined)
  const LAST = N + 1 // spreads: 0 the cover, 1..N one look each, N + 1 the back cover
  const dark = theme === 'dark'
  const bg = dark ? '#0B0A09' : '#FFFFFF'
  const ink = dark ? '#F2F0EC' : '#111111'

  // Size: fill the parent unless given one
  const fill = w0 === undefined && h0 === undefined
  const root = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: BW, h: BH })
  useEffect(() => {
    const el = root.current
    if (!fill || !el) return
    const ro = new ResizeObserver(() => { if (el.offsetWidth && el.offsetHeight) setBox({ w: el.offsetWidth, h: el.offsetHeight }) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [fill])
  const width = fill ? box.w : w0 ?? BW
  const height = fill ? box.h : h0 ?? BH
  // it needs at least 440 px of height for the book, its header and its footer (more is shared out around the book)
  const scale = Math.min(width / BW, height / 440)
  const bh = height / scale
  const bookTop = Math.round((bh - H) / 2 - 6)

  // Which spread is open, and the page being turned (state for what's drawn, refs for the animation loop)
  const [spread, setSpread] = useState(0)
  const [turn, setTurn] = useState<Turn | null>(null)
  const sRef = useRef(0)
  const tRef = useRef<Turn | null>(null)
  const anim = useRef<{ mode: 'idle' | 'drag' | 'peek' | 'rest' | 'fly'; P: V; v: V; target: V; fly: Fly | null }>({ mode: 'idle', P: { x: W, y: H }, v: { x: 0, y: 0 }, target: { x: W, y: H }, fly: null })
  const book = useRef<HTMLDivElement>(null)
  const stayEl = useRef<HTMLDivElement>(null)
  const stayShade = useRef<HTMLDivElement>(null)
  const flapEl = useRef<HTMLDivElement>(null)
  const flapShade = useRef<HTMLDivElement>(null)
  const underShade = useRef<HTMLDivElement>(null)
  const flapWrap = useRef<HTMLDivElement>(null)
  const auto = useRef(autoplay)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const shiftOf = (s: number) => (s <= 0 ? -W / 2 : s >= LAST ? W / 2 : 0)
  const leftOf = (s: number): PageSpec => (s <= 0 ? null : s >= LAST ? { type: 'end', i: 0 } : { type: 'text', i: s - 1 })
  const rightOf = (s: number): PageSpec => (s <= 0 ? { type: 'cover', i: 0 } : s >= LAST ? null : { type: 'picture', i: s - 1 })

  const startTurn = useCallback((dir: 1 | -1, cy: number) => {
    const t = { dir, cy }
    tRef.current = t
    setTurn(t)
    const a = anim.current
    a.P = { x: W, y: cy }
    a.v = { x: 0, y: 0 }
  }, [])
  const endTurn = useCallback((commit: boolean) => {
    const t = tRef.current
    if (t && commit) {
      sRef.current += t.dir
      setSpread(sRef.current)
      onChangeRef.current?.(sRef.current - 1)
    }
    tRef.current = null
    setTurn(null)
    anim.current.mode = 'idle'
    anim.current.fly = null
  }, [])
  const canTurn = (dir: 1 | -1) => (dir > 0 ? sRef.current < LAST : sRef.current > 0)

  // Turn a whole page on its own (a tap, a key, a button, autoplay): the corner travels over in an arc
  const flip = useCallback((dir: 1 | -1, dur = 900) => {
    const a = anim.current
    if (a.mode === 'fly' || a.mode === 'drag') return
    if (tRef.current && tRef.current.dir !== dir) return
    if (!(dir > 0 ? sRef.current < LAST : sRef.current > 0)) return
    if (!tRef.current) startTurn(dir, H)
    if (reduced()) return endTurn(true)
    const cy = tRef.current!.cy
    a.mode = 'fly'
    a.fly = { P0: { ...a.P }, P1: { x: -W, y: cy }, t0: performance.now(), dur, lift: (cy > 0 ? -1 : 1) * H * 0.2, commit: true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startTurn, endTurn, LAST])
  const peek = useCallback((dir: 1 | -1, cy: number) => {
    if (reduced()) return
    const a = anim.current
    if (a.mode === 'fly' || a.mode === 'drag') return
    if (!(dir > 0 ? sRef.current < LAST : sRef.current > 0)) return
    if (!tRef.current) startTurn(dir, cy)
    else if (tRef.current.dir !== dir) return
    a.mode = 'peek'
    a.target = { x: W - 30, y: tRef.current!.cy + (tRef.current!.cy > 0 ? -20 : 20) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startTurn, LAST])
  const unpeek = () => {
    const a = anim.current
    if (a.mode === 'peek') { a.mode = 'rest'; a.target = { x: W, y: tRef.current?.cy ?? H } }
  }

  // The loop: move the corner, then redraw the fold, the shading and where the book sits
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = tRef.current
      const a = anim.current
      if (t) {
        const C = { x: W, y: t.cy }
        if (a.mode === 'drag') {
          const k = Math.min(1, dt * 28)
          a.P = { x: a.P.x + (a.target.x - a.P.x) * k, y: a.P.y + (a.target.y - a.P.y) * k }
        } else if (a.mode === 'peek' || a.mode === 'rest') {
          for (let i = 0; i < 3; i++) {
            const h = dt / 3
            a.v.x += (260 * (a.target.x - a.P.x) - 20 * a.v.x) * h
            a.v.y += (260 * (a.target.y - a.P.y) - 20 * a.v.y) * h
            a.P = { x: a.P.x + a.v.x * h, y: a.P.y + a.v.y * h }
          }
          if (a.mode === 'rest' && Math.hypot(a.P.x - C.x, a.P.y - C.y) < 0.4 && Math.hypot(a.v.x, a.v.y) < 4) { endTurn(false); raf = requestAnimationFrame(tick); return }
        } else if (a.mode === 'fly' && a.fly) {
          const f = a.fly
          const u = Math.min(1, (now - f.t0) / f.dur)
          const e = ease(u)
          a.P = { x: f.P0.x + (f.P1.x - f.P0.x) * e, y: f.P0.y + (f.P1.y - f.P0.y) * e + f.lift * Math.sin(Math.PI * e) }
          if (u >= 1) { endTurn(f.commit); raf = requestAnimationFrame(tick); return }
        }
        a.P = bound(a.P, t.cy)
        const P = a.P
        const g = geom(P, t.cy)
        const prog = Math.max(0, Math.min(1, (W - P.x) / (2 * W)))
        const s = sRef.current
        if (book.current) book.current.style.transform = `translateX(${shiftOf(s) + (shiftOf(s + t.dir) - shiftOf(s)) * prog}px)`
        if (stayEl.current && flapEl.current && stayShade.current && flapShade.current && underShade.current) {
          if (!g) {
            stayEl.current.style.clipPath = 'none'
            flapEl.current.style.clipPath = polygon([])
            underShade.current.style.background = 'none'
          } else {
            const back = { x: -g.n.x, y: -g.n.y }
            const lift = Math.min(1, g.len / (W * 0.5))
            // as the page lies down on the other side, its shading and shadows fade to nothing: it lands, nothing pops
            const land = Math.min(1, Math.hypot(P.x + W, P.y - t.cy) / (W * 0.7))
            const k = lift * land
            stayEl.current.style.clipPath = polygon(g.stay)
            stayShade.current.style.background = grad(back, g.M, [[0, `rgba(0,0,0,${(0.08 + 0.1 * lift) * land})`], [6 + 16 * lift, 'rgba(0,0,0,0)']])
            flapEl.current.style.clipPath = polygon(g.flap)
            flapEl.current.style.transform = g.matrix
            // the back of the page: a crease at the fold, light where it bends, a little shade toward the edge
            flapShade.current.style.background = grad(g.n, g.M, [[0, `rgba(0,0,0,${0.16 * land})`], [3, `rgba(0,0,0,${0.04 * land})`], [9, `rgba(255,255,255,${0.3 * land})`], [g.len * 0.22, 'rgba(255,255,255,0)'], [g.len * 0.5, `rgba(0,0,0,${0.08 * land})`]])
            underShade.current.style.clipPath = polygon(g.flap)
            underShade.current.style.background = grad(g.n, g.M, [[0, `rgba(0,0,0,${0.34 * k})`], [10, `rgba(0,0,0,${0.16 * k})`], [30 + 50 * lift, 'rgba(0,0,0,0)']])
            if (flapWrap.current) flapWrap.current.style.filter = `drop-shadow(0 ${1 + 3 * k}px ${2 + 7 * k}px rgba(0,0,0,${(dark ? 0.5 : 0.24) * k}))`
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [LAST, dark])

  // Autoplay: lift a corner, turn, look; at the end riffle back to the cover
  useEffect(() => {
    auto.current = autoplay
    if (!autoplay) return
    let tm: ReturnType<typeof setTimeout>
    let dir: 1 | -1 = 1
    const next = () => {
      if (!auto.current) return
      const s = sRef.current
      if (dir > 0 && s >= LAST) { dir = -1; tm = setTimeout(next, 1500); return }
      if (dir < 0 && s <= 0) { dir = 1; tm = setTimeout(next, 1300); return }
      if (dir > 0) {
        peek(1, H)
        tm = setTimeout(() => { if (!auto.current) return; flip(1); tm = setTimeout(next, 1800) }, 600)
      } else {
        flip(-1, 520)
        tm = setTimeout(next, 600)
      }
    }
    tm = setTimeout(next, 700)
    return () => clearTimeout(tm)
  }, [autoplay, LAST, flip, peek])
  const stopAuto = () => { auto.current = false }

  // Pointer: grab a page anywhere and the nearest corner (top or bottom) follows your finger
  const local = (e: { clientX: number; clientY: number }) => {
    const r = book.current!.getBoundingClientRect()
    const k = r.width / (2 * W)
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }
  const grab = useRef<{ g: V; P0: V; moved: boolean; vx: number; lx: number; lt: number } | null>(null)
  const sideLocal = (p: V, dir: 1 | -1) => ({ x: dir > 0 ? p.x - W : W - p.x, y: p.y })
  const onDown = (e: RPointerEvent) => {
    stopAuto()
    const p = local(e)
    const dir: 1 | -1 = p.x >= W ? 1 : -1
    if (!canTurn(dir) || anim.current.mode === 'fly') return
    if (tRef.current && tRef.current.dir !== dir) return
    const q = sideLocal(p, dir)
    if (!tRef.current) startTurn(dir, q.y > H / 2 ? H : 0)
    const a = anim.current
    a.mode = 'drag'
    a.target = { ...a.P }
    grab.current = { g: q, P0: { ...a.P }, moved: false, vx: 0, lx: q.x, lt: performance.now() }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: RPointerEvent) => {
    const p = local(e)
    const gr = grab.current
    const t = tRef.current
    if (gr && t) {
      const q = sideLocal(p, t.dir)
      if (Math.hypot(q.x - gr.g.x, q.y - gr.g.y) > 4) gr.moved = true
      const now = performance.now()
      gr.vx = gr.vx * 0.6 + ((q.x - gr.lx) / Math.max(1, now - gr.lt)) * 0.4
      gr.lx = q.x
      gr.lt = now
      anim.current.target = { x: gr.P0.x + q.x - gr.g.x, y: gr.P0.y + q.y - gr.g.y }
      return
    }
    if (e.pointerType !== 'mouse') return
    // hover near an outer corner: it lifts a little, to say it can be turned
    const dir: 1 | -1 = p.x >= W ? 1 : -1
    const q = sideLocal(p, dir)
    const near = q.x > W - 64 && q.x <= W + 4 && (q.y > H - 64 || q.y < 64) && q.y > -4 && q.y < H + 4
    if (near && canTurn(dir)) peek(dir, q.y > H / 2 ? H : 0)
    else unpeek()
  }
  const onUp = () => {
    const gr = grab.current
    if (!gr || !tRef.current) return
    grab.current = null
    const a = anim.current
    const t = tRef.current
    if (!gr.moved) { a.mode = 'idle'; return flip(t.dir) }
    const done = a.P.x < W * 0.1 || gr.vx < -0.45
    const P1 = done ? { x: -W, y: t.cy } : { x: W, y: t.cy }
    const dist = Math.hypot(P1.x - a.P.x, P1.y - a.P.y)
    if (reduced()) return endTurn(done)
    a.mode = 'fly'
    a.fly = { P0: { ...a.P }, P1, t0: performance.now(), dur: 220 + 520 * Math.min(1, dist / (2 * W)), lift: (t.cy > 0 ? -1 : 1) * H * 0.12 * Math.min(1, dist / (2 * W)), commit: done }
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); stopAuto(); unpeek(); flip(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stopAuto(); unpeek(); flip(-1) }
  }

  const base: [PageSpec, PageSpec] = turn ? (turn.dir > 0 ? [leftOf(spread), rightOf(spread + 1)] : [leftOf(spread - 1), rightOf(spread)]) : [leftOf(spread), rightOf(spread)]
  const front = turn ? (turn.dir > 0 ? rightOf(spread) : leftOf(spread)) : null
  const back = turn ? (turn.dir > 0 ? leftOf(spread + 1) : rightOf(spread - 1)) : null
  // page edges: the thickness of what's left to turn, on each side
  const edges = (count: number, dir: 1 | -1) => {
    const out = []
    for (let i = 1; i <= Math.min(3, count); i++) out.push(`${dir * i * 0.8}px ${i * 0.5}px 0 ${i % 2 ? '#E9E6E0' : '#D6D1C8'}`)
    out.push(`0 14px 26px -16px rgba(0,0,0,${dark ? 0.7 : 0.45})`)
    return out.join(', ')
  }
  const status = spread <= 0 ? L.cover : spread >= LAST ? L.end : `${L.look} ${pad(spread)} / ${pad(N)}`
  const cur = spread >= 1 && spread <= N ? looks[spread - 1] : null
  const btn = 'outline-none transition-opacity disabled:opacity-25 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:[outline-color:var(--oc)]'

  return (
    <div
      ref={root}
      className={`relative select-none overflow-hidden ${className}`}
      style={{ width: fill ? '100%' : width, height: fill ? '100%' : height, background: bg, color: ink, fontFamily: '"IBM Plex Sans", system-ui, sans-serif', ['--oc' as string]: ink }}
    >
      <div className="absolute left-1/2 top-1/2" style={{ width: BW, height: bh, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {/* Top */}
        <div className="absolute inset-x-7 top-6 flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
          <span>{L.title} <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">{L.season}</span></span>
          <span className="font-mono text-[10px] normal-case tracking-[0.02em]">{status}</span>
        </div>

        {/* The book */}
        <div
          ref={book}
          role="group"
          tabIndex={0}
          aria-roledescription="book"
          aria-label={`${L.title} ${L.season}: ${status}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !grab.current) unpeek() }}
          onKeyDown={onKey}
          className="absolute outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[10px] focus-visible:[outline-color:var(--oc)]"
          style={{ left: (BW - 2 * W) / 2, top: bookTop, width: 2 * W, height: H, transform: `translateX(${shiftOf(spread)}px)`, touchAction: 'none', cursor: 'grab' }}
        >
          {base[0] ? <div className="absolute left-0 top-0" style={{ width: W, height: H, boxShadow: edges(spread - (turn && turn.dir < 0 ? 1 : 0), -1) }}><Page spec={base[0]} looks={looks} cover={cover} L={L} /></div> : null}
          {base[1] ? <div className="absolute top-0" style={{ left: W, width: W, height: H, boxShadow: edges(LAST - spread - (turn && turn.dir > 0 ? 1 : 0), 1) }}><Page spec={base[1]} looks={looks} cover={cover} L={L} /></div> : null}

          {/* The page being turned, drawn in its own frame (mirrored for the left-hand side) */}
          {turn ? (
            <div className="pointer-events-none absolute top-0" style={{ left: W, width: W, height: H, transform: turn.dir < 0 ? 'scaleX(-1)' : undefined, transformOrigin: '0 0' }}>
              <div ref={underShade} className="absolute inset-0" />
              <div ref={stayEl} className="absolute inset-0">
                <div className="absolute inset-0" style={{ transform: turn.dir < 0 ? 'scaleX(-1)' : undefined }}><Page spec={front} looks={looks} cover={cover} L={L} /></div>
                <div ref={stayShade} className="absolute inset-0" />
              </div>
              {/* The shadow's box covers both pages and more: Safari crops what a filter draws to the box it sits on */}
              <div ref={flapWrap} className="absolute" style={{ left: -W - PADX, top: -PADY, width: 2 * W + 2 * PADX, height: H + 2 * PADY }}>
                <div ref={flapEl} className="absolute" style={{ left: W + PADX, top: PADY, width: W, height: H, transformOrigin: '0 0', clipPath: polygon([]) }}>
                  <div className="absolute inset-0" style={{ transform: turn.dir > 0 ? 'scaleX(-1)' : undefined }}><Page spec={back} looks={looks} cover={cover} L={L} /></div>
                  <div ref={flapShade} className="absolute inset-0" />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom: a rule, the look on show, and the buttons */}
        <span className="absolute h-px" style={{ left: 28, right: 28, top: bh - 74, background: ink }} />
        <div className="absolute inset-x-7 flex items-center justify-between" style={{ top: bh - 56 }}>
          <span className="font-mono text-[10px] tracking-[0.02em]">
            {cur ? (
              <span className="flex items-center gap-2"><span className="inline-block h-[7px] w-[7px]" style={{ background: cur.hex, boxShadow: 'inset 0 0 0 .5px rgba(0,0,0,.2)' }} />{cur.name} <span className="opacity-60">{cur.price}</span></span>
            ) : (
              <><span className="tabular-nums">{pad(N)}</span> <span className="opacity-60">{L.looks}</span></>
            )}
          </span>
          <span className="flex items-center gap-4 text-[11px] uppercase tracking-[0.08em]">
            <button type="button" disabled={spread <= 0} onClick={() => { stopAuto(); unpeek(); flip(-1) }} className={`underline underline-offset-4 ${btn}`}>{L.prev}</button>
            <button type="button" disabled={spread >= LAST} onClick={() => { stopAuto(); unpeek(); flip(1) }} className={`h-8 px-4 ${btn}`} style={{ background: ink, color: bg }}>{L.next}</button>
          </span>
        </div>
      </div>
    </div>
  )
}
