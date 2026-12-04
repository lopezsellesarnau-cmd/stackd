'use client'

import { useEffect, useRef } from 'react'
import { box, PALETTES, table, type ChromeMaterial } from './chrome-word'

/**
 * Lava lines · StackD Kit
 * A shape drawn in rows of small rounded bars, like a signal on lines: a word, a circle or a person. Paint it flat in ink, or in liquid chrome or a heat-camera colour
 * map that moves like lava under glass: soft blobs that slowly melt into each other, a bright rim on every bar, and
 * the cursor stirs it.
 *
 * How: each row of the shape is split into bars (the same split every time, so nothing flickers). The bars are
 * blurred into a field of how deep each pixel sits inside a bar (the rim), and the lava is warped noise on a small
 * grid, scaled up, pushed by the hand. Every value is looked up in a 256-colour table (Chrome word's paints).
 * Canvas; it moves only while on screen, and stands still with reduced motion.
 */

export type LavaPaint = 'ink' | ChromeMaterial
export type LavaShape = 'word' | 'circle' | 'person'

type Props = {
  /** What the bars draw. Default "word". */
  shape?: LavaShape
  /** The word, for shape "word". Short and bold reads best. Default "LAVA". */
  text?: string
  /** Rows of bars. Default 12 (9 for a word). */
  rows?: number
  /** "ink": flat bars. Or a paint that flows: "metal" (chrome), "neon", "fire", "sea", "pop". Default "metal". */
  paint?: LavaPaint
  /** "light": on a white card. "dark": on ink (default; the paints glow best on black). */
  theme?: 'light' | 'dark'
  width?: number
  height?: number
  /** How much the cursor stirs the lava, 0 to 1. Default 0.7. */
  follow?: number
  className?: string
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
type Bar = { row: number; x0: number; x1: number } // in units: the box is 100 wide

// The shape, white on black, in a box 100 units wide and `bh` tall
function paintShape(g: CanvasRenderingContext2D, shape: LavaShape, text: string, bh: number) {
  const s = Math.min(100, bh) / 100, ox = (100 - 100 * s) / 2, oy = (bh - 100 * s) / 2
  g.fillStyle = '#fff'
  if (shape === 'word') {
    let size = bh * 0.8
    const font = (px: number) => `800 ${px}px Inter, "SF Pro Display", system-ui, sans-serif`
    g.font = font(size)
    size = Math.min(size, (size * 94) / Math.max(1, g.measureText(text).width))
    g.font = font(size)
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(text, 50, bh / 2 + size * 0.04)
    return
  }
  g.save(); g.translate(ox, oy); g.scale(s, s)
  if (shape === 'circle') { g.beginPath(); g.arc(50, 50, 44, 0, Math.PI * 2); g.fill() }
  else {
    // a person: head, neck and shoulders
    g.beginPath(); g.ellipse(50, 30, 16, 19, 0, 0, Math.PI * 2); g.fill()
    g.fillRect(43, 44, 14, 12)
    g.beginPath(); g.moveTo(10, 96); g.bezierCurveTo(10, 66, 26, 56, 50, 56); g.bezierCurveTo(74, 56, 90, 66, 90, 96); g.closePath(); g.fill()
  }
  g.restore()
}

// Where the shape is, row by row: rows spread over its height, each a list of [from, to] runs
function runs(shape: LavaShape, text: string, rows: number, bh: number) {
  const k = 4, c = document.createElement('canvas')
  c.width = 100 * k; c.height = Math.ceil(bh * k)
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.scale(k, k); paintShape(g, shape, text, bh)
  const d = g.getImageData(0, 0, c.width, c.height).data
  const on = (x: number, y: number) => d[(Math.min(c.height - 1, Math.round(y * k)) * c.width + Math.min(c.width - 1, Math.round(x * k))) * 4] > 127
  let top = bh, bottom = 0
  for (let y = 0; y < bh; y += 0.5) for (let x = 0; x < 100; x += 1) if (on(x, y)) { top = Math.min(top, y); bottom = Math.max(bottom, y); break }
  const rowH = (bottom - top) / rows
  const out: [number, number][][] = []
  for (let r = 0; r < rows; r++) {
    const y = top + (r + 0.5) * rowH, row: [number, number][] = []
    let start = -1
    for (let x = 0; x <= 100; x += 0.25) {
      const inside = x < 100 && on(x, y)
      if (inside && start < 0) start = x
      if (!inside && start >= 0) { row.push([start, x]); start = -1 }
    }
    out.push(row)
  }
  return { out, top, rowH }
}

// Split each run into bars: mostly long, now and then a small square, the same way every time
function split(all: [number, number][][]) {
  const bars: Bar[] = []
  all.forEach((row, r) => {
    let seed = 97 + r * 131
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    for (const [a, b] of row) {
      if (b - a < 2.5) { bars.push({ row: r, x0: a, x1: b }); continue }
      let x = a
      while (x < b - 1.5) {
        const len = rnd() < 0.14 ? 3.5 + rnd() * 2 : 12 + rnd() * 26
        const end = b - (x + len) < 4 ? b : Math.min(b, x + len)
        bars.push({ row: r, x0: x, x1: end })
        x = end + 2.2 + rnd() * 1.6
      }
    }
  })
  return bars
}

// Smooth value noise, for the lava
const PERM = new Uint8Array(512)
{ let s = 7; const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]] } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255] }
const fade = (t: number) => t * t * (3 - 2 * t)
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const h = (i: number, j: number) => PERM[(PERM[(xi + i) & 255] + yi + j) & 255] / 255
  const u = fade(xf), v = fade(yf)
  return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v
}
const fbm = (x: number, y: number) => noise(x, y) * 0.65 + noise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.35

