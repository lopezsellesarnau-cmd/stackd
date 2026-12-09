'use client'

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'

/**
 * Fit preview · StackD Kit
 * A garment on a hanger, drawn from its measurements like a tailor's spec sheet. Pick a size and it grows or shrinks
 * to it while thin measure lines draw themselves with their cm: chest, length, sleeve. Drag it and it turns on the
 * hanger to show the back (with the size label sewn in); let go and it swings back and settles.
 *
 *   <FitPreview size={size} onSize={setSize} />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

/** Flat measurements in cm, as a shop's size chart gives them (chest = across, armpit to armpit) */
export type GarmentSize = { size: string; chest: number; length: number; sleeve: number }

const DEFAULT_SIZES: GarmentSize[] = [
  { size: 'XS', chest: 47, length: 66, sleeve: 19 },
  { size: 'S', chest: 50, length: 68, sleeve: 20 },
  { size: 'M', chest: 53, length: 70, sleeve: 21 },
  { size: 'L', chest: 56, length: 72, sleeve: 22 },
  { size: 'XL', chest: 59, length: 74, sleeve: 23 },
]

type Props = {
  sizes?: GarmentSize[]
  /** Controlled size (a `size` of `sizes`); leave out to let it keep its own */
  size?: string
  defaultSize?: string
  onSize?: (size: string) => void
  /** The garment's colour */
  color?: string
  /** Words on the lines, for another language */
  labels?: { chest?: string; length?: string; sleeve?: string; drag?: string }
  theme?: 'light' | 'dark'
  /** Fit exactly this height (a grid card): the garment takes the room left over */
  height?: number
  className?: string
}

const K = 3.2 // px per cm
const TOP = 70 // where the collar sits, under the hanger
const DEPTH = 30 // the garment's thickness in 3D (px), front face to back face
const SLICES = 12 // outlines stacked between them: its sides when it turns
const EASE = 'cubic-bezier(.25,1,.5,1)'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The T-shirt's outline and its measure points, from its measurements */
function shape(m: { chest: number; length: number; sleeve: number }, back: boolean) {
  const half = (m.chest * K) / 2
  const sh = half + 10 // shoulder point, a little wider than the chest
  const sy = TOP + 16
  const sl = m.sleeve * K
  const ax = sh + sl * 0.78 // sleeve end, out and down
  const ay = sy + sl * 0.62
  const bx = ax - 22 // the sleeve's opening
  const by = ay + 30
  const pit = sy + 68 // armpit
  const hem = TOP + m.length * K
  const neck = 38
  const dip = back ? 8 : 26
  const d = [
    `M${-neck} ${TOP}`,
    `Q0 ${TOP + dip * 2} ${neck} ${TOP}`,
    `L${sh} ${sy}L${ax} ${ay}L${bx} ${by}L${half} ${pit}`,
    `Q${half + 3} ${(pit + hem) / 2} ${half} ${hem}`,
    `Q0 ${hem + 4} ${-half} ${hem}`,
    `Q${-half - 3} ${(pit + hem) / 2} ${-half} ${pit}`,
    `L${-bx} ${by}L${-ax} ${ay}L${-sh} ${sy}Z`,
  ].join('')
  return { d, half, sh, sy, ax, ay, bx, by, pit, hem, neck, dip }
}

