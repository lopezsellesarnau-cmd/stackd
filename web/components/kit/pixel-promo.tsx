'use client'

import { useEffect, useRef } from 'react'

/**
 * Pixel promo · StackD Kit
 * A discount badge built from pixels, each one filled with halftone dots like old print.
 * The ticket sweeps in, then the figure scans in row by row as its dots grow. Point at it and a
 * halftone lens follows you: dots swell, and the black around them shows its grain. Click to build it again.
 *
 * One canvas, drawn only while something moves and only on screen.
 * React + Tailwind, no other dependencies. Respects reduced motion.
 */

type Props = {
  /** What the badge says. Digits and - + % $ € . (other characters are left blank). */
  text?: string
  /** One pixel, in px. */
  cell?: number
  /** Halftone dots across one pixel. */
  dots?: number
  theme?: 'light' | 'dark'
  className?: string
}

// 5×7 glyphs. X = a halftone pixel, S = a solid one.
const FONT: Record<string, string[]> = {
  '0': ['.XXX.', 'X...X', 'X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
  '1': ['..X..', '.XX..', '..X..', '..X..', '..X..', '..X..', '.XXX.'],
  '2': ['.XXX.', 'X...X', '....X', '...X.', '..X..', '.X...', 'XXXXX'],
  '3': ['XXXX.', '....X', '....X', '.XXX.', '....X', '....X', 'XXXX.'],
  '4': ['...X.', '..XX.', '.X.X.', 'X..X.', 'XXXXX', '...X.', '...X.'],
  '5': ['XXXXX', 'X....', 'XXXX.', '....X', '....X', 'X...X', '.XXX.'],
  '6': ['..XX.', '.X...', 'X....', 'XXXX.', 'X...X', 'X...X', '.XXX.'],
  '7': ['XXXXX', '....X', '...X.', '..X..', '.X...', '.X...', '.X...'],
  '8': ['.XXX.', 'X...X', 'X...X', '.XXX.', 'X...X', 'X...X', '.XXX.'],
  '9': ['.XXX.', 'X...X', 'X...X', '.XXXX', '....X', '...X.', '.XX..'],
  '%': ['S....', '....X', '...X.', '..X..', '.X...', 'X....', '....S'],
  '-': ['.....', '.....', '.....', '.XXXX', '.....', '.....', '.....'],
  '+': ['.....', '..X..', '..X..', 'XXXXX', '..X..', '..X..', '.....'],
  '$': ['..X..', '.XXXX', 'X.X..', '.XXX.', '..X.X', 'XXXX.', '..X..'],
  '€': ['..XXX', '.X...', 'XXXX.', '.X...', 'XXXX.', '.X...', '..XXX'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.....', '..S..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
}
const GW = 5, GH = 7, PAD_X = 4, PAD_Y = 3
const THEMES = { light: { body: '#141310', dot: '#F2F0EC' }, dark: { body: '#F2F0EC', dot: '#141310' } }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const back = (k: number) => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2 } // ease out with a little overshoot

type Cell = { x: number; y: number; tone: number; solid: boolean; at: number } // at: ms after start when it appears

function layout(text: string) {
  const chars = Array.from(text)
  const cols = chars.length * (GW + 1) - 1 + PAD_X * 2, rows = GH + PAD_Y * 2
  // the ticket: a block with stepped ends and two bites out of the edge, as on a printed coupon
  const body: Cell[] = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const e = Math.min(y, rows - 1 - y) // rows from the top or bottom edge
      const inset = e === 0 ? 2 : e === 1 ? 1 : 0
      if (x < inset || x > cols - 1 - inset) continue
      if ((y === 0 && x === 4) || (y === rows - 1 && x === 5)) continue
      body.push({ x, y, tone: 0, solid: false, at: x * 9 + Math.abs(y - rows / 2) * 6 })
    }
  const on = (g: string[], gx: number, gy: number) => gx >= 0 && gy >= 0 && gx < GW && gy < GH && g[gy][gx] !== '.'
  const ink: Cell[] = []
  chars.forEach((ch, i) => {
    const g = FONT[ch] ?? FONT[' ']
    for (let gy = 0; gy < GH; gy++)
      for (let gx = 0; gx < GW; gx++) {
        if (!on(g, gx, gy)) continue
        // lit from the top: the top edge brightest, the sides a little less, the inside dim
        const tone = !on(g, gx, gy - 1) ? 1 : !on(g, gx - 1, gy) || !on(g, gx + 1, gy) ? 0.62 : 0.3
        const x = PAD_X + i * (GW + 1) + gx, y = PAD_Y + gy
        ink.push({ x, y, tone, solid: g[gy][gx] === 'S', at: 260 + gy * 70 + x * 7 })
      }
  })
  return { cols, rows, body, ink }
}

