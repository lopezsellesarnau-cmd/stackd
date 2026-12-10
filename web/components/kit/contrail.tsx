'use client'

import { useEffect, useRef } from 'react'

/**
 * Contrail · StackD Kit
 * The cursor leaves a trail of code behind it, like the line a plane draws across the sky: rows of small coloured
 * blocks, each with a bit of code, stacked into a staircase along your path. The trail is pulled like a rope tied to
 * the cursor's tail, so it only ever appears where you have already been. Each row unrolls backwards, and about a
 * second later its blocks flicker to random characters and fold shut, the oldest first.
 *
 * The text sits on a fixed grid (a monospace column and a row), so the blocks line up like a terminal. One canvas,
 * pointer-events off: it never gets in the way of what is under it, and it sleeps when nothing moves. With `arrow`,
 * a large arrow takes the cursor's place and points the way you move. On a phone there is no arrow: your finger draws
 * the trail, and a flick keeps gliding after you let go. Respects reduced motion
 * (the blocks just appear and fade).
 */

/** A bar colour and the colour of the code written on it */
export type ContrailColor = [bar: string, text: string]

type Props = {
  /** The lines of code the trail is written with. Each row gets one, repeated along the row. */
  lines?: string[]
  /** The bar and text colour pairs, used in turn. */
  colors?: ContrailColor[]
  /** Font size of the code, px. A little smaller in narrow boxes. Default 15. */
  size?: number
  /** How long a block stays before it folds shut, ms. Default 800 (the whole trail is gone in just over a second). */
  life?: number
  /** Draw a large arrow in place of the cursor, turned the way you move. Default false. */
  arrow?: boolean
  /** Draw the trail by itself (strokes across the box) until someone moves over it. Default false. */
  autoplay?: boolean
  /** Over the whole page (fixed) instead of filling its parent (give the parent position: relative). Default false. */
  page?: boolean
  /** On a touch screen, a finger dragged over it always draws and doesn't scroll the page. For a box made to play
   *  with. Without it, sideways swipes draw and swipes up or down scroll as usual. Default false. */
  draw?: boolean
  /** The arrow's colour: black on light, white on dark. Default 'light'. */
  theme?: 'light' | 'dark'
  className?: string
}

const LINES = [
  'field = curl(noise(p * 0.8, t))',
  'hue = (time * 20.0) % 360.0',
  'z = fbm(vec3(uv, t) * 0.01)',
  'pos += (target - pos) * 0.08',
  'warp += noise(p * 4.0) * 0.02',
  'for (let i = 0; i < 255; i++)',
  'w, h = img.size',
  'sample(x: int, y: int)',
  'update(dt) [x][y]',
  'next = base.copy()',
  '# map 0..255 to 0..1',
  'vel *= 0.92',
  'drift = sin(time) * amp',
  'return mix(a, b, t)',
  'const k = 1 / (1 + d * d)',
]

const COLORS: ContrailColor[] = [
  ['#2BB3FF', '#1A1270'],
  ['#FF6B35', '#21105E'],
  ['#C8B6F7', '#3D2BD9'],
  ['#5CF27A', '#2A2A9C'],
  ['#F2443A', '#FFE3DC'],
  ['#1F6B3E', '#8CF5A0'],
  ['#4B3BD6', '#FFB08F'],
]

const GLYPHS = '#%&*+=<>/\\[]{}01234567890xyz'
const TYPE = 7 // ms per character as a row unrolls
const POP = 130 // ms for a block to pop open
const FOLD = 220 // ms for a block to break up and fold shut
const DART = 46 // length of the arrow, px

// A number in [0, 1) that is always the same for the same n
const hash = (n: number) => {
  let x = Math.imul(n | 0, 374761393) + 668265263
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
const backOut = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)

// A row: its line of code (with a space before it repeats), cut into small blocks, where it starts, and how many
// characters it runs back behind the cursor
type Row = { text: string; parts: { off: number; len: number }[]; phase: number; tone: number; run: number }
// A block: lo..hi is what shows now, wantLo..wantHi what it is opening to (characters, from its start)
type Block = { row: number; start: number; text: string; pair: ContrailColor; born: number; die: number; lo: number; hi: number; wantLo: number; wantHi: number }