/** Numbers that glide to their new value (the outline is redrawn each frame) */
function useGlide(target: GarmentSize) {
  const [now, setNow] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = performance.now()
    const a = { ...from.current }
    const ms = reduced() ? 0 : 520
    let raf = 0
    const tick = (t: number) => {
      const p = ms ? Math.min(1, (t - start) / ms) : 1
      const e = 1 - (1 - p) ** 4
      const next = { ...target, chest: a.chest + (target.chest - a.chest) * e, length: a.length + (target.length - a.length) * e, sleeve: a.sleeve + (target.sleeve - a.sleeve) * e }
      from.current = next
      setNow(next)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return now
}

export function FitPreview({ sizes = DEFAULT_SIZES, size, defaultSize = 'M', onSize, color, labels, theme = 'light', height, className = '' }: Props) {
  const dark = theme === 'dark'
  const [own, setOwn] = useState(defaultSize)
  const current = size ?? own
  const target = sizes.find((s) => s.size === current) ?? sizes[0]
  const m = useGlide(target)
  const ink = dark ? '#fff' : '#000'
  const cloth = color ?? (dark ? '#2A2A2C' : '#F1EFEA')
  const L = { chest: 'Chest', length: 'Length', sleeve: 'Sleeve', drag: 'Drag to turn', ...labels }
  const f = shape(m, false)
  const W = 440
  const H = TOP + 80 * K + 60

  const canvas = useRef<HTMLCanvasElement>(null)
  const sim = useRef<Sim | null>(null)
  const [back, setBack] = useState(false)
  // what the loop reads each frame (kept in a ref so the loop isn't restarted)
  const live = useRef({ m, cloth, ink, current, dark })
  live.current = { m, cloth, ink, current, dark }

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')!
    const s = (sim.current ??= makeSim())
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(2, (now - last) / 16.7)
      last = now
      const { m, cloth, ink, current, dark } = live.current
      step(s, m, dt, now)
      draw(ctx, el, s, m, cloth, ink, current, dark, W, H)
      const isBack = Math.cos(s.angle) < 0
      setBack((b) => (b === isBack ? b : isBack))
      raf = visible ? requestAnimationFrame(frame) : 0
    }
    // only while it's on screen: the cloth is redrawn every frame, which is wasted work out of sight
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) }
    })
    io.observe(el)
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [W, H])

  // turning on the hanger: drag sets its angle; let go and it springs to the nearer side
  const drag = useRef<{ x: number; a: number } | null>(null)
  const down = (e: RPointerEvent) => {
    if (!sim.current) return
    drag.current = { x: e.clientX, a: sim.current.target }
    sim.current.held = true
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  }
  const move = (e: RPointerEvent) => {
    if (drag.current && sim.current) sim.current.target = drag.current.a + (e.clientX - drag.current.x) * 0.016
  }
  const up = () => {
    if (!drag.current || !sim.current) return
    drag.current = null
    sim.current.held = false
    sim.current.target = Math.round(sim.current.target / Math.PI) * Math.PI
  }
  const pick = (s: string) => {
    setOwn(s)
    onSize?.(s)
  }

  return (
    <div className={`w-full select-none ${height ? 'flex flex-col overflow-hidden p-4' : 'max-w-[560px] p-6 sm:p-8'} ${dark ? 'bg-[#111] text-white' : 'bg-white text-black'} ${className}`} style={{ height }}>
      <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] opacity-60">
        <span>{back ? 'Back' : 'Front'}</span>
        <span>{L.drag}</span>
      </div>

      <div className={`relative mx-auto mt-2 w-full ${height ? 'min-h-0 flex-1' : 'aspect-[440/390]'}`}>
        <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={`${current} · ${L.drag}`} />
        {/* the tailor's lines, redrawn at each size (front only, so they read the right way) */}
        <svg key={current + (back ? 'b' : 'f')} viewBox={`${-W / 2} 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: back ? 0 : 1, transition: 'opacity 300ms' }} aria-hidden>
          <Measure x1={-f.half} y1={f.pit + 12} x2={f.half} y2={f.pit + 12} label={`${L.chest} ${target.chest}`} ink={ink} />
          <Measure x1={f.half + 30} y1={TOP} x2={f.half + 30} y2={f.hem} label={`${L.length} ${target.length}`} ink={ink} vertical />
          <Measure x1={-f.sh} y1={f.sy - 10} x2={-f.ax} y2={f.ay - 10} label={`${L.sleeve} ${target.sleeve}`} ink={ink} />
        </svg>
      </div>

      <div className="mt-4 flex justify-center gap-1" role="radiogroup" aria-label="Size">
        {sizes.map((s) => (
          <button
            key={s.size}
            type="button"
            role="radio"
            aria-checked={s.size === current}
            onClick={() => pick(s.size)}
            className={`h-9 min-w-11 px-3 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors duration-200 ${s.size === current ? (dark ? 'bg-white text-black' : 'bg-black text-white') : 'opacity-60 hover:opacity-100'}`}>
            {s.size}
          </button>
        ))}
      </div>
      <style>{`@keyframes stackd-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes stackd-fade{from{opacity:0}to{opacity:.75}}`}</style>
    </div>
  )
}

// ── The fabric: a net of points, each pulled towards where the garment hangs (firm at the shoulders, loose at the
// hem). Turning moves where it should be; the hem follows a moment later.

const COLS = 16
const ROWS = 20
const FOCAL = 900
type Pt = { x: number; y: number; z: number }
type Sim = { pts: Pt[]; angle: number; vel: number; target: number; held: boolean }

/** Where a point of the net rests, flat, for these measurements: the grid spans the garment's box */
let box: { m: object; ax: number; hem: number } | null = null
function rest(m: { chest: number; length: number; sleeve: number }, i: number, j: number) {
  if (box?.m !== m) {
    const s = shape(m, false)
    box = { m, ax: s.ax, hem: s.hem }
  }
  const x0 = -box.ax - 4
  const x1 = box.ax + 4
  return { x: x0 + ((x1 - x0) * i) / (COLS - 1), y: TOP - 4 + ((box.hem + 8 - TOP) * j) / (ROWS - 1) }
}

function makeSim(): Sim {
  const pts: Pt[] = []
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) pts.push({ x: 0, y: 0, z: 0 })
  return { pts, angle: 0, vel: 0, target: 0, held: false }
}

function step(s: Sim, m: { chest: number; length: number; sleeve: number }, dt: number, now: number) {
  // the hanger: follows the drag, or springs to the side it was let go on, with a slow idle sway
  const goal = s.target + (s.held ? 0 : Math.sin(now / 1100) * 0.02)
  if (s.held) {
    s.angle = goal // held: it follows the finger at once
    s.vel = 0
  } else {
    s.vel = Math.max(-0.05, Math.min(0.05, (s.vel + (goal - s.angle) * 0.09 * dt) * 0.72)) // let go: back calmly
    s.angle += s.vel * dt
  }
  const c = Math.cos(s.angle)
  const sn = Math.sin(s.angle)
  for (let j = 0; j < ROWS; j++) {
    const k = 0.5 * (1 - j / ROWS) ** 2 + 0.25 // firm, the hem only a touch looser
    for (let i = 0; i < COLS; i++) {
      const p = s.pts[j * COLS + i]
      const r = rest(m, i, j)
      const tx = r.x * c
      const tz = r.x * sn
      if (!p.x && !p.y) Object.assign(p, { x: tx, y: r.y, z: tz })
      // no inertia: each point glides to where it should be (the hem a moment later), so it can't shake
      const g = Math.min(1, k * dt)
      p.x += (tx - p.x) * g
      p.y += (r.y - p.y) * g
      p.z += (tz - p.z) * g
    }
  }
}

const textures = new Map<string, HTMLCanvasElement>()
/** The garment drawn flat (front or back), painted onto the net. Cached per size and colour. */
function texture(m: { chest: number; length: number; sleeve: number }, isBack: boolean, cloth: string, ink: string, label: string, W: number, H: number) {
  const key = [m.chest.toFixed(1), m.length.toFixed(1), m.sleeve.toFixed(1), isBack, cloth, label].join()
  const hit = textures.get(key)
  if (hit) return hit
  if (textures.size > 40) textures.clear()
  const c = document.createElement('canvas')
  c.width = W * 2
  c.height = H * 2
  const g = c.getContext('2d')!
  g.scale(2, 2)
  g.translate(W / 2, 0)
  const s = shape(m, isBack)
  const body = new Path2D(s.d)
  g.fillStyle = cloth
  g.fill(body)
  g.strokeStyle = ink
  g.globalAlpha = 0.35
  g.lineWidth = 0.8
  g.stroke(body)
  g.globalAlpha = 0.22
  g.stroke(new Path2D(`M${-s.neck} ${TOP}L${-s.sh} ${s.sy}M${s.neck} ${TOP}L${s.sh} ${s.sy}M${-s.sh} ${s.sy}Q${-s.half - 2} ${s.sy + 34} ${-s.half} ${s.pit}M${s.sh} ${s.sy}Q${s.half + 2} ${s.sy + 34} ${s.half} ${s.pit}`))
  g.setLineDash([3, 3])
  g.stroke(new Path2D(`M${-s.half + 2} ${s.hem - 7}Q0 ${s.hem - 3} ${s.half - 2} ${s.hem - 7}M${-s.ax + 5} ${s.ay + 5}L${-s.bx + 4} ${s.by - 2}M${s.ax - 5} ${s.ay + 5}L${s.bx - 4} ${s.by - 2}`))
  g.setLineDash([])
  g.globalAlpha = 1
  if (!isBack) {
    g.fillStyle = 'rgba(0,0,0,0.2)'
    g.fill(new Path2D(`M${-s.neck} ${TOP}Q0 ${TOP + 16} ${s.neck} ${TOP}Q0 ${TOP + s.dip * 2} ${-s.neck} ${TOP}Z`))
  }
  g.strokeStyle = 'rgba(0,0,0,0.16)'
  g.lineWidth = 6
  g.setLineDash([1, 2])
  g.stroke(new Path2D(`M${-s.neck} ${TOP}Q0 ${TOP + s.dip * 2} ${s.neck} ${TOP}`))
  g.setLineDash([])
  if (isBack) {
    g.fillStyle = ink === '#fff' ? '#fff' : '#111'
    g.fillRect(-14, TOP + 6, 28, 20)
    g.fillStyle = ink === '#fff' ? '#111' : '#fff'
    g.font = '10px ui-monospace, monospace'
    g.textAlign = 'center'
    g.fillText(label, 0, TOP + 20)
  }
  textures.set(key, c)
  return c
}

function draw(ctx: CanvasRenderingContext2D, el: HTMLCanvasElement, s: Sim, m: { chest: number; length: number; sleeve: number }, cloth: string, ink: string, label: string, dark: boolean, W: number, H: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const cw = el.clientWidth
  const ch = el.clientHeight
  if (el.width !== Math.round(cw * dpr) || el.height !== Math.round(ch * dpr)) {
    el.width = Math.round(cw * dpr)
    el.height = Math.round(ch * dpr)
  }
  // the drawing fits the box, centred (like the measure lines' viewBox)
  const k = Math.min(cw / W, ch / H) * dpr
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, el.width, el.height)
  ctx.setTransform(k, 0, 0, k, el.width / 2, (el.height - H * k) / 2)
  const proj = (x: number, y: number, z: number) => {
    const q = FOCAL / (FOCAL + z)
    return [x * q, TOP - 30 + (y - TOP + 30) * q] as const
  }
  const metal = dark ? '#bbb' : '#555'
  const sh = shape(m, false)
  const c = Math.cos(s.angle)
  const sn = Math.sin(s.angle)
  // the hanger's bar, behind the cloth (it turns with it)
  const [l0, l1] = proj(-(sh.sh + 6) * c, sh.sy + 4, -(sh.sh + 6) * sn)
  const [r0, r1] = proj((sh.sh + 6) * c, sh.sy + 4, (sh.sh + 6) * sn)
  ctx.strokeStyle = metal
  ctx.lineWidth = 5
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(l0, l1)
  ctx.lineTo(0, TOP + 2)
  ctx.lineTo(r0, r1)
  ctx.closePath()
  ctx.stroke()

  const front = texture(m, false, cloth, ink, label, W, H)
  const backTex = texture(m, true, cloth, ink, label, W, H)
  const P = s.pts.map((p) => proj(p.x, p.y, p.z))
  // back to front by depth, each triangle with its own piece of the drawing and its light
  const tris: [number, number, number, number][] = []
  for (let j = 0; j < ROWS - 1; j++)
    for (let i = 0; i < COLS - 1; i++) {
      const a = j * COLS + i
      const b = a + 1
      const d = a + COLS
      const e = d + 1
      const z1 = s.pts[a].z + s.pts[b].z + s.pts[d].z
      const z2 = s.pts[b].z + s.pts[e].z + s.pts[d].z
      tris.push([a, b, d, z1], [b, e, d, z2])
    }
  tris.sort((p, q) => q[3] - p[3])
  for (const [a, b, d] of tris) {
    const [ax, ay] = P[a]
    const [bx, by] = P[b]
    const [dx, dy] = P[d]
    const facing = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax) // > 0: we see the front
    const tex = facing >= 0 ? front : backTex
    // the flat drawing's coordinates for these three points (mirrored for the back)
    const ra = rest(m, a % COLS, Math.floor(a / COLS))
    const rb = rest(m, b % COLS, Math.floor(b / COLS))
    const rd = rest(m, d % COLS, Math.floor(d / COLS))
    const flip = facing >= 0 ? 1 : -1
    textured(ctx, tex, [ra.x * flip, ra.y, rb.x * flip, rb.y, rd.x * flip, rd.y], [ax, ay, bx, by, dx, dy], W)
  }
  // light: the whole garment darkens a little as it turns side-on
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = `rgba(0,0,0,${(1 - Math.abs(c)) * 0.3})`
  ctx.fillRect(-W, 0, W * 2, H)
  ctx.globalCompositeOperation = 'source-over'
  // the hook, over the collar
  ctx.strokeStyle = metal
  ctx.lineWidth = 2.6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, TOP + 2)
  ctx.lineTo(0, TOP - 30)
  ctx.bezierCurveTo(0, TOP - 46, 22 * c, TOP - 46, 22 * c, TOP - 36)
  ctx.stroke()
}

/** Paints a triangle of the flat drawing (src, its coordinates) onto a triangle on screen (dst): an affine map */
function textured(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, src: number[], dst: number[], W: number) {
  const [x0, y0, x1, y1, x2, y2] = src
  const [u0, v0, u1, v1, u2, v2] = dst
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
  if (!det) return
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / det
  const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / det
  const c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / det
  const d = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / det
  const e = u0 - a * x0 - c * y0
  const f = v0 - b * x0 - d * y0
  ctx.save()
  ctx.beginPath()
  // a hair bigger, so the seams between triangles don't show
  const cx = (u0 + u1 + u2) / 3
  const cy = (v0 + v1 + v2) / 3
  const g = 1.04
  ctx.moveTo(cx + (u0 - cx) * g, cy + (v0 - cy) * g)
  ctx.lineTo(cx + (u1 - cx) * g, cy + (v1 - cy) * g)
  ctx.lineTo(cx + (u2 - cx) * g, cy + (v2 - cy) * g)
  ctx.closePath()
  ctx.clip()
  ctx.transform(a, b, c, d, e, f)
  // the texture is drawn at 2x with x centred: back to garment units
  ctx.drawImage(img, -W / 2, 0, W, img.height / 2)
  ctx.restore()
}

/** A thin measure line with end ticks that draws itself, and its figure in cm */
function Measure({ x1, y1, x2, y2, label, ink, vertical = false }: { x1: number; y1: number; x2: number; y2: number; label: string; ink: string; vertical?: boolean }) {
  const ang = Math.atan2(y2 - y1, x2 - x1)
  const tx = -Math.sin(ang) * 5
  const ty = Math.cos(ang) * 5
  const draw = reduced() ? undefined : `stackd-draw 600ms ${EASE} both`
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return (
    <g stroke={ink} strokeWidth={1} fill="none">
      <path d={`M${x1} ${y1}L${x2} ${y2}`} pathLength={1} strokeDasharray={1} style={{ animation: draw }} />
      <path d={`M${x1 - tx} ${y1 - ty}L${x1 + tx} ${y1 + ty}M${x2 - tx} ${y2 - ty}L${x2 + tx} ${y2 + ty}`} />
      <text
        x={vertical ? mx + 8 : mx}
        y={vertical ? my : my - 6}
        textAnchor={vertical ? 'start' : 'middle'}
        fontSize={10}
        fontFamily="ui-monospace, monospace"
        letterSpacing={1}
        fill={ink}
        stroke="none"
        style={{ animation: reduced() ? undefined : `stackd-fade 400ms 300ms ${EASE} both`, textTransform: 'uppercase' }}>
        {label} cm
      </text>
    </g>
  )
}
