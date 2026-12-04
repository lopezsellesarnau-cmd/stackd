'use client'

import { useEffect, useRef } from 'react'

/**
 * Snow layer · StackD Kit
 * Snow over the whole page that settles on your interface. Mark any element with `data-snow` and the flakes that land
 * on its top edge build a soft drift there. Drag or scroll that element and its drift goes with it; move it fast or
 * shake it and the snow slides off and falls. The bottom of the page collects snow too.
 *
 * One canvas over the page, pointer-events off (it never gets in the way). It reads where the `data-snow` elements are
 * every frame, so it works with any component, moving or not. Respects reduced motion (a few still flakes, no fall).
 */

type Props = {
  /** How many flakes fall at once. Default 180. */
  amount?: number
  /** Wind, -1 (to the left) to 1. Default 0.15. */
  wind?: number
  /** Tallest a drift gets on a surface, px. Default 18. */
  depth?: number
  /** How fast the drifts build up: 1 is gentle, 3 builds in seconds (for demos). Default 2. */
  build?: number
  /** Collect snow on the bottom of the page. Default true. */
  ground?: boolean
  /** Flake colour. Default white with a soft shadow, so it shows on white cards too. */
  color?: string
  /** Pause it (everything stops). */
  paused?: boolean
  /** Snow falling. false: no new flakes, but the snow already lying stays. Default true. */
  falling?: boolean
  /** Change this number to sweep all the snow off (each drift slides off its edge and falls). */
  clear?: number
  /** Snow only inside the parent element (give it position: relative) instead of over the whole page: for a card or a
   *  demo. Only `data-snow` elements inside it collect snow, and its bottom is the ground. Default false. */
  contained?: boolean
  className?: string
}

// z: how near the flake is (0 far, 1 near). Far flakes are small, faint and slow, and fall behind everything without landing
type Flake = { x: number; y: number; r: number; z: number; vy: number; sway: number; phase: number; vx: number; loose: boolean; from?: Element }
// a drift: snow height per 3 px column along the top edge of one element
// base: how far below the element's top its edge is at each column (the rounded corners); cap: how much snow a column holds
type Pile = { el: Element; h: Float32Array; x: number; y: number; w: number; vx: number; vy: number; seen: number; inset: number; sweep: number; base: Float32Array; cap: Float32Array }

const STEP = 3