export function LavaLines({ shape = 'word', text = 'LAVA', rows, paint = 'metal', theme = 'dark', width = 320, height = 320, follow = 0.7, className = '' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const knobs = useRef({ paint, theme, follow })
  knobs.current = { paint, theme, follow }
  const kick = useRef(() => {})
  useEffect(() => { kick.current() }, [paint, theme, follow])

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // sharp, but at most ~600k pixels a frame
    const r = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(600000 / (width * height)))
    const W = Math.round(width * r), H = Math.round(height * r)
    c.width = W; c.height = H
    const g = c.getContext('2d')!
    const bh = (100 * height) / width // the box in units: 100 wide
    const nRows = rows ?? (shape === 'word' ? 9 : 12)
    const { out, top, rowH } = runs(shape, text, nRows, bh)
    // a word keeps its strokes whole (gaps would break the letters); other shapes get the signal look
    const bars: Bar[] = shape === 'word' ? out.flatMap((row, i) => row.map(([a, b]) => ({ row: i, x0: a, x1: b }))) : split(out)
    const barH = rowH * 0.7
    const unit = W / 100
    const yOf = (row: number) => (top + row * rowH + (rowH - barH) / 2) * unit

    const mask = document.createElement('canvas'); mask.width = W; mask.height = H
    const mg = mask.getContext('2d', { willReadFrequently: true })!
    const field = new Float32Array(W * H), tmp = new Float32Array(W * H)
    const img = g.createImageData(W, H)
    // the lava on a coarse grid, scaled up per pixel
    const GS = 6, GW = Math.ceil(W / GS) + 2, GH = Math.ceil(H / GS) + 2
    const lava = new Float32Array(GW * GH)
    let lut = new Uint8ClampedArray(0), lutKey = ''

    const st = { hx: 0.5, hy: 0.5, thx: 0.5, thy: 0.5, push: 0, raf: 0, last: 0, t: Math.random() * 50, built: false, live: true, seen: true }

    const rr = (ctx: CanvasRenderingContext2D, b: Bar) => {
      const w = (b.x1 - b.x0) * unit, h = barH * unit
      ctx.beginPath(); ctx.roundRect(b.x0 * unit, yOf(b.row), w, h, Math.min(h * 0.32, w / 2)); ctx.fill()
    }

    let shown: Bar[] = []
    const rebuild = () => {
      shown = bars
      if (knobs.current.paint === 'ink') return
      mg.setTransform(1, 0, 0, 1, 0, 0)
      mg.fillStyle = '#000'; mg.fillRect(0, 0, W, H)
      mg.fillStyle = '#fff'
      for (const b of shown) rr(mg, b)
      const d = mg.getImageData(0, 0, W, H).data
      for (let i = 0; i < W * H; i++) field[i] = d[i * 4] / 255
      const rad = Math.max(1, Math.round(barH * unit * 0.16))
      for (let pass = 0; pass < 2; pass++) { box(field, tmp, W, H, rad, W, 1); box(tmp, field, H, W, rad, 1, W) }
    }

    const draw = () => {
      const k = knobs.current
      g.clearRect(0, 0, W, H)
      if (k.paint === 'ink') {
        g.fillStyle = k.theme === 'dark' ? '#F4F3F1' : '#1D1C1A'
        for (const b of shown) rr(g, b)
        return
      }
      // chrome in hard bands; the colour maps smooth, like glass
      if (k.paint !== lutKey) { lut = table(PALETTES[k.paint], k.paint === 'metal'); lutKey = k.paint }
      // lava: noise warped by noise, drifting slowly, pushed away from the hand
      // blobs about half the shape's height across, whatever the size
      const t = st.t * 0.08, sc = 2.2 / Math.min(GW, GH * 1.4), hx = st.hx * GW, hy = st.hy * GH, f = k.follow
      for (let gy = 0; gy < GH; gy++) {
        for (let gx = 0; gx < GW; gx++) {
          const x = gx * sc, y = gy * sc * 1
          const dx = gx - hx, dy = gy - hy, d2 = (dx * dx + dy * dy) / (GW * GW), near = Math.exp(-d2 * 14) * f * (0.4 + st.push)
          const qx = fbm(x + t, y - t * 0.7), qy = fbm(x - t * 0.6 + 3.1, y + t + 7.7)
          lava[gy * GW + gx] = fbm(x + qx * 1.8 + dx * near * 0.06, y + qy * 1.8 + dy * near * 0.06) + near * 0.25
        }
      }
      const o = img.data, inv = 1 / GS
      for (let y = 0; y < H; y++) {
        const gy = y * inv, y0 = gy | 0, fy = gy - y0
        for (let x = 0; x < W; x++) {
          const i = y * W + x, v = field[i]
          if (v < 0.3) { o[i * 4 + 3] = 0; continue }
          const gx = x * inv, x0 = gx | 0, fx = gx - x0, a0 = y0 * GW + x0
          const l = (lava[a0] * (1 - fx) + lava[a0 + 1] * fx) * (1 - fy) + (lava[a0 + GW] * (1 - fx) + lava[a0 + GW + 1] * fx) * fy
          // a bright rim, a dark line inside it, then the lava
          const edge = clamp((v - 0.3) / 0.45, 0, 1)
          const n = edge < 0.22 ? 0.02 : edge < 0.38 ? 0.16 : clamp((l - 0.22) * 1.7, 0.2, 1)
          const j = Math.round(34 + n * 221) * 4
          o[i * 4] = lut[j]; o[i * 4 + 1] = lut[j + 1]; o[i * 4 + 2] = lut[j + 2]; o[i * 4 + 3] = clamp((v - 0.3) / 0.12, 0, 1) * 255
        }
      }
      g.putImageData(img, 0, 0)
    }

    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect()
      st.thx = (e.clientX - b.left) / b.width; st.thy = (e.clientY - b.top) / b.height
      st.push = Math.min(1, st.push + 0.08)
      run()
    }

    let lastFrame = 0
    const frame = (now: number) => {
      st.raf = 0
      if (!st.live || !st.seen) return
      // 20 frames a second is plenty for something this slow (and light on the laptop)
      if (now - lastFrame < 48) { st.raf = requestAnimationFrame(frame); return }
      const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now; lastFrame = now
      const e = 1 - Math.pow(0.004, dt)
      st.t += dt
      st.hx += (st.thx - st.hx) * e; st.hy += (st.thy - st.hy) * e
      st.push *= Math.pow(0.4, dt)
      if (!st.built) { st.built = true; rebuild() }
      draw()
      // the ink one is still: nothing to move
      if (!still && knobs.current.paint !== 'ink') st.raf = requestAnimationFrame(frame)
    }
    const run = () => { if (!st.raf && st.live && st.seen) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) } }
    kick.current = () => { st.built = false; run() }

    // only while it's on screen
    const io = new IntersectionObserver(([en]) => { st.seen = en.isIntersecting; if (st.seen) run() })
    io.observe(c)

    window.addEventListener('pointermove', move)
    rebuild(); draw(); run()
    return () => { st.live = false; cancelAnimationFrame(st.raf); io.disconnect(); window.removeEventListener('pointermove', move) }
  }, [shape, text, rows, width, height])

  return <canvas ref={canvas} className={className} style={{ width, height }} role="img" aria-label={shape === 'word' ? text : shape} />
}
