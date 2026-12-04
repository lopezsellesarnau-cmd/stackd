'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Chrome word · StackD Kit
 * A word (or the hexagon Bot, an asterisk, a flower or waves) in flat, dull grey, until the hand comes. Around the cursor the shape
 * is painted in hard bands from the rim of every stroke to its core: chrome, or a colour map like a heat camera. Right under the pointer the cores open into rings and the strokes thin, like something
 * melting. Leave and it fades back to grey. Press it for the next shape.
 *
 * How: the shape is drawn once and blurred into a field of how deep each pixel sits inside a stroke (the same
 * field as Heat word). The cursor cools that field toward its middle, and every pixel's value is looked up in a
 * table of 256 colours, the chrome or a colour map. Flat paint, no 3D, no WebGL. Respects reduced motion.
 */

export type ChromeShape = 'word' | 'hexbot' | 'asterisk' | 'flower' | 'waves'
export type ChromeMaterial = 'metal' | 'neon' | 'fire' | 'sea' | 'pop'

type Props = {
  /** The word, for shape "word". Short, bold words look best. Default "FLUX". */
  text?: string
  /** The shape it starts on. Pressing steps to the next. Default "word". */
  shape?: ChromeShape
  /** The paint: "metal" (chrome, default) or a colour map in hard bands: "neon", "fire", "sea", "pop". */
  material?: ChromeMaterial
  /** How much the cursor melts the shape, and how wide the paint shows, 0 to 1. Default 0.6. */
  pull?: number
  /** Most pixels painted per frame (default 700k). Raise it for a big one that must look sharp, like a hero. */
  maxPixels?: number
  /** "light": on a white card (default). "dark": on ink. */
  theme?: 'light' | 'dark'
  width?: number
  height?: number
  /** Press to change shape. Default true. */
  cycle?: boolean
  /** The paint at a fixed point (0 to 1 across and down), with no cursor: for still images. */
  glow?: { x: number; y: number }
  /** Called when a press changes the shape. */
  onShapeChange?: (shape: ChromeShape) => void
  className?: string
}

const SHAPES: ChromeShape[] = ['word', 'hexbot', 'asterisk', 'flower', 'waves']
// The Bot's hexagon body, in a 100 × 100 box (Bot.tsx)
const HEX = 'M85.9 70.4L70.4 85.9Q61.9 94.4 50.3 91.3L29.1 85.6Q17.5 82.5 14.4 70.9L8.7 49.7Q5.6 38.1 14.1 29.6L29.6 14.1Q38.1 5.6 49.7 8.7L70.9 14.4Q82.5 17.5 85.6 29.1L91.3 50.3Q94.4 61.9 85.9 70.4Z'
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** One box blur pass along lines: `len` long, `step` apart inside a line, `next` between lines */
export function box(src: Float32Array, dst: Float32Array, lines: number, len: number, rad: number, next: number, step: number) {
  // Called as (w lines of h) or (h lines of w): a line starts at l * next, its pixels are `step` apart
  const k = 1 / (rad * 2 + 1)
  for (let l = 0; l < lines; l++) {
    const o = l * next
    let sum = src[o] * (rad + 1)
    for (let i = 1; i <= rad; i++) sum += src[o + Math.min(i, len - 1) * step]
    for (let i = 0; i < len; i++) {
      dst[o + i * step] = sum * k
      sum += src[o + Math.min(i + rad + 1, len - 1) * step] - src[o + Math.max(i - rad, 0) * step]
    }
  }
}

/* The paint, from the rim of a stroke (0) to its core (1), as RGBA. Below the floor it's the card.
   Metal: chrome, hard light and dark bands. Neon, fire, sea, pop: colour maps like a heat camera.
   Every paint is laid down in hard bands, not smooth fades: each colour holds, then turns sharply into the next. */