export function SnowLayer({ amount = 180, wind = 0.15, depth = 18, build = 2, ground = true, color = '#FFFFFF', paused = false, falling = true, clear = 0, contained = false, className = '' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sweepAll = useRef<() => void>(() => {})
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } sweepAll.current() }, [clear])
  const knobs = useRef({ amount, wind, depth, build, ground, color, paused, falling })
  knobs.current = { amount, wind, depth, build, ground, color, paused, falling }

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const g = c.getContext('2d')!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1
    const box = contained ? c.parentElement : null
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = box ? box.clientWidth : window.innerWidth; H = box ? box.clientHeight : window.innerHeight
      c.width = W * dpr; c.height = H * dpr
      c.style.width = W + 'px'; c.style.height = H + 'px'
    }
    size()
    window.addEventListener('resize', size)
    const ro = box ? new ResizeObserver(size) : null
    if (box) ro!.observe(box)

    const flakes: Flake[] = []
    const make = (top = false): Flake => {
      const z = Math.pow(Math.random(), 0.8)
      return {
        x: Math.random() * W, y: top ? -10 - Math.random() * 40 : Math.random() * H, z,
        r: 0.5 + z * 1.7, vy: 14 + z * 40 + Math.random() * 8, sway: 6 + z * 16 + Math.random() * 6, phase: Math.random() * 6.28, vx: 0, loose: false,
      }
    }
    for (let i = 0; i < knobs.current.amount; i++) flakes.push(make())
    const piles = new Map<Element, Pile>()
    let groundH = new Float32Array(Math.ceil(W / STEP) + 2)
    let groundSweep = -1
    // the ground's own bumps, so a deep layer isn't a straight line either
    let groundCap = new Float32Array(0)
    const groundShape = (n: number) => {
      groundCap = new Float32Array(n)
      for (let i = 0; i < n; i++) { const x = i / n; groundCap[i] = 0.82 + 0.1 * Math.sin(x * 19 + 1.3) + 0.06 * Math.sin(x * 47 + 0.4) + 0.04 * Math.sin(x * 91) }
    }
    groundShape(groundH.length)
    // Clear: every drift starts its sweep
    sweepAll.current = () => { for (const p of Array.from(piles.values())) p.sweep = 0; groundSweep = 0 }

    // the surfaces, where they are now (and how fast they move)
    const surfaces = (t: number) => {
      const els = (box ?? document).querySelectorAll('[data-snow]')
      // contained: places are measured from the box's corner
      const o = box ? box.getBoundingClientRect() : null
      for (const el of Array.from(els)) {
        const b = el.getBoundingClientRect()
        const r = o ? { left: b.left - o.left, top: b.top - o.top, width: b.width, height: b.height } : b
        let p = piles.get(el)
        if (!p) {
          const rad = radiusOf(el, r.width, r.height)
          p = { el, h: new Float32Array(Math.ceil(r.width / STEP) + 1), x: r.left, y: r.top, w: r.width, vx: 0, vy: 0, seen: t, inset: 0, sweep: -1, base: new Float32Array(0), cap: new Float32Array(0) }
          shape(p, rad)
          piles.set(el, p)
        }
        const dt = Math.max(1e-3, (t - p.seen) / 1000)
        // eased speed, so one jumpy frame doesn't throw the snow
        p.vx += ((r.left - p.x) / dt - p.vx) * 0.5; p.vy += ((r.top - p.y) / dt - p.vy) * 0.5
        p.x = r.left; p.y = r.top; p.seen = t
        if (Math.abs(r.width - p.w) > 1) { const h = new Float32Array(Math.ceil(r.width / STEP) + 1); h.set(p.h.subarray(0, Math.min(h.length, p.h.length))); p.h = h; p.w = r.width; shape(p, radiusOf(el, r.width, r.height)) }
      }
      for (const [el, p] of Array.from(piles)) if (!el.isConnected) { spill(p, 1); piles.delete(el) }
    }
    // snow leaves a drift as falling flakes (share of each column, 0..1)
    // The corner radius of the element, or of the card inside it (read again whenever its size changes: a component
    // can appear after the layer first sees its box, like a banner that shows a moment later)
    // (never more than half the height: a pill's 9999px radius is a half-circle at each end, not one big arc)
    const radiusOf = (el: Element, w: number, h: number) => {
      const cs = getComputedStyle(el), inner = el.firstElementChild ? getComputedStyle(el.firstElementChild) : null
      return Math.min(w / 2, h / 2, Math.max(parseFloat(cs.borderTopLeftRadius) || 0, inner ? parseFloat(inner.borderTopLeftRadius) || 0 : 0))
    }
    // The element's top edge, column by column (its rounded corners curve down), and how much snow each column can
    // hold: none where the corner is steep, most in the middle, with small natural bumps so a full drift isn't flat
    const shape = (p: Pile, rad: number) => {
      p.inset = rad
      const n = p.h.length, base = new Float32Array(n), cap = new Float32Array(n)
      let seed = (p.w * 13) | 0
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
      const bumps = Array.from({ length: 5 }, () => [rnd() * 6.28, 0.5 + rnd() * 1.5])
      for (let i = 0; i < n; i++) {
        const x = i * STEP, d = Math.min(x, p.w - x) // distance to the nearer side
        let slope = 0
        if (rad > 0 && d < rad) {
          const u = rad - d, yy = Math.sqrt(Math.max(0, rad * rad - u * u))
          base[i] = rad - yy
          slope = u / Math.max(1e-3, yy) // the curve's steepness there
        }
        const flat = Math.max(0, 1 - slope * 0.9) // snow doesn't hold on a steep curve
        const along = i / Math.max(1, n - 1)
        const dome = 0.72 + 0.28 * Math.sin(along * Math.PI)
        let bump = 0
        for (const [ph, f] of bumps) bump += Math.sin(along * Math.PI * 2 * f * 2 + ph)
        cap[i] = flat * dome * (0.88 + 0.06 * bump / 2.5)
      }
      p.base = base; p.cap = cap
    }

    // snow leaves a drift and falls straight down in a soft cascade (never thrown up), from where it was
    const spill = (p: Pile, share: number) => {
      for (let i = 0; i < p.h.length; i++) {
        const lose = p.h[i] * share
        if (lose < 0.25) continue
        p.h[i] -= lose
        const n = Math.min(4, Math.max(1, Math.round(lose * 1.2)))
        for (let k = 0; k < n; k++) {
          const f = make(); f.z = 0.8; f.r = 0.6 + Math.random() * 1.3
          f.x = p.x + i * STEP + (Math.random() - 0.5) * STEP; f.y = p.y - p.h[i] * Math.random()
          f.vx = p.vx * 0.08 + (Math.random() - 0.5) * 12; f.vy = 18 + Math.random() * 30; f.sway = 4 + Math.random() * 6
          f.loose = true; f.from = p.el
          flakes.push(f)
        }
      }
    }
    // a drift settles: a column can't stand much taller than its neighbours, and the edges let snow slide off
    const settle = (h: Float32Array, max: number, a = 0, b = h.length - 1, cap?: Float32Array, over?: (i: number, amount: number) => void) => {
      for (let i = 0; i < h.length; i++) if (i < a || i > b) h[i] = 0
      for (let i = a; i <= b; i++) {
        const m = cap ? max * cap[i] : max
        if (h[i] > m) {
          // too much for this spot: it runs to the lower neighbour, or falls off
          const extra = h[i] - m; h[i] = m
          const j = i > a && (i === b || h[i - 1] < h[i + 1]) ? i - 1 : i + 1
          if (j >= a && j <= b && cap && h[j] < max * cap[j]) h[j] += extra * 0.9
          else over?.(i, extra)
        }
        for (const j of [i - 1, i + 1]) {
          if (j < a || j > b) { if (h[i] > 1.5) h[i] -= 0.05; continue } // the edge: a little slides off
          const d = h[i] - h[j]
          if (d > 0.9) { const m = (d - 0.9) * 0.3; h[i] -= m; h[j] += m } // snow doesn't stand in spikes
        }
      }
    }
    // a landed flake spreads a little, so drifts grow as soft mounds
    const land = (h: Float32Array, i: number, r: number) => {
      const add = r * 0.9 * knobs.current.build
      for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j < h.length) h[j] += add * Math.exp(-(k * k) / 4) * 0.45 }
    }

    // a drift: its outline smoothed (a few passes of a small average), so it reads as soft snow
    const sm = { a: new Float32Array(0), b: new Float32Array(0) }
    const drawPile = (x0: number, y0: number, h: Float32Array, fill: string, base?: Float32Array) => {
      let any = false
      for (let i = 0; i < h.length; i++) if (h[i] > 0.3) { any = true; break }
      if (!any) return
      if (sm.a.length < h.length) { sm.a = new Float32Array(h.length); sm.b = new Float32Array(h.length) }
      let s0 = sm.a, s1 = sm.b
      s0.set(h)
      for (let n = 0; n < 3; n++) {
        for (let i = 0; i < h.length; i++) s1[i] = (s0[Math.max(0, i - 1)] + s0[i] * 2 + s0[Math.min(h.length - 1, i + 1)]) / 4
        const t = s0; s0 = s1; s1 = t
      }
      // the drift sits on the element's own edge: across the top, and down the rounded corners
      const by = (i: number) => y0 + (base ? base[i] : 0)
      g.beginPath()
      g.moveTo(x0, by(0))
      for (let i = 0; i < h.length; i++) {
        const x = x0 + i * STEP, y = by(i) - s0[i]
        if (i === 0) g.lineTo(x, y)
        else { const px = x0 + (i - 1) * STEP, py = by(i - 1) - s0[i - 1]; g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2) }
      }
      for (let i = h.length - 1; i >= 0; i--) g.lineTo(x0 + i * STEP, by(i) + 0.5)
      g.closePath()
      // snow is a little blue-grey at its foot and bright on top
      let top = 0
      for (let i = 0; i < h.length; i++) top = Math.max(top, s0[i])
      const shade = g.createLinearGradient(0, y0 - top, 0, y0 + 2)
      shade.addColorStop(0, fill); shade.addColorStop(0.55, fill); shade.addColorStop(1, '#DCE3EA')
      g.fillStyle = shade; g.fill()
    }

    let raf = 0, last = performance.now(), t0 = last
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const k = knobs.current
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (k.paused) return
      surfaces(now)
      const tt = (now - t0) / 1000
      // a fast or shaken surface loses its snow
      for (const p of Array.from(piles.values())) {
        // moving: a little snow slides off every frame, more the faster it goes (a cascade, not a burst)
        const sp = Math.hypot(p.vx, p.vy)
        if (sp > 60) spill(p, Math.min(0.12, (sp - 60) / 6000))
        // sweeping (Clear): a front runs left to right; snow behind it slides off the edge and falls
        if (p.sweep >= 0) {
          p.sweep += dt * 1.6
          const front = Math.floor(p.sweep * p.h.length)
          // the snow behind the front is pushed along and drops as a curtain at the front, mostly straight down
          let pushed = 0
          for (let i = 0; i < Math.min(front, p.h.length); i++) if (p.h[i] > 0.05) { const lose = Math.min(p.h[i], 1.2); p.h[i] -= lose; pushed += lose }
          const fx = p.x + Math.min(front, p.h.length - 1) * STEP
          for (let n = 0; n < Math.min(14, Math.round(pushed * 0.9)); n++) {
            const f = make(); f.z = 0.8; f.r = 0.6 + Math.random() * 1.2
            f.x = fx + (Math.random() - 0.5) * 10; f.y = p.y - Math.random() * 6
            f.vx = 6 + Math.random() * 14; f.vy = 35 + Math.random() * 45; f.sway = 3 + Math.random() * 4
            f.loose = true; f.from = p.el; flakes.push(f)
          }
          if (p.sweep > 1.6) p.sweep = -1
        }
        settle(p.h, k.depth, 0, p.h.length - 1, p.cap, (i, extra) => {
          if (extra < 0.3 || Math.random() > 0.5) return
          const f = make(); f.z = 0.8; f.r = 0.6 + Math.random(); f.x = p.x + i * STEP; f.y = p.y + p.base[i] - p.h[i]
          f.vx = (i < p.h.length / 2 ? -1 : 1) * (4 + Math.random() * 8); f.vy = 30 + Math.random() * 30; f.loose = true; f.from = p.el; flakes.push(f)
        })
      }
      if (k.ground) {
        if (groundH.length < Math.ceil(W / STEP) + 2) { const n = new Float32Array(Math.ceil(W / STEP) + 2); n.set(groundH); groundH = n; groundShape(n.length) }
        settle(groundH, k.depth * 2.2, 0, groundH.length - 1, groundCap)
        if (groundSweep >= 0) {
          groundSweep += dt * 1.2
          const front = Math.floor(groundSweep * groundH.length)
          for (let i = 0; i < Math.min(front, groundH.length); i++) groundH[i] = Math.max(0, groundH[i] - 2)
          if (groundSweep > 1.6) groundSweep = -1
        }
      }
      // keep the amount steady: loose flakes from spills come on top of it
      let falling = 0
      for (const f of flakes) if (!f.loose) falling++
      while (k.falling && falling < k.amount) { flakes.push(make(true)); falling++ }

      for (let n = flakes.length - 1; n >= 0; n--) {
        const f = flakes[n]
        if (!still) {
          f.vx += (k.wind * 40 - f.vx) * Math.min(1, dt * 1.5)
          f.x += (f.vx + Math.sin(tt * 1.3 + f.phase) * f.sway) * dt
          f.y += f.vy * dt
          if (f.vy < 30) f.vy += 60 * dt // spilled snow falls back into a fall
        }
        if (f.x < -10) f.x += W + 20
        else if (f.x > W + 10) f.x -= W + 20
        // landing: on a surface's top edge, or on the ground
        let gone = false
        for (const p of Array.from(piles.values())) {
          if (f.z < 0.45 && !f.loose) break // far flakes fall behind the interface
          if (f.from === p.el) continue // snow falling off a drift doesn't land back on it
          if (f.x < p.x || f.x > p.x + p.w) continue
          const i = Math.round((f.x - p.x) / STEP)
          if (!(p.cap[i] > 0.05)) continue // too steep here: it falls past the corner
          const top = p.y + (p.base[i] || 0) - (p.h[i] || 0)
          if (f.y >= top - 1 && f.y <= top + Math.max(6, f.vy * dt + 3) && f.vy > 0) { land(p.h, i, f.r); gone = true; break }
        }
        if (!gone && k.ground && f.z >= 0.3 && f.y >= H - (groundH[Math.round(f.x / STEP)] || 0)) { land(groundH, Math.round(f.x / STEP), f.r); gone = true }
        if (!gone && f.y > H + 20) gone = true
        if (gone) { flakes.splice(n, 1) }
      }

      // draw: flakes, then the drifts
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      g.shadowColor = 'rgba(20,19,16,0.18)'; g.shadowOffsetY = 0.5
      g.fillStyle = k.color
      for (const f of flakes) {
        g.globalAlpha = 0.4 + f.z * 0.6
        g.shadowBlur = 0.5 + f.z * 2 // near flakes are a little soft at the edge
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, Math.PI * 2); g.fill()
      }
      g.globalAlpha = 1
      g.shadowColor = 'rgba(20,19,16,0.22)'; g.shadowBlur = 4; g.shadowOffsetY = 1
      for (const p of Array.from(piles.values())) drawPile(p.x, p.y + 0.5, p.h, k.color, p.base)
      if (k.ground) drawPile(0, H + 1, groundH, k.color)
      g.shadowBlur = 0
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); ro?.disconnect() }
  }, [])

  return <canvas ref={canvas} aria-hidden className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 z-[60] ${className}`} />
}
