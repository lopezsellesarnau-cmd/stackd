'use client'

import { useEffect, useRef } from 'react'

// Pulse pill: a small black pill with a heart monitor inside. A flat line with sharp beats, slow and small
// while all is calm. A new error is one big beat; a spike makes it race, slowing back down as it passes; all
// clear slows it into a steady green line. On an event the pill grows (spring, light on the edge) to show the
// count big and the error, then shrinks back. It anchors at its top right corner.
//
//   <PulsePill rate={2} event={{ kind: 'new', count: 1, title: 'TypeError', detail: 'checkout.tsx in CartTotal', project: 'web' }} eventKey={1} open />

export type PulseEvent =
  | { kind: 'new'; count: number; title: string; detail?: string; project?: string }
  | { kind: 'spike'; rate: number; times?: number; title?: string; detail?: string; project?: string }
  | { kind: 'clear'; today?: number }

type Beat = { t: number; a: number; k: number }

const WIN = 3.2
const SHAPE: [number, number][] = [[0, 0], [0.03, 0], [0.06, 0.12], [0.09, 0], [0.12, 0], [0.135, -0.16], [0.15, 1], [0.17, -0.32], [0.19, 0], [0.26, 0], [0.32, 0.24], [0.38, 0]]
const SMALL = { w: 60, h: 18 }
const OPEN = { w: 246, h: 118 }
const R = 22 // room for the glow
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif'

