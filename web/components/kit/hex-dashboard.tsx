'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot } from './bot'
import { JellySidebar, type SidebarItem } from './jelly-sidebar'

/**
 * Hex dashboard · StackD Kit
 * A store's performance in ink and paper. On top, a live funnel: shoppers flow through it as little dots, and
 * the ones who leave fall away at each step. Beside it, a hexagon radar: six metrics on its corners, this
 * week over last week. Drag a metric from the tray onto a corner and the shape morphs to show it.
 *
 * React + Tailwind, needs the Jelly sidebar and the Bot.
 */

type Props = {
  name?: string
  theme?: 'light' | 'dark'
  /** Fixed height (it scrolls inside). Leave it out to grow with its content. */
  height?: number
  className?: string
}

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif'
const THEMES = {
  light: { page: '#ECEBE7', card: '#F8F7F4', ink: '#141310', inkRGB: '20,19,16', cardRGB: '248,247,244', mute: 'rgba(20,19,16,0.5)', line: 'rgba(20,19,16,0.09)' },
  dark: { page: '#0B0A09', card: '#141310', ink: '#F2F0EC', inkRGB: '242,240,236', cardRGB: '20,19,16', mute: 'rgba(242,240,236,0.5)', line: 'rgba(242,240,236,0.09)' },
}
type C = (typeof THEMES)['light']
const UP = '#3E9B57', DOWN = '#B8463C'
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const NAV: SidebarItem[] = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'performance', label: 'Performance', icon: 'chart' },
  { id: 'campaigns', label: 'Campaigns', icon: 'spark', badge: 2 },
  { id: 'reports', label: 'Reports', icon: 'doc' },
  { id: 'team', label: 'Team', icon: 'users' },
]
const NAV_FOOT: SidebarItem[] = [{ id: 'settings', label: 'Settings', icon: 'settings' }]

/** Width of an element, kept up to date. */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null)
  const [w, setW] = useState(fallback)
  const [h, setH] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { setW(Math.round(e.contentRect.width)); setH(Math.round(e.contentRect.height)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w, h] as const
}