type Stops = [number, [number, number, number, number]][]
export const PALETTES: Record<ChromeMaterial, Stops> = {
  // chrome: hard light and dark bands, each turning sharply into the next (two stops close together), lights a touch cool
  metal: [
    [0.0, [255, 255, 255, 255]], [0.05, [226, 229, 234, 255]], [0.09, [118, 122, 130, 255]], [0.13, [24, 25, 28, 255]],
    [0.2, [52, 54, 60, 255]], [0.25, [232, 236, 242, 255]], [0.31, [255, 255, 255, 255]], [0.36, [150, 154, 162, 255]],
    [0.41, [18, 19, 22, 255]], [0.5, [70, 73, 80, 255]], [0.55, [240, 243, 248, 255]], [0.62, [196, 200, 208, 255]],
    [0.7, [40, 42, 47, 255]], [0.82, [110, 114, 122, 255]], [1.0, [210, 214, 222, 255]],
  ],
  // the heat camera: a pink rim through red, yellow and cyan to a navy core
  neon: [
    [0.0, [255, 150, 225, 255]], [0.1, [255, 90, 190, 255]], [0.2, [255, 50, 60, 255]], [0.32, [255, 150, 40, 255]], [0.42, [255, 228, 100, 255]],
    [0.54, [120, 215, 255, 255]], [0.68, [40, 120, 245, 255]], [0.84, [12, 44, 150, 255]], [1.0, [6, 18, 80, 255]],
  ],
  fire: [
    [0.0, [255, 238, 180, 255]], [0.16, [255, 200, 80, 255]], [0.34, [255, 130, 30, 255]], [0.52, [228, 58, 28, 255]],
    [0.72, [150, 18, 44, 255]], [0.88, [74, 6, 42, 255]], [1.0, [30, 2, 24, 255]],
  ],
  sea: [
    [0.0, [210, 255, 225, 255]], [0.16, [110, 245, 175, 255]], [0.34, [40, 215, 200, 255]], [0.52, [40, 150, 235, 255]],
    [0.72, [80, 70, 205, 255]], [0.88, [60, 20, 130, 255]], [1.0, [24, 8, 60, 255]],
  ],
  pop: [
    [0.0, [255, 225, 240, 255]], [0.16, [255, 160, 210, 255]], [0.34, [245, 110, 190, 255]], [0.52, [180, 110, 255, 255]],
    [0.72, [100, 150, 255, 255]], [0.88, [40, 70, 190, 255]], [1.0, [20, 24, 100, 255]],
  ],
}
const FLOOR = 34
/** The 256-colour table for a paint (shared with the sound Bots) */
export function table(stops: Stops, hard: boolean) {
  const t = new Uint8ClampedArray(256 * 4)
  for (let i = 0; i < 256; i++) {
    if (i < FLOOR) continue // nothing: the card shows through
    let u = (i - FLOOR) / (255 - FLOOR)
    if (hard) {
      // one band per stop: hold its colour, then turn into the next over the last 15% of the band
      const n = stops.length - 1, b = Math.min(n - 1e-6, u * n), f0 = b - Math.floor(b)
      const turn = f0 < 0.85 ? 0 : (f0 - 0.85) / 0.15
      u = stops[Math.floor(b)][0] + (stops[Math.floor(b) + 1][0] - stops[Math.floor(b)][0]) * turn
    }
    let k = 0
    while (k < stops.length - 2 && u > stops[k + 1][0]) k++
    const [u0, c0] = stops[k], [u1, c1] = stops[k + 1], f = clamp((u - u0) / (u1 - u0), 0, 1)
    for (let c = 0; c < 4; c++) t[i * 4 + c] = c0[c] + (c1[c] - c0[c]) * f
    t[i * 4 + 3] *= clamp((i - FLOOR) / 26, 0, 1) // the edge fades in, so it's a soft line, not a hard one
  }
  return t
}
/* At rest the shape is a flat, dull grey: solid in the body, soft at the edge */
const REST: [number, number, number] = [150, 150, 154]
const REST_DARK: [number, number, number] = [96, 96, 100]
const GREY_A = new Uint8ClampedArray(256)
for (let i = 0; i < 256; i++) GREY_A[i] = 255 * clamp((i - 70) / 45, 0, 1)