// reduced motion: the pill opens and closes without the spring and doesn't kick on each beat
const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const outC = (x: number) => 1 - (1 - clamp(x)) ** 3
const io = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x))
const spring = (x: number) => { x = clamp(x); return 1 - Math.exp(-6 * x) * Math.cos(10 * x) }
const mix = (a: number[], b: number[], g: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * g)).join(',')})`
const RED = [255, 69, 58], GREEN = [52, 199, 89], GREY = [138, 138, 134]

class Heart {
  beats: Beat[] = []
  rate = 0
  newAt = -99
  spikeAt = -99
  clearAt = -99 // below 0: not cleared, so the heart keeps beating
  get base() { return 1.2 / (1 + 0.35 * Math.log2(1 + this.rate)) }
  get baseAmp() { return Math.min(0.8, 0.45 + 0.07 * Math.log2(1 + this.rate)) }
  interval(t: number) {
    let i = this.base
    const ds = t - this.spikeAt, dn = t - this.newAt, dc = t - this.clearAt
    if (ds >= 0 && ds < 4.5) i = Math.min(i, 0.34 + 0.8 * (ds / 4.5) ** 2)
    if (dn >= 0 && dn < 1.6) i = Math.min(i, 0.62)
    if (this.clearAt > 0 && dc >= 0) i *= 1 + dc * 0.9
    return i
  }
  amp(t: number) {
    let a = this.baseAmp
    const ds = t - this.spikeAt, dn = t - this.newAt, dc = t - this.clearAt
    if (ds >= 0 && ds < 5) a = Math.max(a, 1 - 0.45 * ds / 5)
    if (dn >= 0 && dn < 5) a = Math.max(a, 0.95 * Math.exp(-dn * 1.1))
    if (this.clearAt > 0 && dc >= 0) a *= Math.max(0, 1 - dc / 2.2)
    return a
  }
  beat(t: number) { this.beats.push({ t, a: this.amp(t), k: Math.min(1, this.interval(t) / 0.46) }) }
  advance(now: number) {
    if ((this.beats.at(-1)?.t ?? -99) < now - WIN) {
      this.beats = []
      const i = this.base
      for (let t = now - 0.55; t > now - WIN - 1; t -= i) this.beats.unshift({ t, a: this.baseAmp, k: Math.min(1, i / 0.46) })
    }
    for (let l = this.beats.at(-1); l && l.t + this.interval(l.t) <= now; l = this.beats.at(-1)) this.beat(l.t + this.interval(l.t))
    this.beats = this.beats.filter((b) => b.t >= now - WIN - 1)
  }
  kick(now: number, spike: boolean) {
    this.advance(now)
    this.clearAt = -99
    if (spike) this.spikeAt = now
    else this.newAt = now
    this.beats = this.beats.filter((b) => b.t <= now - 0.25)
    this.beat(now)
  }
  calm(now: number) { this.advance(now); this.clearAt = now }
  green(now: number) { return io((now - this.clearAt - 0.3) / 1.4) }
  thump(now: number) {
    let last: Beat | undefined
    for (const b of this.beats) if (b.t + 0.15 * b.k <= now) last = b
    if (!last) return 0
    const d = now - (last.t + 0.15 * last.k)
    return d < 0.25 ? last.a * Math.sin(Math.PI * d / 0.25) : 0
  }
}

function trace(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, beats: Beat[], now: number, width: number, pen: number, color: string, flat = false) {
  const pts: [number, number][] = [[now - WIN, 0]]
  if (!flat) for (const b of beats) if (b.t <= now && b.t > now - WIN - 0.5) for (const [dx, v] of SHAPE) pts.push([b.t + dx * b.k, v * b.a])
  let all = pts.filter(([t]) => t >= now - WIN).sort((p, q) => p[0] - q[0])
  const next = all.find(([t]) => t > now)
  all = all.filter(([t]) => t <= now)
  const prev = all.at(-1)
  all.push(prev && next ? [now, prev[1] + (next[1] - prev[1]) * (now - prev[0]) / (next[0] - prev[0])] : [now, 0])
  const base = y + h * 0.66, hh = h * 0.62
  const xy = all.map(([t, v]) => [x + ((t - (now - WIN)) / WIN) * w, base - v * hh])
  const g = ctx.createLinearGradient(x, 0, x + w * 0.35, 0)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, color)
  ctx.save()
  ctx.beginPath()
  xy.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
  ctx.strokeStyle = g; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke()
  const [tx, ty] = xy.at(-1)!
  ctx.shadowColor = color; ctx.shadowBlur = pen * 3
  ctx.fillStyle = color
  ctx.beginPath(); ctx.arc(tx, ty, pen, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, h / 2))
}

export function PulsePill({
  rate = 1,
  event,
  eventKey,
  open = false,
  mood = 'beating',
  onClick,
}: {
  rate?: number
  event?: PulseEvent
  eventKey?: string | number // change it to land a new event
  open?: boolean
  mood?: 'beating' | 'clear' | 'off' // at rest: red beats, a steady green line, or grey
  onClick?: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const st = useRef({ heart: new Heart(), inAt: -10, outAt: null as number | null, swapAt: -10, open: false, event, mood, visible: true })
  st.current.event = event
  st.current.mood = mood
  st.current.heart.rate = rate

  // an event lands: the heart jumps (or calms) right now
  useEffect(() => {
    if (eventKey === undefined || !event) return
    const s = st.current, now = performance.now() / 1000
    if (event.kind === 'clear') s.heart.calm(now)
    else s.heart.kick(now, event.kind === 'spike')
    if (s.open) s.swapAt = now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventKey])

  // back to beating after an all clear: the heart starts again
  useEffect(() => {
    if (mood === 'beating' && !st.current.open) st.current.heart.clearAt = -99
  }, [mood])

  useEffect(() => {
    const s = st.current, now = performance.now() / 1000
    if (open && !s.open) { s.inAt = now; s.outAt = null }
    if (!open && s.open) s.outAt = now
    s.open = open
  }, [open])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')!
    const W = OPEN.w + 2 * R, H = OPEN.h + 40
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    el.width = W * dpr; el.height = H * dpr
    // only draw while it's on screen and the tab is visible; nothing runs otherwise
    const ob = new IntersectionObserver(([e]) => { st.current.visible = e.isIntersecting })
    ob.observe(el)
    let raf = 0, last = 0
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame)
      const s = st.current
      if (!s.visible || document.hidden) return
      const t = ms / 1000
      const busy = s.open || (s.outAt !== null && t - s.outAt < 0.6)
      if (!busy && t - last < 1 / 30) return // at rest, 30 fps is plenty for the small pill
      last = t
      s.heart.advance(t)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const p = still() ? (s.open ? 1 : 0) : s.outAt !== null ? spring((s.outAt - s.inAt - 0.25) / 0.9) * (1 - io((t - s.outAt) / 0.5)) : s.open ? spring((t - s.inAt - 0.25) / 0.9) : 0
      const thump = still() ? 0 : s.heart.thump(t)
      const sc = 1 + 0.05 * thump * (1 - p * 0.6)
      const w = (SMALL.w + p * (OPEN.w - SMALL.w)) * sc, h = (SMALL.h + p * (OPEN.h - SMALL.h)) * sc
      const x = W - R - w, y = 0
      const ev = s.event
      const isClear = ev?.kind === 'clear'
      const g = s.heart.clearAt > 0 ? s.heart.green(t) : 0
      const resting = !s.open && (s.outAt === null || t - s.outAt > 0.6)
      const restClear = s.mood === 'clear' && resting
      const ink = s.mood === 'off' ? mix(GREY, GREY, 0) : restClear ? mix(GREEN, GREEN, 0) : mix(RED, GREEN, g)

      // light on the edge, once, as it opens
      const l = s.open || s.outAt !== null ? clamp((t - s.inAt - 0.25) / (isClear ? 2.2 : 1.4)) : 1
      const edge = isClear ? GREEN : RED
      ctx.save()
      if (l < 1) { ctx.shadowColor = `rgba(${edge.join(',')},${0.85 * (1 - l)})`; ctx.shadowBlur = 6 + 18 * l }
      roundRect(ctx, x, y, w, h, 9 + p * 9); ctx.fillStyle = '#000'; ctx.fill()
      ctx.restore()
      if (l < 1) { roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 9 + p * 9); ctx.strokeStyle = `rgba(${edge.join(',')},${0.6 * (1 - l)})`; ctx.lineWidth = 1; ctx.stroke() }

      ctx.save()
      roundRect(ctx, x, y, w, h, 9 + p * 9); ctx.clip()
      trace(ctx, x + 8 + p * 6, y + 2 + p * 42, 44 + p * 170, 14 + p * 18, s.heart.beats, t, 1.4 + p * 0.6, 1.6 + p * 0.8, ink, s.mood !== 'beating' && resting)

      const words = clamp((Math.min(1, p) - 0.55) / 0.35) * clamp((t - s.swapAt) / 0.3)
      if (words > 0 && ev) {
        ctx.globalAlpha = words
        let big = '', label = ''
        if (ev.kind === 'new') { big = String(ev.count); label = ev.count === 1 ? 'new issue today' : 'new issues today' }
        else if (ev.kind === 'spike') { big = String(Math.round(ev.rate * outC((t - Math.max(s.inAt, s.swapAt) - 0.5) / 1))); label = ev.times && ev.times > 1 ? `events / min · ${ev.times}× usual` : 'events / min' }
        else { big = 'All clear'; label = 'no errors in the last hour' }
        ctx.textBaseline = 'alphabetic'
        ctx.font = `800 22px ${FONT}`; ctx.fillStyle = '#fff'
        ctx.fillText(big, x + 14, y + 33)
        const bw = ctx.measureText(big).width
        ctx.font = `500 10px ${FONT}`; ctx.fillStyle = '#8a8a86'
        ctx.fillText(label, x + 14 + bw + 8, y + 32)
        if (ev.kind !== 'clear' && ev.project) {
          ctx.font = `9px ui-monospace, "SF Mono", Menlo, monospace`
          ctx.fillText(ev.project, x + w - 14 - ctx.measureText(ev.project).width, y + 26)
        }
        const max = w - 28
        if (ev.kind === 'clear') {
          const n = ev.today ?? 0
          ctx.font = `10px ${FONT}`; ctx.fillStyle = '#b8b8b3'
          ctx.fillText(n === 0 ? 'A quiet day: no new issues' : `${n} new issue${n === 1 ? '' : 's'} today, all quiet now`, x + 14, y + h - 14, max)
        } else if (ev.title) {
          ctx.font = `600 10px ${FONT}`; ctx.fillStyle = '#fff'
          const tw = Math.min(max, ctx.measureText(ev.title).width)
          ctx.fillText(ev.title, x + 14, y + h - 14, max)
          if (ev.detail && tw < max - 30) {
            ctx.font = `10px ${FONT}`; ctx.fillStyle = '#b8b8b3'
            let d = ' · ' + ev.detail
            while (d.length > 4 && ctx.measureText(d).width > max - tw) d = d.slice(0, -2) + '…'
            ctx.fillText(d, x + 14 + tw, y + h - 14)
          }
        }
        ctx.globalAlpha = 1
      }
      ctx.restore()
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); ob.disconnect() }
  }, [])

  return (
    <canvas
      ref={canvas}
      onClick={onClick}
      aria-label="Error monitor"
      style={{ width: OPEN.w + 2 * R, height: OPEN.h + 40, cursor: onClick ? 'pointer' : undefined, display: 'block' }}
    />
  )
}