export function Contrail({ lines = LINES, colors = COLORS, size = 15, life = 800, arrow = false, autoplay = false, page = false, draw = false, theme = 'light', className }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const dart = useRef<SVGSVGElement>(null)
  // the latest props, read by the loop without restarting it
  const opts = useRef({ lines, colors, size, life, autoplay })
  opts.current = { lines, colors, size, life, autoplay }

  useEffect(() => {
    const el = box.current
    const canvas = cvs.current
    if (!el || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0, h = 0, dpr = 1, cw = 9, lh = 19, fontPx = 15
    const rows = new Map<number, Row>()
    const blocks = new Map<string, Block>()
    const font = () => `${fontPx}px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
    const measure = () => {
      fontPx = Math.round(opts.current.size * Math.min(1, Math.max(0.8, w / 700)))
      ctx.font = font()
      const was = cw
      cw = ctx.measureText('M').width
      lh = Math.round(fontPx * 1.26)
      // the grid moved: what is drawn no longer lines up
      if (Math.abs(was - cw) > 0.01) { rows.clear(); blocks.clear() }
    }
    const resize = () => {
      const r = el.getBoundingClientRect()
      w = r.width; h = r.height; dpr = Math.min(2, devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      measure()
    }

    const rowOf = (i: number): Row => {
      let row = rows.get(i)
      if (row) return row
      const ls = opts.current.lines.length ? opts.current.lines : LINES
      // rows next to each other never get the same line
      const n = ls.length, at = (i * (n % 7 ? 7 : 5)) % n
      const text = ls[(at + n) % n] + ' '
      // cut it into blocks of about 3 to 9 characters, between words, numbers and signs
      const bits = text.match(/\w+\s*|[^\w\s]+\s*|\s+/g) ?? [text]
      const parts: Row['parts'] = []
      let off = 0, len = 0
      bits.forEach((b, k) => {
        len += b.length
        if (len >= 3 + Math.floor(hash(i * 31 + off) * 6) || k === bits.length - 1) { parts.push({ off, len }); off += len; len = 0 }
      })
      row = { text, parts, phase: Math.floor(hash(i * 13 + 1) * text.length), tone: Math.floor(hash(i * 5 + 2) * 97), run: 14 + Math.floor(hash(i * 17 + 5) * 16) }
      rows.set(i, row)
      return row
    }

    // open the blocks of a row between two columns. `head` is the end nearest the cursor: the row unrolls away from it.
    // `some` leaves a few blocks out (the loose ones beside the trail)
    const paint = (ri: number, a: number, b: number, head: number, now: number, some = false) => {
      if (ri < 0 || ri * lh >= h) return
      const row = rowOf(ri)
      const L = row.text.length
      const cs = opts.current.colors.length ? opts.current.colors : COLORS
      for (let col = a; col <= b; ) {
        const k = (((col - row.phase) % L) + L) % L
        const j = row.parts.findIndex((p) => k >= p.off && k < p.off + p.len)
        const part = row.parts[j]
        const start = col - (k - part.off), end = start + part.len - 1
        const from = col - start, to = Math.min(b, end) - start
        col = end + 1
        if (some && hash(ri * 101 + start) > 0.5) continue
        const key = ri + ':' + start
        const was = blocks.get(key)
        if (was && now < was.die) {
          // already open: open it further if the cursor has gone further
          if (from < was.wantLo || to > was.wantHi) {
            was.wantLo = Math.min(from, was.wantLo); was.wantHi = Math.max(to, was.wantHi)
            was.die = Math.max(was.die, now + opts.current.life)
          }
          continue
        }
        const near = head >= start + to ? to : from
        const born = now + Math.abs(head - start - near) * TYPE
        blocks.set(key, {
          row: ri, start, text: row.text.slice(part.off, part.off + part.len), pair: cs[(row.tone + j * 3) % cs.length],
          born, die: born + opts.current.life * (0.9 + 0.25 * hash(ri * 7 + start)),
          lo: near, hi: near, wantLo: from, wantHi: to,
        })
      }
    }

    // the rope: `tail` is pulled along a fixed distance behind the cursor, and the trail is laid where the tail goes
    let tip: { x: number; y: number } | null = null
    const tail = { x: 0, y: 0, row: 0, col: 0, on: false }
    const pull = (x: number, y: number, now: number) => {
      const dx = x - tail.x, dy = y - tail.y, d = Math.hypot(dx, dy)
      const rope = arrow && !finger ? DART * 0.9 : lh * 1.4
      if (d <= rope) return
      const ux = dx / d, uy = dy / d
      tail.x = x - ux * rope; tail.y = y - uy * rope
      const ri = Math.floor(tail.y / lh), col = Math.floor(tail.x / cw)
      // the steeper the path, the shorter the rows: going up or down the trail stays a line, not a wide column
      const run = Math.round(rowOf(ri).run * (0.4 + 0.6 * Math.abs(ux)))
      if (!tail.on || ri !== tail.row) {
        // a new row: it runs back from the tail. Going straight up or down, it sits across the path instead
        const ahead = Math.round((run * (1 - Math.abs(ux))) / 2), back = run - ahead
        const a = ux >= 0 ? col - back : col - ahead, b = ux >= 0 ? col + ahead : col + back
        paint(ri, a, b, col, now)
      } else if (col !== tail.col) paint(ri, Math.min(col, tail.col), Math.max(col, tail.col), col, now)
      // going sideways the trail would be one row thin: loose blocks on the rows beside it, a bit further back
      if (Math.abs(ux) > 0.93 && (col !== tail.col || !tail.on)) {
        for (const s of [-1, 1]) {
          const c = col - Math.sign(ux) * (3 + Math.floor(hash(ri * 3 + s) * 6))
          paint(ri + s, c, c, c, now, true)
        }
      }
      tail.row = ri; tail.col = col; tail.on = true
    }
    const go = (x: number, y: number, now: number) => {
      if (!tip) { tip = { x, y }; tail.x = x; tail.y = y; tail.on = false }
      const fx = tip.x, fy = tip.y
      const n = Math.max(1, Math.ceil(Math.hypot(x - fx, y - fy) / 4))
      for (let i = 1; i <= n; i++) pull(fx + ((x - fx) * i) / n, fy + ((y - fy) * i) / n, now)
      tip = { x, y }
      wake()
    }
    const leave = () => { tip = null; wake() }
    let finger = matchMedia('(hover: none)').matches // the last one to move it was a finger (or it's a touch screen)
    let angle = -24 // of the arrow, degrees

    let lastUser = -1e9
    const local = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect()
      return { x: cx - r.left, y: cy - r.top, inside: cx >= r.left && cx < r.right && cy >= r.top && cy < r.bottom }
    }
    const onMove = (cx: number, cy: number) => {
      const p = local(cx, cy)
      if (!p.inside) { leave(); return }
      if (playing) { tip = null; playing = false }
      lastUser = performance.now()
      go(p.x, p.y, lastUser)
    }
    const onPointer = (e: PointerEvent) => { if (e.pointerType === 'touch') onFinger(e); else { finger = false; glide = null; onMove(e.clientX, e.clientY) } }
    const onLeave = () => { if (!finger) leave() }

    // a finger: it draws the trail itself (no arrow: a phone has no cursor), and a flick keeps gliding when it lifts.
    // A swipe up or down is left to the page's scroll, unless `draw`
    let touch: { id: number; x: number; y: number; on: boolean } | null = null
    let path: { x: number; y: number; t: number }[] = [] // the last moments of the finger, for its speed
    let glide: { vx: number; vy: number } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      if (!e.isPrimary) { touch = null; return } // a second finger: a pinch, not a drawing
      const p = local(e.clientX, e.clientY)
      touch = p.inside ? { id: e.pointerId, x: p.x, y: p.y, on: false } : null
    }
    const onFinger = (e: PointerEvent) => {
      if (!touch || e.pointerId !== touch.id) return
      const p = local(e.clientX, e.clientY), now = performance.now()
      if (!touch.on) {
        const dx = Math.abs(p.x - touch.x), dy = Math.abs(p.y - touch.y)
        if (Math.hypot(dx, dy) < 6) return
        if (!draw && dy > dx) { touch = null; return }
        touch.on = true; finger = true; playing = false; glide = null; tip = null; path = []
        go(touch.x, touch.y, now)
      }
      lastUser = now
      path.push({ x: p.x, y: p.y, t: now })
      while (path.length > 2 && now - path[0].t > 80) path.shift()
      go(p.x, p.y, now)
    }
    const onUp = (e: PointerEvent) => {
      if (!touch || e.pointerId !== touch.id) return
      const a = path[0], b = path[path.length - 1], now = performance.now()
      if (touch.on && e.type === 'pointerup' && !still && path.length > 1 && now - b.t < 60) {
        const t = Math.max(16, b.t - a.t), vx = (b.x - a.x) / t, vy = (b.y - a.y) / t
        const k = Math.min(1, 2.5 / Math.max(0.001, Math.hypot(vx, vy))) // a hard flick, but not out of sight at once
        glide = { vx: vx * k, vy: vy * k }
        wake()
      } else if (touch.on) leave()
      touch = null
    }

    // autoplay: strokes from low left to high right, each a little different
    let playing = false
    const play = (now: number) => {
      const t = now / 1000, k = Math.floor(t / 3.4), u = (t % 3.4) / 2.5
      if (u > 1) { if (playing) { playing = false; tip = null } return }
      const e = 0.5 - Math.cos(Math.PI * u) / 2
      const y0 = h * (0.7 + 0.2 * hash(k)), y1 = h * (0.1 + 0.25 * hash(k + 7))
      const x = -0.06 * w + 1.12 * w * e
      const y = y0 + (y1 - y0) * e + Math.sin(u * Math.PI * 2 + k) * h * 0.04
      if (!playing) { playing = true; tip = null }
      go(x, y, now)
    }

    let raf = 0, visible = true, before = 0
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame) }
    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(50, now - before)
      before = now
      if (opts.current.autoplay && now - lastUser > 2500) play(now)
      if (glide && tip) {
        // the flick goes on by itself, slower and slower, until it stops or leaves the box
        const x = tip.x + glide.vx * dt, y = tip.y + glide.vy * dt
        const slow = Math.exp(-dt / 280)
        glide.vx *= slow; glide.vy *= slow
        lastUser = now
        go(x, y, now)
        if (Math.hypot(glide.vx, glide.vy) < 0.06 || x < -40 || y < -40 || x > w + 40 || y > h + 40) { glide = null; tip = null }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = font()
      ctx.textBaseline = 'middle'
      blocks.forEach((p, key) => {
        const age = now - p.born
        if (age < 0) return
        // unroll towards what it is opening to
        const step = still ? 99 : dt / TYPE
        p.lo = Math.max(p.wantLo, p.lo - step); p.hi = Math.min(p.wantHi, p.hi + step)
        const lo = Math.ceil(p.lo), hi = Math.floor(p.hi)
        let s = still || age >= POP ? 1 : Math.max(0, backOut(age / POP))
        let alpha = 1, scramble = 0
        if (now > p.die) {
          const f = (now - p.die) / FOLD
          if (f >= 1) { blocks.delete(key); return }
          if (still) alpha = 1 - f
          else { s *= 1 - f * f * f; scramble = 0.25 + f * 0.75 }
        }
        const x0 = Math.round((p.start + lo) * cw), x1 = Math.round((p.start + hi + 1) * cw)
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(0, p.row * lh + lh / 2)
        ctx.scale(1, Math.max(0.001, s))
        ctx.fillStyle = p.pair[0]
        ctx.fillRect(x0, -lh / 2, x1 - x0, lh)
        ctx.fillStyle = p.pair[1]
        for (let i = lo; i <= hi; i++) {
          let ch = p.text[i]
          if (ch === ' ') continue
          // characters flicker as they are written, and all of them as the block breaks up
          const fresh = !still && age < POP
          if ((fresh && Math.random() < 0.4) || (scramble && Math.random() < scramble)) ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          ctx.fillText(ch, (p.start + i) * cw, 1)
        }
        ctx.restore()
      })
      // the arrow: its tip on the cursor, in line with the rope
      let turning = false
      if (dart.current) {
        if (tip) {
          const dx = tip.x - tail.x, dy = tip.y - tail.y
          if (tail.on && Math.hypot(dx, dy) > 8 && !still) {
            const d = (((Math.atan2(dy, dx) * 180) / Math.PI - angle + 540) % 360) - 180
            angle += d * (1 - Math.exp(-dt / 50))
            turning = Math.abs(d) > 0.5
          }
          dart.current.style.transform = `translate(${tip.x}px, ${tip.y}px) rotate(${angle}deg)`
        }
        dart.current.style.opacity = tip && !finger ? '1' : '0'
      }
      // (wake, not a plain request: autoplay may already have asked for this frame)
      if (blocks.size || turning || glide || opts.current.autoplay) wake()
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); wake() })
    ro.observe(el)
    document.fonts?.ready.then(() => { measure(); wake() })
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() })
    io.observe(el)
    addEventListener('pointermove', onPointer, { passive: true })
    addEventListener('pointerdown', onDown, { passive: true })
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    document.documentElement.addEventListener('pointerleave', onLeave)
    // with the arrow, the system cursor is hidden over the area
    const host = page ? document.documentElement : el.parentElement
    const was = host?.style.cursor ?? ''
    if (arrow && host) host.style.cursor = 'none'
    // what the page may still do with a finger over it: scroll up and down and zoom, or only zoom
    const wasTouch = host?.style.touchAction ?? ''
    if (host) host.style.touchAction = draw ? 'pinch-zoom' : 'pan-y pinch-zoom'
    wake()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      removeEventListener('pointermove', onPointer)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      if (host) { host.style.cursor = was; host.style.touchAction = wasTouch }
    }
  }, [arrow, page, draw])

  const ink = theme === 'dark' ? '#FFFFFF' : '#0A0A0A'
  return (
    <div ref={box} aria-hidden className={`pointer-events-none ${page ? 'fixed' : 'absolute'} inset-0 z-50 overflow-hidden ${className ?? ''}`}>
      <canvas ref={cvs} className="absolute left-0 top-0" />
      {arrow && (
        // a dart, its tip on the cursor, pointing the way it moves
        <svg ref={dart} width="1" height="1" className="absolute left-0 top-0 overflow-visible opacity-0" style={{ willChange: 'transform' }}>
          <path d={`M0 0 L${-DART} ${-DART * 0.5} L${-DART * 0.74} 0 L${-DART} ${DART * 0.5} Z`} strokeLinejoin="round" strokeWidth={3} stroke={ink} fill={ink} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.18))' }} />
        </svg>
      )}
    </div>
  )
}