/** Numbers that chase their targets on a soft spring (for the radar's shape). */
function useSprings(target: number[]) {
  const [v, setV] = useState(target)
  const cur = useRef(target.slice())
  const vel = useRef(target.map(() => 0))
  const key = target.map((x) => x.toFixed(2)).join()
  useEffect(() => {
    if (reduced()) { cur.current = target.slice(); setV(target.slice()); return }
    let raf = 0
    const step = () => {
      let moving = false
      cur.current = target.map((t, i) => {
        const x = cur.current[i] ?? t
        vel.current[i] = (vel.current[i] ?? 0) * 0.8 + (t - x) * 0.09
        const n = x + vel.current[i]
        if (Math.abs(t - n) > 0.02 || Math.abs(vel.current[i]) > 0.02) moving = true
        return n
      })
      setV(cur.current.slice())
      if (moving) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return v
}

/** Is the element on screen? (the funnel only animates while you can see it) */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

function Card({ children, className = '', c }: { children: React.ReactNode; className?: string; c: C }) {
  return (
    <section className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[22px] ${className}`} style={{ background: c.card, boxShadow: `0 0 0 1px ${c.line}` }}>
      {children}
    </section>
  )
}

function Delta({ value, unit = '%' }: { value: number; unit?: string }) {
  const up = value >= 0
  return (
    <span className="inline-flex items-center gap-1 text-[12.5px] font-medium tabular-nums" style={{ color: up ? UP : DOWN }}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden style={{ transform: up ? undefined : 'rotate(180deg)' }}><path d="M5 8.6V1.8M2.2 4.4 5 1.6l2.8 2.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {Math.abs(value).toFixed(1)}{unit}
    </span>
  )
}

/* ─────────────────────────── The funnel ─────────────────────────── */

const STEPS = ['Product views', 'Add to cart', 'Checkout', 'Purchase']
const START = [72_180, 38_240, 16_830, 5_612]
const kfmt = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(1)}K` : n.toLocaleString('en'))

function Funnel({ c, live }: { c: C; live: boolean }) {
  const [box, W, boxH] = useWidth<HTMLDivElement>(700)
  const FH = Math.max(300, boxH)
  const [counts, setCounts] = useState(START)
  const [ping, setPing] = useState([0, 0, 0, 0])
  const [at, setAt] = useState(-1)
  const ratios = counts.map((n) => n / counts[0])
  const cw = W / STEPS.length
  const cy = FH / 2 + 4
  const hmax = FH / 2 - 62
  const hs = ratios.map((r) => hmax * Math.max(r, 0.05) ** 0.8)

  // the band's half-height along x: each step eases into its own size over the first half of its column
  const half = (x: number) => {
    const i = Math.min(STEPS.length - 1, Math.max(0, Math.floor(x / cw)))
    const t = (x - i * cw) / cw
    const from = i === 0 ? hs[0] : hs[i - 1]
    const e = t < 0.5 ? (t / 0.5) ** 2 * (3 - 2 * (t / 0.5)) : 1
    return from + (hs[i] - from) * e
  }
  const band = (grow: (x: number) => number) => {
    const xs: number[] = []
    for (let x = 0; x <= W; x += 3) xs.push(x)
    xs.push(W)
    const top = xs.map((x) => `${x.toFixed(1)} ${(cy - half(x) - grow(x)).toFixed(1)}`)
    const bot = xs.slice().reverse().map((x) => `${x.toFixed(1)} ${(cy + half(x) + grow(x)).toFixed(1)}`)
    return `M${top.join('L')}L${bot.join('L')}Z`
  }
  // the outer layers flare out on the left, like people arriving from everywhere
  const outer = (k: number) => (x: number) => k * (5 + 30 * Math.exp(-x / (cw * 0.45))) * (half(x) / hmax) ** 0.4
  const paths = useMemo(() => ({ inner: band(() => 0), l1: band(outer(1)), l2: band(outer(2)) }), [W, FH, hs.join()]) // eslint-disable-line react-hooks/exhaustive-deps

  // the shoppers: dots that drift left to right; at each step some of them leave
  const canvas = useRef<HTMLCanvasElement>(null)
  const seen = useOnScreen(box)
  const state = useRef({ hs, half, cw, cy, ratios })
  state.current = { hs, half, cw, cy, ratios }
  useEffect(() => {
    if (!live || !seen || reduced()) return
    const cv = canvas.current
    if (!cv) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = W * dpr; cv.height = FH * dpr
    const g = cv.getContext('2d')!
    type Dot = { x: number; y: number; v: number; step: number; fade: number }
    let dots: Dot[] = []
    let raf = 0, last = performance.now(), spawn = 0
    const frame = (now: number) => {
      const dt = Math.min(50, now - last); last = now
      const s = state.current
      spawn += dt
      if (spawn > 140) {
        spawn = 0
        dots.push({ x: -4, y: (Math.random() * 2 - 1) * 0.82, v: 0.05 + Math.random() * 0.03, step: 0, fade: 1 })
        setCounts((cs) => [cs[0] + 1, ...cs.slice(1)])
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, FH)
      dots = dots.filter((d) => d.fade > 0 && d.x < W + 6)
      for (const d of dots) {
        if (d.fade < 1) { d.fade -= dt / 500; d.y += (d.y > 0 ? 1 : -1) * dt * 0.004 }
        else {
          d.x += d.v * dt
          const step = Math.floor(d.x / s.cw)
          if (step > d.step && step < STEPS.length) {
            // made it to the next step, or left here
            d.step = step
            const keep = s.ratios[step] / s.ratios[step - 1]
            if (Math.random() > keep) d.fade = 0.999
            else { const i = step; setCounts((cs) => cs.map((n, j) => (j === i ? n + 1 : n))); setPing((p) => p.map((n, j) => (j === i ? n + 1 : n))) }
          }
        }
        const h = s.half(Math.max(0, Math.min(W, d.x)))
        const y = s.cy + d.y * h * (d.fade < 1 ? 1 + (1 - d.fade) * 1.6 : 1)
        g.globalAlpha = Math.max(0, d.fade) * 0.9
        g.fillStyle = `rgb(${c.cardRGB})`
        g.beginPath(); g.arc(d.x, y, 1.9, 0, Math.PI * 2); g.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [live, seen, W, FH, c.cardRGB])

  const rate = (counts[3] / counts[0]) * 100
  const shades = [0.88, 0.62, 0.46, 0.34]

  return (
    <Card c={c}>
      <style>{CSS}</style>
      <header className="flex items-start justify-between gap-4 px-5 pb-4 pt-5" style={{ borderBottom: `1px solid ${c.line}` }}>
        <div>
          <p className="text-[30px] font-semibold leading-none tabular-nums tracking-[-0.03em]">{rate.toFixed(2)}%</p>
          <p className="mt-2 text-[13px]" style={{ color: c.mute }}>Purchase rate · {kfmt(counts[3])} orders from {kfmt(counts[0])} views · Last 30 days</p>
        </div>
        <div className="text-right">
          <Delta value={0.4} />
          <p className="mt-1 whitespace-nowrap text-[12px]" style={{ color: c.mute }}>vs prior 30 days</p>
        </div>
      </header>
      <div ref={box} className="relative min-h-[300px] flex-1" onPointerLeave={() => setAt(-1)}>
        <svg width={W} height={FH} className="absolute inset-0 block" aria-hidden>
          <defs>
            {STEPS.map((_, i) => <clipPath key={i} id={`hd-col-${i}`}><rect x={i * cw} y={0} width={cw + 0.5} height={FH} /></clipPath>)}
          </defs>
          {at >= 0 ? <rect x={at * cw} y={0} width={cw} height={FH} fill={c.ink} opacity={0.035} /> : null}
          <path d={paths.l2} fill={c.ink} opacity={0.07} />
          <path d={paths.l1} fill={c.ink} opacity={0.12} />
          {STEPS.map((_, i) => <path key={i} d={paths.inner} clipPath={`url(#hd-col-${i})`} fill={c.ink} opacity={shades[i]} />)}
          {STEPS.slice(1).map((_, i) => <line key={i} x1={(i + 1) * cw} x2={(i + 1) * cw} y1={0} y2={FH} stroke={c.line} />)}
        </svg>
        <canvas ref={canvas} className="pointer-events-none absolute inset-0" style={{ width: W, height: FH }} aria-hidden />
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${STEPS.length}, 1fr)` }}>
          {STEPS.map((s, i) => {
            const pct = Math.round(ratios[i] * 100)
            const drop = i ? Math.round((1 - counts[i] / counts[i - 1]) * 100) : 0
            return (
              <div key={s} className="relative flex flex-col items-center justify-between py-5" onPointerEnter={() => setAt(i)}>
                <p key={ping[i]} className={`hd-tick font-semibold tabular-nums tracking-[-0.01em] ${cw < 120 ? 'text-[15px]' : 'text-[17px]'}`}>{cw < 120 ? kfmt(counts[i]) : counts[i].toLocaleString('en')}</p>
                <span className="rounded-full px-3 py-1 text-[12.5px] font-semibold tabular-nums" style={{ background: c.card, color: c.ink, boxShadow: `0 1px 0 rgba(0,0,0,0.06), 0 0 0 1px ${c.line}` }}>{pct}%</span>
                <p className={`px-1 text-center leading-tight ${cw < 120 ? 'text-[11.5px]' : 'text-[13px]'}`} style={{ color: at === i && i ? c.ink : c.mute }}>{at === i && i ? `${drop}% left here` : s}</p>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

/* ─────────────────────────── The hex radar ─────────────────────────── */

type Metric = { id: string; label: string; now: number; before: number; show: string }
const METRICS: Metric[] = [
  { id: 'visits', label: 'Visits', now: 82, before: 70, show: '72K' },
  { id: 'conv', label: 'Conversion', now: 64, before: 58, show: '7.8%' },
  { id: 'aov', label: 'Order value', now: 71, before: 74, show: '€48' },
  { id: 'ret', label: 'Returning', now: 46, before: 40, show: '31%' },
  { id: 'speed', label: 'Page speed', now: 88, before: 80, show: '1.2s' },
  { id: 'reviews', label: 'Reviews', now: 77, before: 79, show: '4.6' },
  { id: 'refunds', label: 'Refunds', now: 38, before: 52, show: '2.1%' },
  { id: 'support', label: 'Support', now: 69, before: 61, show: '14m' },
  { id: 'email', label: 'Email', now: 55, before: 49, show: '42% open' },
  { id: 'social', label: 'Social', now: 30, before: 36, show: '9.8K' },
]
const byId = Object.fromEntries(METRICS.map((m) => [m.id, m]))

function HexRadar({ c, live }: { c: C; live: boolean }) {
  const [box, W] = useWidth<HTMLDivElement>(420)
  const S = Math.max(260, Math.min(W - 16, 440))
  const R = S / 2 - 74
  const cx = S / 2, cy = S / 2
  const [corners, setCorners] = useState(['visits', 'conv', 'aov', 'ret', 'speed', 'reviews'])
  const tray = METRICS.filter((m) => !corners.includes(m.id))
  // this week wobbles a little while the week is still running
  const [jit, setJit] = useState<Record<string, number>>({})
  useEffect(() => {
    if (!live) return
    const t = setInterval(() => setJit(Object.fromEntries(METRICS.map((m) => [m.id, (Math.random() - 0.5) * 6]))), 2400)
    return () => clearInterval(t)
  }, [live])
  const nowV = useSprings(corners.map((id) => Math.min(100, byId[id].now + (jit[id] ?? 0))))
  const beforeV = useSprings(corners.map((id) => byId[id].before))
  const ang = (i: number) => (Math.PI / 3) * i - Math.PI / 2
  const pt = (i: number, v: number) => [cx + Math.cos(ang(i)) * R * (v / 100), cy + Math.sin(ang(i)) * R * (v / 100)]
  const poly = (vs: number[]) => vs.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(' ')).join(' ')
  const ring = (v: number) => poly([v, v, v, v, v, v])
  const score = Math.round(corners.reduce((a, id) => a + byId[id].now, 0) / 6)
  const scoreBefore = Math.round(corners.reduce((a, id) => a + byId[id].before, 0) / 6)

  // drag a tray chip onto a corner (or click a chip, then a corner)
  const [armed, setArmed] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const [over, setOver] = useState(-1)
  const [swapped, setSwapped] = useState(-1)
  const [hot, setHot] = useState(-1)
  const cornerEls = useRef<(HTMLButtonElement | null)[]>([])
  const nearest = (x: number, y: number) => {
    let best = -1, bd = 70 * 70
    cornerEls.current.forEach((el, i) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const d = (r.left + r.width / 2 - x) ** 2 + (r.top + r.height / 2 - y) ** 2
      if (d < bd) { bd = d; best = i }
    })
    return best
  }
  const place = (i: number, id: string) => {
    setCorners((cs) => cs.map((x, j) => (j === i ? id : x)))
    setSwapped(i); setArmed(null)
    setTimeout(() => setSwapped(-1), 700)
  }
  useEffect(() => {
    if (!drag) return
    const move = (e: PointerEvent) => { setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : d)); setOver(nearest(e.clientX, e.clientY)) }
    const up = (e: PointerEvent) => {
      const i = nearest(e.clientX, e.clientY)
      if (i >= 0) place(i, drag.id)
      setDrag(null); setOver(-1)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [drag?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const info = hot >= 0 ? byId[corners[hot]] : null

  return (
    <Card c={c}>
      <header className="flex items-start justify-between gap-4 px-5 pb-4 pt-5" style={{ borderBottom: `1px solid ${c.line}` }}>
        <div>
          <p className="text-[30px] font-semibold leading-none tabular-nums tracking-[-0.03em]">{score}<span className="text-[15px] font-medium" style={{ color: c.mute }}> / 100</span></p>
          <p className="mt-2 text-[13px]" style={{ color: c.mute }}>Store health · this week</p>
        </div>
        <div className="text-right">
          <Delta value={score - scoreBefore} unit=" pts" />
          <p className="mt-1 flex items-center justify-end gap-3 text-[12px]" style={{ color: c.mute }}>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm" style={{ background: c.ink }} />This week</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm border border-dashed" style={{ borderColor: c.mute }} />Last</span>
          </p>
        </div>
      </header>

      <div ref={box} className="relative flex flex-1 flex-col items-center justify-center px-3 pt-2">
        <div className="relative" style={{ width: S, height: S }}>
          <svg width={S} height={S} className="block" role="img" aria-label={`Store health ${score} out of 100: ${corners.map((id) => `${byId[id].label} ${byId[id].show}`).join(', ')}`}>
            {[100, 75, 50, 25].map((v) => <polygon key={v} points={ring(v)} fill={c.ink} fillOpacity={0.025} stroke={c.line} strokeWidth={1} />)}
            {corners.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={c.line} /> })}
            <polygon points={poly(nowV)} fill={c.ink} fillOpacity={0.8} stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" />
            <polygon points={poly(beforeV)} fill="none" stroke={c.card} strokeOpacity={0.9} strokeWidth={1.4} strokeDasharray="4 4" strokeLinejoin="round" />
            <polygon points={poly(beforeV)} fill="none" stroke={c.ink} strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="4 4" strokeDashoffset={4} strokeLinejoin="round" />
            {nowV.map((v, i) => { const [x, y] = pt(i, v); return <circle key={i} cx={x} cy={y} r={hot === i ? 5 : 3.2} fill={c.card} stroke={c.ink} strokeWidth={1.5} style={{ transition: 'r 300ms cubic-bezier(.34,1.8,.5,1)' }} /> })}
          </svg>
          {/* the corners: a chip for each metric, a drop target while dragging */}
          {corners.map((id, i) => {
            const m = byId[id]
            const [x, y] = pt(i, 100 + 3000 / R)
            const target = over === i || (armed && hot === i)
            return (
              <button
                key={i} type="button"
                ref={(el) => { cornerEls.current[i] = el }}
                onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(-1)} onFocus={() => setHot(i)} onBlur={() => setHot(-1)}
                onClick={() => armed && place(i, armed)}
                aria-label={`${m.label}: ${m.show}${armed ? `. Replace with ${byId[armed].label}` : ''}`}
                className={`absolute flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium outline-none focus-visible:ring-2 ${swapped === i ? 'hd-in' : ''}`}
                style={{
                  left: x, top: y,
                  transform: `translate(-50%, -50%) scale(${target ? 1.12 : 1})`,
                  transition: 'transform 380ms cubic-bezier(.34,1.8,.5,1), background-color 200ms',
                  background: target ? c.ink : c.card, color: target ? c.card : c.ink,
                  boxShadow: `0 0 0 1px ${target ? c.ink : c.line}${armed || drag ? ', 0 0 0 4px rgba(' + c.inkRGB + ',0.06)' : ''}`,
                }}
              >
                {m.label}
                <span className="tabular-nums" style={{ opacity: 0.55 }}>{m.show}</span>
              </button>
            )
          })}
          {info ? (
            <span className="hd-tip pointer-events-none absolute left-1/2 top-1/2 z-10 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium" style={{ background: c.card, color: c.ink, boxShadow: `0 0 0 1px ${c.line}, 0 6px 18px rgba(0,0,0,0.12)` }}>
              {info.label} {info.now} <span style={{ color: c.mute }}>· last week {info.before}</span>
            </span>
          ) : null}
        </div>

        {/* the tray */}
        <div className="flex w-full flex-col items-center gap-2 pb-5 pt-1">
          <p className="text-[11.5px]" style={{ color: c.mute }}>{armed ? `Now pick a corner for ${byId[armed].label}` : 'Drag a metric onto a corner'}</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {tray.map((m) => (
              <button
                key={m.id} type="button"
                onPointerDown={(e) => { e.preventDefault(); setDrag({ id: m.id, x: e.clientX, y: e.clientY }) }}
                onClick={() => setArmed(armed === m.id ? null : m.id)}
                aria-pressed={armed === m.id}
                className="hd-press touch-none cursor-grab rounded-full px-2.5 py-1 text-[12px] font-medium outline-none focus-visible:ring-2 active:cursor-grabbing"
                style={{ background: armed === m.id ? c.ink : 'transparent', color: armed === m.id ? c.card : c.ink, boxShadow: `inset 0 0 0 1px ${armed === m.id ? c.ink : c.line}`, opacity: drag?.id === m.id ? 0.3 : 1 }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {drag ? (
        <span className="pointer-events-none fixed z-50 rounded-full px-2.5 py-1 text-[12px] font-medium" style={{ left: drag.x, top: drag.y, transform: 'translate(-50%, -50%) rotate(-4deg) scale(1.08)', background: c.ink, color: c.card, boxShadow: '0 10px 24px rgba(0,0,0,0.2)', fontFamily: FONT }}>
          {byId[drag.id].label}
        </span>
      ) : null}
    </Card>
  )
}

/* ─────────────────────────── The bottom row ─────────────────────────── */

function SmallHead({ icon, title, aside, c }: { icon: string; title: string; aside?: string; c: C }) {
  return (
    <header className="flex items-center justify-between px-5 pt-5">
      <h2 className="flex items-center gap-2 text-[13px]" style={{ color: c.mute }}>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {title}
      </h2>
      {aside ? <span className="text-[12.5px]" style={{ color: c.mute }}>{aside}</span> : null}
    </header>
  )
}
const I_PIE = 'M12 3a9 9 0 1 0 9 9h-9z M15 3.5A9 9 0 0 1 20.5 9H15z'
const I_CLOCK = 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 7.5V12l3 2'
const I_BARS = 'M5 20V12 M12 20V5 M19 20v-9'

/** Mounted? (for grow-in animations) */
function useShown(dep?: unknown) {
  const [shown, setShown] = useState(false)
  useEffect(() => { setShown(false); const t = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); return () => cancelAnimationFrame(t) }, [dep])
  return shown
}

/* Traffic sources: each row a line of dots, filled up to its share */
const SOURCES = [
  { label: 'Organic search', n: 4120 },
  { label: 'Direct', n: 2930 },
  { label: 'Referral', n: 1610 },
  { label: 'Paid social', n: 980 },
  { label: 'Email', n: 624 },
]
function Sources({ c, live }: { c: C; live: boolean }) {
  const [box, W] = useWidth<HTMLUListElement>(300)
  const [rows, setRows] = useState(SOURCES)
  const [ping, setPing] = useState(-1)
  const [at, setAt] = useState(-1)
  useEffect(() => {
    if (!live) return
    const t = setInterval(() => {
      const i = Math.random() < 0.5 ? 0 : Math.floor(Math.random() * SOURCES.length)
      setRows((rs) => rs.map((r, j) => (j === i ? { ...r, n: r.n + 1 + Math.floor(Math.random() * 3) } : r)))
      setPing(i)
    }, 1700)
    return () => clearInterval(t)
  }, [live])
  const shown = useShown()
  const most = Math.max(...rows.map((r) => r.n))
  const DOTS = Math.max(16, Math.floor((W + 4) / 8))
  return (
    <Card c={c}>
      <SmallHead icon={I_PIE} title="Traffic sources" aside="Last 30 days" c={c} />
      <ul ref={box} className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5 pt-5" onPointerLeave={() => setAt(-1)}>
        {rows.map((r, i) => {
          const fill = Math.max(1, Math.round((r.n / most) * DOTS * 0.92))
          return (
            <li key={r.label} onPointerEnter={() => setAt(i)}>
              <p className="flex items-baseline justify-between text-[14px]">
                <span className="font-medium">{r.label}</span>
                <span key={ping === i ? r.n : 0} className="hd-tick tabular-nums" style={{ color: at === i ? c.ink : c.mute }}>{at === i ? `${Math.round((r.n / rows.reduce((a, x) => a + x.n, 0)) * 100)}%` : r.n.toLocaleString('en')}</span>
              </p>
              <div className="mt-2 flex justify-between" aria-hidden>
                {Array.from({ length: DOTS }, (_, k) => (
                  <i key={k} className="block h-[5px] w-[5px] rounded-full"
                    style={{
                      background: c.ink,
                      opacity: k < fill && shown ? (at === i ? 1 : 0.7) : 0.1,
                      transform: at === i && k < fill ? `translateY(${Math.sin(k * 0.6) * -1.5}px) scale(1.15)` : undefined,
                      transition: `opacity 300ms ease ${shown && at < 0 ? k * 14 + i * 60 : 0}ms, transform 420ms cubic-bezier(.34,1.8,.5,1) ${k * 8}ms`,
                    }} />
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

/* Sales by hour: a week of hours as small rounded blocks, darker when busier */
const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
function weekSales() {
  let t = 11
  const rand = () => { t = (t * 16807) % 2147483647; return t / 2147483647 }
  const out: number[] = []
  for (let d = 0; d < 7; d++) for (let h = 0; h < 24; h++) {
    const curve = 0.15 + Math.exp(-((h - 13) ** 2) / 18) * 0.55 + Math.exp(-((h - 21) ** 2) / 5) * (d >= 4 ? 0.95 : 0.6)
    const night = h < 7 ? 0.25 : 1
    out.push(Math.round((curve * night * (d === 5 ? 1.15 : 1) + (rand() - 0.5) * 0.18) * 360 + 20))
  }
  return out
}
const hourLabel = (h: number) => (h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`)
function SalesByHour({ c, live }: { c: C; live: boolean }) {
  const [vals, setVals] = useState(weekSales)
  const [now, setNow] = useState(-1)
  useEffect(() => { if (!live) return; const d = new Date(); setNow(((d.getDay() + 6) % 7) * 24 + d.getHours()) }, [live])
  const [bump, setBump] = useState(0)
  useEffect(() => {
    if (now < 0) return
    const t = setInterval(() => { setVals((vs) => vs.map((v, i) => (i === now ? v + 12 + Math.floor(Math.random() * 30) : v))); setBump((b) => b + 1) }, 2200)
    return () => clearInterval(t)
  }, [now])
  const [at, setAt] = useState(-1)
  const max = Math.max(...vals), min = Math.min(...vals)
  const peak = vals.indexOf(max)
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length
  const shade = (v: number) => 0.08 + ((v - min) / (max - min)) ** 1.4 * 0.92
  const shown = useShown()
  const money = (n: number) => (n >= 1000 ? `€${(n / 1000).toFixed(1)}K` : `€${Math.round(n)}`)
  const span = (i: number) => `${DAY[Math.floor(i / 24)]} ${hourLabel(i % 24)}–${hourLabel((i % 24 + 1) % 24)}`
  const show = at >= 0 ? at : peak
  return (
    <Card c={c}>
      <SmallHead icon={I_CLOCK} title="Sales by hour" aside="Last 7 days" c={c} />
      <div className="flex items-start justify-between px-5 pt-4">
        <div>
          <p className="text-[28px] font-semibold leading-none tabular-nums tracking-[-0.03em]">{money(vals[show] * 12)}</p>
          <p className="mt-1.5 text-[12.5px]" style={{ color: c.mute }}>{at >= 0 ? (at === now ? 'Now · ' : '') + span(at) : `Peak · ${span(peak)}`}</p>
        </div>
        <div className="text-right">
          <p className="text-[17px] font-semibold tabular-nums">{money(avg * 12)}</p>
          <p className="mt-1 text-[12px]" style={{ color: c.mute }}>Avg / hour</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end px-5 pb-5 pt-4">
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: '28px repeat(24, minmax(0,1fr))' }} onPointerLeave={() => setAt(-1)}>
          {DAY.map((d, r) => [
            <span key={d} className="self-center text-[11px]" style={{ color: now >= 0 && Math.floor(now / 24) === r ? c.ink : c.mute }}>{d}</span>,
            ...Array.from({ length: 24 }, (_, h) => {
              const i = r * 24 + h
              const on = at === i
              return (
                <i key={i} onPointerEnter={() => setAt(i)}
                  className={`block h-[14px] rounded-[3px] ${i === now ? (bump % 2 ? 'hd-sq-a' : 'hd-sq-b') : ''}`}
                  style={{
                    background: c.ink,
                    opacity: shown ? shade(vals[i]) : 0,
                    transform: on ? 'scale(1.35)' : undefined,
                    boxShadow: i === now ? `0 0 0 1.5px ${c.card}, 0 0 0 3px ${c.ink}` : on ? `0 0 0 1.5px ${c.card}` : undefined,
                    position: 'relative', zIndex: on ? 2 : i === now ? 1 : 0,
                    transition: `opacity 400ms ease ${shown && at < 0 ? (h + r * 2) * 12 : 0}ms, transform 300ms cubic-bezier(.34,1.8,.5,1)`,
                  }} />
              )
            }),
          ])}
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className="pt-1.5 text-center text-[10.5px]" style={{ color: c.mute, visibility: h % 6 === 0 ? 'visible' : 'hidden' }}>{hourLabel(h)}</span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 text-[11px]" style={{ color: c.mute }}>
          Lower {[0.1, 0.3, 0.5, 0.75, 1].map((o) => <i key={o} className="block h-[9px] w-[9px] rounded-[2px]" style={{ background: c.ink, opacity: o }} />)} Higher
        </p>
      </div>
    </Card>
  )
}

/* Revenue by plan: pill bars, the best plan in ink */
const PLANS = [
  { label: 'Starter', n: 18_200 },
  { label: 'Pro', n: 48_600 },
  { label: 'Team', n: 39_100 },
  { label: 'Ent', n: 27_400 },
]
function Plans({ c }: { c: C }) {
  const shown = useShown()
  const [at, setAt] = useState(-1)
  const most = Math.max(...PLANS.map((p) => p.n))
  const total = PLANS.reduce((a, p) => a + p.n, 0)
  return (
    <Card c={c}>
      <SmallHead icon={I_BARS} title="Revenue by plan" aside="MRR" c={c} />
      <div className="px-5 pt-4">
        <p className="text-[28px] font-semibold leading-none tabular-nums tracking-[-0.03em]">€{(total / 1000).toFixed(1)}K</p>
        <p className="mt-1.5 text-[12.5px]" style={{ color: c.mute }}>{at >= 0 ? `${PLANS[at].label} · ${Math.round((PLANS[at].n / total) * 100)}% of revenue` : 'Monthly recurring revenue'}</p>
      </div>
      <div className="flex min-h-[210px] flex-1 items-end gap-3 px-5 pb-5 pt-6" onPointerLeave={() => setAt(-1)}>
        {PLANS.map((p, i) => {
          const best = p.n === most
          const h = (p.n / most) * 100
          return (
            <div key={p.label} className="flex h-full flex-1 flex-col items-center justify-end" onPointerEnter={() => setAt(i)}>
              <span className="mb-2 text-[12px] font-semibold tabular-nums" style={{ opacity: shown ? 1 : 0, transition: `opacity 300ms ease ${300 + i * 80}ms` }}>€{(p.n / 1000).toFixed(1)}K</span>
              <div className="w-full max-w-[64px] rounded-t-full rounded-b-[8px] motion-reduce:transition-none"
                style={{
                  height: shown ? `calc(${h}% - 44px)` : '0%',
                  background: c.ink,
                  opacity: best ? 1 : at === i ? 0.55 : 0.28,
                  transform: at === i ? 'scaleX(1.06)' : undefined,
                  transition: `height 800ms cubic-bezier(.3,1.4,.5,1) ${i * 70}ms, opacity 250ms, transform 380ms cubic-bezier(.34,1.8,.5,1)`,
                }} />
              <span className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.08em]" style={{ color: c.mute }}>{p.label}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ─────────────────────────── The page ─────────────────────────── */

export function HexDashboard({ name = 'Ada', theme = 'light', height, className = '' }: Props) {
  const c = THEMES[theme]
  const [page, setPage] = useState('Overview')
  const [root, w] = useWidth<HTMLDivElement>(1400)
  const narrow = w < 720, medium = !narrow && w < 1180
  const main = narrow ? w - 24 : w - 36 - (medium ? 80 : 260)
  const wide = main >= 900, pairs = !wide && main >= 640

  return (
    <div ref={root} className={`flex gap-3 rounded-[30px] p-3 ${className}`} style={{ height: narrow || !height ? 'auto' : height, background: c.page, color: c.ink, fontFamily: FONT }}>
      {narrow ? null : (
        <div className="shrink-0 self-start">
          <JellySidebar key={medium ? 'rail' : 'open'} defaultCollapsed={medium} items={NAV} footer={NAV_FOOT} brand="Acme" user={{ name, detail: 'Admin' }} theme={theme} height={470} onSelect={(it) => setPage(it.label)} />
        </div>
      )}
      <main className={`flex min-w-0 flex-1 flex-col gap-3 ${narrow || !height ? '' : 'overflow-y-auto'}`}>
        {/* on a phone: the brand and your initial on top, instead of the sidebar */}
        {narrow ? (
          <div className="flex items-center justify-between px-2 pt-2">
            <span className="flex items-center gap-2 text-[16px] font-semibold"><Bot size={26} shape="hexagon" color={c.ink} eyeColor={c.card} />Acme</span>
            <span className="grid h-9 w-9 place-items-center rounded-full text-[13px] font-semibold" style={{ background: c.card, boxShadow: `0 0 0 1px ${c.line}` }}>{name[0]}</span>
          </div>
        ) : null}
        <header className="flex items-center justify-between px-2 pt-2">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{page}</h1>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: c.mute }}><span className="h-1.5 w-1.5 animate-pulse rounded-full motion-reduce:animate-none" style={{ background: UP }} />Live</span>
            {narrow ? null : <Bot size={34} shape="hexagon" color={c.ink} eyeColor={c.card} />}
          </div>
        </header>
        {wide ? (
          <>
            <div className="grid gap-3" style={{ gridTemplateColumns: 'minmax(0,1.55fr) minmax(0,1fr)' }}>
              <Funnel c={c} live />
              <HexRadar c={c} live />
            </div>
            <div className="grid gap-3" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.45fr) minmax(0,1fr)' }}>
              <Sources c={c} live />
              <div className="flex [&>*]:flex-1"><SalesByHour c={c} live /></div>
              <Plans c={c} />
            </div>
          </>
        ) : (
          // medium: the funnel across, then the cards in pairs; phone: one column
          <div className="grid gap-3" style={{ gridTemplateColumns: pairs ? 'repeat(2, minmax(0,1fr))' : '1fr' }}>
            <div className="flex [&>*]:flex-1" style={{ gridColumn: pairs ? 'span 2' : undefined }}><Funnel c={c} live /></div>
            <HexRadar c={c} live />
            <Plans c={c} />
            <Sources c={c} live />
            <div className="flex [&>*]:flex-1"><SalesByHour c={c} live /></div>
          </div>
        )}
      </main>
    </div>
  )
}

const CSS = `
.hd-tick{animation:hd-tick 420ms cubic-bezier(.3,1.6,.5,1)}
@keyframes hd-tick{0%{transform:translateY(2px)}60%{transform:translateY(-1px)}100%{transform:none}}
.hd-in{animation:hd-in 620ms cubic-bezier(.3,1.6,.5,1)}
@keyframes hd-in{0%{scale:.4}55%{scale:1.15 .9}80%{scale:.96 1.04}100%{scale:1}}
.hd-tip{transform:translate(-50%,-50%);animation:hd-tip 380ms cubic-bezier(.34,1.8,.5,1) both}
@keyframes hd-tip{0%{opacity:0;transform:translate(-50%,-30%) scale(.7)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
.hd-press{transition:transform 420ms cubic-bezier(.34,1.8,.5,1),background-color 200ms,color 200ms}
.hd-press:active{transform:scale(.92,.88);transition-duration:90ms}
.hd-sq-a{animation:hd-sq-a 520ms cubic-bezier(.3,1.6,.5,1)}.hd-sq-b{animation:hd-sq-b 520ms cubic-bezier(.3,1.6,.5,1)}
@keyframes hd-sq-a{0%{scale:1}35%{scale:1.5 .7}70%{scale:.9 1.15}100%{scale:1}}
@keyframes hd-sq-b{0%{scale:1}35%{scale:1.5 .7}70%{scale:.9 1.15}100%{scale:1}}
@media (prefers-reduced-motion:reduce){.hd-tick,.hd-in,.hd-tip,.hd-sq-a,.hd-sq-b{animation:none!important}}
`