export function ChromeWord({
  text = 'FLUX',
  shape: start = 'word',
  material = 'metal',
  pull = 0.6,
  theme = 'light',
  maxPixels = 700000,
  width = 320,
  height = 180,
  cycle = true,
  glow,
  onShapeChange,
  className = '',
}: Props) {
  const [shape, setShape] = useState<ChromeShape>(start)
  useEffect(() => setShape(start), [start])
  const dark = theme === 'dark'
  const canvas = useRef<HTMLCanvasElement>(null)
  // Where a press started, to tell a tap (change shape) from painting with a finger
  const press = useRef<{ x: number; y: number; at: number; moved: boolean } | null>(null)
  const knobs = useRef({ material, pull, dark })
  knobs.current = { material, pull, dark }

  const s = useRef({
    x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, // the hand, eased, and where it is
    on: 0, want: 0, // how present the hand is
    blink: 0, // 0 open, 1 shut
    grow: 0, // the shape coming in
    raf: 0, last: 0,
    field: null as Float32Array | null, fw: 0, fh: 0,
    tmp: null as HTMLCanvasElement | null,
    run: () => {},
  })

  useEffect(() => {
    const st = s.current
    const c = canvas.current
    if (!c) return
    // sharp, but never more than maxPixels to paint each frame (a big canvas on a Retina screen would stutter)
    const r = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(maxPixels / (width * height)))
    const w = Math.round(width * r), h = Math.round(height * r)
    c.width = w; c.height = h
    st.fw = w; st.fh = h
    st.tmp = st.tmp ?? document.createElement('canvas')
    st.tmp.width = w; st.tmp.height = h
    const u0 = Math.min(width / 320, height / 180)
    // Blur radius of each pass, px. Letters get less, so the holes in e, a and o stay open
    const rad = Math.max(2, Math.round((shape === 'word' || shape === 'hexbot' ? 4.5 : 7) * r * u0))
    const buf = new Float32Array(w * h)
    // the Bot: its body blurred once, and one blurred eye (see draw)
    let bodyF: Float32Array | null = null
    let eyeT: { eh: number; w: number; h: number; data: Float32Array } | null = null
    const out = c.getContext('2d')!
    const img = out.createImageData(w, h)
    let lut = new Uint8ClampedArray(0), lutKey = ''
    let live = true

    // The shape, white on black, into tmp; then blurred into the field
    const draw = () => {
      const g = st.tmp!.getContext('2d', { willReadFrequently: true })!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      const u = Math.min(w / 320, h / 180) // drawn for 320 × 180, scaled to the box
      if (shape === 'word') {
        let size = 130 * u
        const font = (px: number) => `800 ${px}px Inter, "SF Pro Display", system-ui, sans-serif`
        g.font = font(size)
        size = Math.min(size, (size * w * 0.84) / Math.max(1, g.measureText(text).width))
        g.font = font(size)
        g.textAlign = 'center'; g.textBaseline = 'middle'
        g.fillText(text, w / 2, h / 2 + size * 0.05)
      } else if (shape === 'hexbot') {
        // The Bot, hexagon body (the same outline as Bot.tsx), its two tall eyes cut out and looking toward the hand.
        // Blurring is linear: the blurred Bot = the blurred body minus a blurred eye where each eye is. So the body is
        // blurred once, one eye once (again only when it blinks), and each frame just takes the eye away at its place.
        const k = 160 * u / 100
        if (!bodyF) {
          const ox = w / 2 - 50 * k, oy = h / 2 - 50 * k
          g.save(); g.translate(ox, oy); g.scale(k, k); g.fill(new Path2D(HEX)); g.restore()
          const d = g.getImageData(0, 0, w, h).data
          bodyF = new Float32Array(w * h)
          for (let i = 0; i < w * h; i++) bodyF[i] = d[i * 4] / 255
          for (let n = 0; n < 3; n++) { box(bodyF, buf, w, h, rad, 1, w); box(buf, bodyF, h, w, rad, w, 1) }
        }
        const ew = 12 * k, eh = Math.max(2, Math.round(24 * k * (1 - 0.85 * st.blink)))
        if (!eyeT || eyeT.eh !== eh) {
          const P = rad * 3 + 2, tw = Math.ceil(ew) + P * 2, th = eh + P * 2
          const c = document.createElement('canvas'); c.width = tw; c.height = th
          const eg = c.getContext('2d', { willReadFrequently: true })!
          eg.fillStyle = '#fff'; eg.beginPath(); eg.roundRect(P, P, ew, eh, Math.min(ew, eh) / 2); eg.fill()
          const ed = eg.getImageData(0, 0, tw, th).data
          const t = new Float32Array(tw * th), tb = new Float32Array(tw * th)
          for (let i = 0; i < tw * th; i++) t[i] = ed[i * 4] / 255
          for (let n = 0; n < 3; n++) { box(t, tb, tw, th, rad, 1, tw); box(tb, t, th, tw, rad, tw, 1) }
          eyeT = { eh, w: tw, h: th, data: t }
        }
        const f = st.field && st.field.length === w * h ? st.field : new Float32Array(w * h)
        f.set(bodyF)
        const lx = (st.x - 0.5) * 22 * u, ly = (st.y - 0.5) * 16 * u
        for (const side of [-1, 1]) {
          const x0 = Math.round(w / 2 + side * 17 * k + lx - eyeT.w / 2), y0 = Math.round(h / 2 + ly - eyeT.h / 2)
          for (let y = 0; y < eyeT.h; y++) {
            const fy = y0 + y
            if (fy < 0 || fy >= h) continue
            for (let x = 0; x < eyeT.w; x++) {
              const fx = x0 + x
              if (fx < 0 || fx >= w) continue
              const i = fy * w + fx
              f[i] = Math.max(0, f[i] - eyeT.data[y * eyeT.w + x])
            }
          }
        }
        st.field = f
        return
      } else if (shape === 'asterisk') {
        // fat bars crossing at the centre: where they meet, the paint pools
        g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 30 * u
        for (let n = 0; n < 4; n++) {
          const a = (n / 4) * Math.PI + 0.2, c = Math.cos(a) * 62 * u, sn = Math.sin(a) * 62 * u
          g.beginPath(); g.moveTo(w / 2 - c, h / 2 - sn); g.lineTo(w / 2 + c, h / 2 + sn); g.stroke()
        }
      } else if (shape === 'flower') {
        // six round petals around a heart, overlapping so they run together
        for (let n = 0; n < 6; n++) {
          const a = (n / 6) * Math.PI * 2 - Math.PI / 2
          g.beginPath(); g.arc(w / 2 + Math.cos(a) * 40 * u, h / 2 + Math.sin(a) * 40 * u, 27 * u, 0, Math.PI * 2); g.fill()
        }
        g.beginPath(); g.arc(w / 2, h / 2, 26 * u, 0, Math.PI * 2); g.fill()
      } else {
        // three thick waves, close enough to touch where they swing toward each other
        g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 22 * u
        for (let j = 0; j < 3; j++) {
          g.beginPath()
          for (let x = -120; x <= 120; x += 4) {
            const y = (j - 1) * 34 + Math.sin(x / 26 + j * 1.3) * 13
            if (x === -120) g.moveTo(w / 2 + x * u, h / 2 + y * u); else g.lineTo(w / 2 + x * u, h / 2 + y * u)
          }
          g.stroke()
        }
      }
      // Blur: a box blur across and down, three times over
      const d = g.getImageData(0, 0, w, h).data
      const f = st.field && st.field.length === w * h ? st.field : new Float32Array(w * h)
      for (let i = 0; i < w * h; i++) f[i] = d[i * 4] / 255
      for (let n = 0; n < 3; n++) { box(f, buf, w, h, rad, 1, w); box(buf, f, h, w, rad, w, 1) }
      st.field = f
    }

    const paint = () => {
      const { material: mat, pull: hot, dark: dk } = knobs.current
      const key = mat + dk
      if (key !== lutKey) { lut = table(PALETTES[mat] ?? PALETTES.metal, mat !== 'metal'); lutKey = key }
      const f = st.field!, d = img.data
      const hx = st.x * w, hy = st.y * h, on = st.on, g = st.grow
      const u = Math.min(w / r / 320, h / r / 180)
      // the cursor cools the field toward its middle: the cores open into rings and the strokes thin, like melting
      const Rc = (60 + hot * 50) * r * u * 1.2, Rc2 = Rc * Rc, amt = on * (0.35 + hot * 0.55)
      // how far from the cursor the painting shows; outside it the shape is flat grey
      const Rr = (95 + hot * 55) * r * u * 1.2, Rr2 = Rr * Rr
      const grey = dk ? REST_DARK : REST
      for (let y = 0, i = 0; y < h; y++) {
        const dy2 = (y - hy) * (y - hy)
        for (let x = 0; x < w; x++, i++) {
          let v = f[i] * g
          const dx2 = (x - hx) * (x - hx)
          let m = 0
          if (on > 0.002) {
            const qc = (dx2 + dy2) / Rc2
            // the same falloff as the reference's radial multiply: full at the middle, 60% at 0.45 of the way, none at the edge
            if (qc < 1) { const rr = Math.sqrt(qc); v *= 1 - amt * (rr < 0.45 ? 1 - 0.4 * (rr / 0.45) : 0.6 * (1 - (rr - 0.45) / 0.55)) }
            const q = (dx2 + dy2) / Rr2
            if (q < 1) { const t = 1 - q; m = on * t * t * (3 - 2 * t) }
          }
          const fi = Math.min(255, Math.max(0, Math.round(f[i] * g * 255))), vi = Math.min(255, Math.max(0, Math.round(v * 255)))
          const ga = GREY_A[fi], o = i * 4
          if (m <= 0) { d[o] = grey[0]; d[o + 1] = grey[1]; d[o + 2] = grey[2]; d[o + 3] = ga; continue }
          const k = 1 - m, li = vi * 4
          d[o] = grey[0] * k + lut[li] * m
          d[o + 1] = grey[1] * k + lut[li + 1] * m
          d[o + 2] = grey[2] * k + lut[li + 2] * m
          d[o + 3] = ga * k + lut[li + 3] * m
        }
      }
      out.putImageData(img, 0, 0)
    }

    // The loop runs only while something moves
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - st.last) / 1000 || 1 / 60)
      st.last = now
      const still = calm()
      const e = still ? 1 : 1 - Math.pow(0.0015, dt)
      st.x += (st.tx - st.x) * e; st.y += (st.ty - st.y) * e
      st.on += (st.want - st.on) * (still ? 1 : 1 - Math.pow(0.02, dt))
      st.grow = still ? 1 : Math.min(1, st.grow + dt / 0.7)
      if (st.blink > 0) st.blink = Math.max(0, st.blink - dt / 0.22)
      if (shape === 'hexbot') draw() // the eyes move
      paint()
      const moving = st.grow < 1 || st.blink > 0 || Math.abs(st.want - st.on) > 0.003 || Math.abs(st.tx - st.x) > 0.001 || Math.abs(st.ty - st.y) > 0.001
      if (!moving && st.want === 0) st.on = 0
      st.raf = moving ? requestAnimationFrame(frame) : 0
    }
    st.run = () => { if (!st.raf && live) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) } }

    st.grow = 0
    if (glow) { st.tx = st.x = glow.x; st.ty = st.y = glow.y; st.want = 1 }
    const go = () => { if (!live) return; draw(); st.run() }
    // The word waits for its font, or the first frame draws the fallback
    if (shape === 'word' && document.fonts) document.fonts.load('800 100px Inter').then(go, go)
    else go()
    return () => { live = false; cancelAnimationFrame(st.raf); st.raf = 0 }
  }, [shape, text, width, height, maxPixels])

  // Material, pull or theme changed: repaint once
  useEffect(() => { s.current.run() }, [material, pull, theme])

  const aim = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect()
    s.current.tx = (e.clientX - b.left) / b.width
    s.current.ty = (e.clientY - b.top) / b.height
  }

  return (
    <div
      className={`relative select-none ${cycle ? 'cursor-pointer' : ''} ${className}`}
      // touch-action none: a finger painting on it stays on it, instead of scrolling the page
      style={{ width, height, touchAction: 'none', WebkitTapHighlightColor: 'transparent' }}
      onPointerEnter={(e) => { aim(e); const st = s.current; st.x = st.tx; st.y = st.ty; st.want = 1; st.run() }}
      onPointerMove={(e) => { const p = press.current; if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) p.moved = true; aim(e); s.current.want = 1; s.current.run() }}
      onPointerLeave={() => { const st = s.current; st.want = glow ? 1 : 0; if (glow) { st.tx = glow.x; st.ty = glow.y }; if (shape === 'hexbot' && !calm()) st.blink = 1; st.run() }}
      onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY, at: performance.now(), moved: false } }}
      onPointerUp={(e) => { const p = press.current; if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) p.moved = true }}
      // Only a quick tap changes the shape: painting with a finger and lifting it doesn't
      onClick={cycle ? () => { const p = press.current; press.current = null; if (p && (p.moved || performance.now() - p.at > 350)) return; const n = SHAPES[(SHAPES.indexOf(shape) + 1) % SHAPES.length]; setShape(n); onShapeChange?.(n) } : undefined}
      role={cycle ? 'button' : 'img'}
      aria-label={shape === 'word' ? text : shape === 'hexbot' ? 'The StackD Bot' : shape}
    >
      <canvas ref={canvas} aria-hidden className="block" style={{ width, height }} />
    </div>
  )
}