export function PixelPromo({ text = '-30%', cell = 16, dots = 5, theme = 'light', className = '' }: Props) {
  const cv = useRef<HTMLCanvasElement>(null)
  const replay = useRef<() => void>(() => {})
  const { cols, rows } = layout(text)
  const W = cols * cell, H = rows * cell

  useEffect(() => {
    const canvas = cv.current
    if (!canvas) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    const g = canvas.getContext('2d')!
    g.scale(dpr, dpr)
    const { body, ink } = layout(text)
    const c = THEMES[theme]
    const end = Math.max(...ink.map((p) => p.at), 0) + 700
    const step = cell / dots

    let start = still ? -1e9 : performance.now()
    let raf = 0, seen = false
    // the lens: where it is, where it's going, and how strong it is (0 when the pointer is away)
    const lens = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, k: 0, tk: 0 }

    const draw = (now: number) => {
      const t = now - start
      g.clearRect(0, 0, W, H)
      const R = cell * 3.2
      const near = (cx: number, cy: number) => (lens.k < 0.01 ? 0 : lens.k * Math.max(0, 1 - Math.hypot(cx - lens.x, cy - lens.y) / R) ** 2)

      // the ticket: each pixel pops in from its centre
      g.fillStyle = c.body
      for (const p of body) {
        const k = clamp((t - p.at) / 260, 0, 1)
        if (!k) continue
        const s = cell * clamp(back(k), 0, 1.15), o = (cell - s) / 2
        g.fillRect(p.x * cell + o, p.y * cell + o, s + 0.5, s + 0.5) // +0.5 so neighbours don't show hairlines
      }

      // the dots: the figure, plus the grain the lens brings out of the black
      g.fillStyle = c.dot
      g.beginPath()
      const dotsIn = (px: number, py: number, size: number) => {
        for (let j = 0; j < dots; j++)
          for (let i = 0; i < dots; i++) {
            const cx = px * cell + (i + 0.5) * step, cy = py * cell + (j + 0.5) * step
            const r = clamp(size + near(cx, cy) * 0.55, 0, 0.62) * step
            if (r < 0.25) continue
            g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2)
          }
      }
      const lit = new Set<number>()
      for (const p of ink) {
        lit.add(p.y * cols + p.x)
        const k = clamp((t - p.at) / 420, 0, 1)
        if (!k) continue
        if (p.solid) {
          const s = cell * clamp(back(k), 0, 1.15), o = (cell - s) / 2
          g.rect(p.x * cell + o, p.y * cell + o, s, s)
        } else dotsIn(p.x, p.y, (0.1 + 0.44 * p.tone) * back(k))
      }
      if (lens.k > 0.01 && t > 300)
        for (const p of body)
          if (!lit.has(p.y * cols + p.x) && Math.hypot((p.x + 0.5) * cell - lens.x, (p.y + 0.5) * cell - lens.y) < R + cell) dotsIn(p.x, p.y, -0.12)
      g.fill()
    }

    const tick = (now: number) => {
      raf = 0
      // the lens follows with a little lag, and fades in and out
      lens.x += (lens.tx - lens.x) * 0.22; lens.y += (lens.ty - lens.y) * 0.22
      lens.k += (lens.tk - lens.k) * 0.14
      draw(now)
      const moving = now - start < end || Math.abs(lens.tk - lens.k) > 0.005 || Math.hypot(lens.tx - lens.x, lens.ty - lens.y) > 0.3
      if (moving && seen) raf = requestAnimationFrame(tick)
    }
    const wake = () => { if (!raf && seen) raf = requestAnimationFrame(tick) }

    // the pointer in the badge's own units, even when it's scaled
    const at = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
    const move = (e: PointerEvent) => { if (still) return; const p = at(e); lens.tx = p.x; lens.ty = p.y; if (!lens.tk) { lens.x = p.x; lens.y = p.y } lens.tk = 1; wake() }
    const leave = () => { lens.tk = 0; wake() }
    replay.current = () => { if (still) return; start = performance.now(); wake() }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)

    // it builds itself the first time it comes into view, and only draws while on screen
    let first = true
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && first) { first = false; if (!still) start = performance.now() }
      if (seen) wake()
    })
    io.observe(canvas)
    draw(performance.now())
    return () => { io.disconnect(); cancelAnimationFrame(raf); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave) }
  }, [text, cell, dots, theme, W, H, cols])

  return (
    <canvas
      ref={cv}
      role="img"
      aria-label={text}
      onClick={() => replay.current()}
      className={`block max-w-full cursor-pointer select-none ${className}`}
      style={{ width: W, aspectRatio: `${W} / ${H}`, touchAction: 'manipulation' }}
    />
  )
}
