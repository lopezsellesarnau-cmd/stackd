'use client'

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { sounds } from './sounds'

/**
 * Bag drop · StackD Kit
 * A small shop in one piece: products in a row of cards in real 3D, and a bag you drop them into.
 * The product in front faces you, the others turn away to either side; drag the row or press a card to bring it
 * forward. Pick a size, then pick the picture up off its tile and carry it to the bag: as it comes near, the bag
 * leans toward it and opens its mouth; let go over it and the picture drops in, the bag squashes and the count pops.
 * Let go anywhere else and it springs back. Add to bag does the same in one press. Tap the bag and the receipt rises
 * out of its mouth; Pay tears off the stub and it becomes the order's pass.
 *
 *   <BagDrop products={products} onCheckout={(lines) => pay(lines)} />   // a promise; resolve with an order number
 *
 * React + Tailwind and sounds.ts (soft sounds, off until the user turns them on). Respects reduced motion.
 */

export type Product = {
  id: string
  name: string
  price: number
  /** Sizes to pick from. The first is picked to start with. */
  sizes?: string[]
  /** A picture URL, or any element (an illustration). */
  image?: string | ReactNode
  /** The tile behind the picture. */
  tint?: string
}
export type BagLine = { key: string; product: Product; size?: string; qty: number }

export type BagDropHandle = {
  /** Put a product in the bag (it flies in from its card if it's showing). */
  add: (product: Product, size?: string) => void
}

type Props = {
  products?: Product[]
  /** What's in the bag to start with. */
  lines?: BagLine[]
  onChange?: (lines: BagLine[]) => void
  /** Called with Pay. Return a promise: the receipt waits for it, and shakes if it fails. Resolve with an order number to show it. */
  onCheckout?: (lines: BagLine[]) => unknown
  /** Called when the round button on a card is pressed (saved or not). */
  onSave?: (product: Product, saved: boolean) => void
  /** Shipping, added to the total. 0 shows "Free". */
  shipping?: number
  /** On the pass after paying. */
  arrives?: string
  currency?: string
  locale?: string
  /** The one colour, kept to the details: the size you pick, the dots, the count and the pass's band. */
  accent?: string
  theme?: 'light' | 'dark'
  /** Soft sounds (they only play once the user has turned sounds on). Default true. */
  sound?: boolean
  /** From about 700 px the products and the bag sit side by side; narrower, the bag goes under. */
  width?: number
  className?: string
}

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif'
const SPONGE = 'cubic-bezier(.3,1.35,.5,1)'
const INK = '#141310'
const THEMES = {
  light: { card: '#FFFFFF', text: INK, soft: 'rgba(20,19,16,0.48)', faint: 'rgba(20,19,16,0.06)', line: 'rgba(20,19,16,0.1)', strong: 'rgba(20,19,16,0.75)', tile: '#F3F3F1', btn: INK, btnText: '#FFFFFF', shadow: '0 22px 44px -24px rgba(20,19,16,0.32)', handle: INK },
  dark: { card: '#1C1B18', text: '#F2F0EC', soft: 'rgba(242,240,236,0.5)', faint: 'rgba(242,240,236,0.08)', line: 'rgba(242,240,236,0.13)', strong: 'rgba(242,240,236,0.8)', tile: '#272621', btn: '#F2F0EC', btnText: INK, shadow: '0 22px 44px -24px rgba(0,0,0,0.8)', handle: '#F2F0EC' },
}
type Theme = (typeof THEMES)['light']

// ── products to try it with: our own little drawings ──
const art = (body: ReactNode) => <svg viewBox="0 0 48 48" width="64%" height="64%" aria-hidden>{body}</svg>
export const SHOP_DEMO: Product[] = [
  { id: 'coat', name: 'Quilted coat', price: 235, sizes: ['S', 'M', 'L'], tint: '#EEF0E8', image: art(<><path d="M17 8h14l5 6 5 22-6 2-2-12v18H15V26l-2 12-6-2 5-22z" fill="#8C9473" /><path d="M24 9v35" stroke="#6F7759" strokeWidth="1.4" /><path d="M15 18h18M15 26h18M15 34h18" stroke="#7A8264" strokeWidth="1.2" opacity=".7" /><rect x="19" y="5" width="10" height="5" rx="2.5" fill="#6F7759" /></>) },
  { id: 'shirt', name: 'Check overshirt', price: 92, sizes: ['S', 'M', 'L', 'XL'], tint: '#F1ECF6', image: art(<><path d="M17 8l7 4 7-4 9 6-4 9-4-2v23H16V21l-4 2-4-9z" fill="#C9B5E3" /><path d="M19 8v36M29 8v36M16 20h16M16 30h16M16 39h16" stroke="#3D3552" strokeWidth="1.6" opacity=".55" /></>) },
  { id: 'beanie', name: 'Ribbed beanie', price: 28, sizes: ['One size'], tint: '#F6EEE6', image: art(<><path d="M11 30c0-12 6-19 13-19s13 7 13 19z" fill="#E08A4C" /><rect x="9" y="29" width="30" height="9" rx="4.5" fill="#C8713A" /><circle cx="24" cy="9" r="4" fill="#C8713A" /><path d="M16 29V19M21 29V14M27 29V14M32 29V19" stroke="#C8713A" strokeWidth="1.4" opacity=".6" /></>) },
  { id: 'boots', name: 'Suede boots', price: 160, sizes: ['41', '42', '43'], tint: '#EEEAE4', image: art(<><path d="M12 8h12v20l14 5a4 4 0 0 1 3 4v3H12z" fill="#9A7B5B" /><rect x="12" y="38" width="29" height="4" rx="2" fill="#4A3A2A" /><path d="M12 15h12" stroke="#7D6248" strokeWidth="1.6" /></>) },
  { id: 'scarf', name: 'Wool scarf', price: 54, sizes: ['One size'], tint: '#E9EEF6', image: art(<><path d="M14 9h20v9c0 3-3 5-6 5h-8c-3 0-6-2-6-5z" fill="#5C7CB8" /><path d="M24 22v19h8V22" fill="#5C7CB8" /><path d="M24 41l1 3M27 41v3M30 41l-1 3" stroke="#3E5A92" strokeWidth="1.4" strokeLinecap="round" /><path d="M14 13h20" stroke="#3E5A92" strokeWidth="1.4" opacity=".6" /></>) },
]

const fmtMoney = (v: number, currency: string, locale: string) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(v)

function useRolling(value: number, still: boolean) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (still) { setShown(value); from.current = value; return }
    const a = from.current, t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - t, 3)
      from.current = a + (value - a) * e
      setShown(from.current)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, still])
  return shown
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    setSize({ w: el.offsetWidth, h: el.offsetHeight })
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/** A polygon with each corner rounded by its own radius */
function rounded(pts: [number, number][], rs: number[]) {
  const n = pts.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const p = pts[i], prev = pts[(i + n - 1) % n], next = pts[(i + 1) % n], r = rs[i]
    const toward = (q: [number, number]) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [p[0] + (dx / l) * r, p[1] + (dy / l) * r] }
    const a = toward(prev), b = toward(next)
    d += `${i ? 'L' : 'M'}${a[0].toFixed(1)},${a[1].toFixed(1)} Q${p[0]},${p[1]} ${b[0].toFixed(1)},${b[1].toFixed(1)} `
  }
  return d + 'Z'
}
/** The bag: a little narrower at the mouth than at the bottom */
const bagPath = (w: number, h: number) => rounded([[w * 0.07, 0], [w * 0.93, 0], [w, h], [0, h]], [12, 12, 30, 30])

/** A receipt piece: rounded outside corners, half notches where it meets the other piece */
function piece(w: number, h: number, joint: 'top' | 'bottom', R = 24, r = 11) {
  if (!w || !h) return ''
  return joint === 'bottom'
    ? `M${R},0 H${w - R} A${R},${R} 0 0 1 ${w},${R} V${h - r} A${r},${r} 0 0 0 ${w - r},${h} H${r} A${r},${r} 0 0 0 0,${h - r} V${R} A${R},${R} 0 0 1 ${R},0 Z`
    : `M${r},0 H${w - r} A${r},${r} 0 0 0 ${w},${r} V${h - R} A${R},${R} 0 0 1 ${w - R},${h} H${R} A${R},${R} 0 0 1 0,${h - R} V${r} A${r},${r} 0 0 0 ${r},0 Z`
}
function bars(code: string) {
  let s = 0
  for (const ch of code) s = (s * 31 + ch.charCodeAt(0)) >>> 0
  const out: number[] = []
  for (let i = 0; i < 72; i++) { s = (s * 1664525 + 1013904223) >>> 0; out.push(i % 2 ? 1 + (s % 2) : 1 + (s % 3)) }
  return out
}

function Pic({ p, size, radius, t }: { p: Product; size: number | string; radius: number; t: Theme }) {
  return (
    <div className="grid place-items-center overflow-hidden" style={{ width: size, height: size, borderRadius: radius, background: p.tint ?? t.tile }}>
      {typeof p.image === 'string' ? <img src={p.image} alt="" draggable={false} className="h-full w-full object-cover" /> : p.image}
    </div>
  )
}

function Stepper({ qty, onQty, t }: { qty: number; onQty: (q: number) => void; t: Theme }) {
  const pill = useRef<HTMLDivElement>(null)
  const squish = (dir: number) => pill.current?.animate(
    [{ transform: 'scale(1,1)' }, { transform: `scale(${dir > 0 ? 1.1 : 0.9}, ${dir > 0 ? 0.88 : 1.06})` }, { transform: 'scale(1,1)' }],
    { duration: 400, easing: SPONGE },
  )
  const btn = 'grid h-7 w-7 place-items-center rounded-full transition-transform active:scale-75'
  return (
    <div ref={pill} className="flex items-center rounded-full p-0.5" style={{ background: t.faint }}>
      <button type="button" aria-label="One less" className={btn} onClick={() => { squish(-1); onQty(qty - 1) }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden><rect x="3" y="10.2" width="18" height="3.6" rx="1.8" /></svg>
      </button>
      <span className="relative h-5 w-5 overflow-hidden text-center text-[13px] font-semibold tabular-nums">
        <span key={qty} className="absolute inset-0" style={{ animation: `bagdrop-in .34s ${SPONGE}` }}>{qty}</span>
      </span>
      <button type="button" aria-label="One more" className={btn} onClick={() => { squish(1); onQty(qty + 1) }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2.6a1.8 1.8 0 0 1 1.8 1.8v5.8h5.8a1.8 1.8 0 0 1 0 3.6h-5.8v5.8a1.8 1.8 0 0 1-3.6 0v-5.8H4.4a1.8 1.8 0 0 1 0-3.6h5.8V4.4A1.8 1.8 0 0 1 12 2.6Z" /></svg>
      </button>
    </div>
  )
}

type Spring = { x: number; v: number; to: number; k: number; c: number }
const spring = (k: number, c: number): Spring => ({ x: 0, v: 0, to: 0, k, c })
type Rect = { x: number; y: number; w: number; h: number }
type Flight = { key: number; product: Product; size?: string; from: Rect }
type Phase = 'shop' | 'receipt' | 'paying' | 'paid'

export const BagDrop = forwardRef<BagDropHandle, Props>(function BagDrop(
  { products = SHOP_DEMO, lines: initial = [], onChange, onCheckout, onSave, shipping = 0, arrives = 'Thu, 12 Dec', currency = 'EUR', locale = 'en', accent = '#B9CCEC', theme = 'light', sound = true, width = 760, className = '' },
  ref,
) {
  const t = THEMES[theme]
  const wide = width >= 700
  const [lines, setLines] = useState<BagLine[]>(initial)
  const [phase, setPhase] = useState<Phase>('shop')
  const [order, setOrder] = useState('')
  const [focus, setFocus] = useState(0)
  const [sizes, setSizes] = useState<Record<string, string | undefined>>({})
  const [saved, setSaved] = useState<Record<string, boolean>>({})
  const [lifted, setLifted] = useState<string | null>(null) // the product whose picture is being carried
  const [hot, setHot] = useState(false) // carried over the bag
  const [flights, setFlights] = useState<Flight[]>([])
  const [leaving, setLeaving] = useState<string[]>([])
  const wrap = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const tiles = useRef<(HTMLDivElement | null)[]>([])
  const bagEl = useRef<HTMLDivElement>(null)
  const bodyEl = useRef<HTMLDivElement>(null)
  const handleBack = useRef<SVGSVGElement>(null)
  const handleFront = useRef<SVGSVGElement>(null)
  const peeks = useRef<(HTMLDivElement | null)[]>([])
  const ghost = useRef<HTMLDivElement>(null)
  const stub = useRef<HTMLDivElement>(null)
  const [topRef, topSize] = useSize<HTMLDivElement>()
  const [stubRef, stubSize] = useSize<HTMLDivElement>()
  const key = useRef(0)
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const play = (name: Parameters<typeof sounds.play>[0]) => { if (sound) sounds.play(name) }
  const fmt = useCallback((v: number) => fmtMoney(v, currency, locale), [currency, locale])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.product.price * l.qty, 0)
  const total = subtotal + (lines.length ? shipping : 0)
  const rolled = useRolling(total, still)
  const open = phase !== 'shop'
  const paid = phase === 'paid'
  useEffect(() => { onChange?.(lines) }, [lines]) // eslint-disable-line react-hooks/exhaustive-deps
  const sizeOf = (p: Product) => sizes[p.id] ?? p.sizes?.[0]

  // ── sizes of things ──
  const GAP = wide ? Math.round(Math.min(110, width * 0.1)) : 56 // between the products and the bag
  const flowW = wide ? Math.round((width - GAP) * 0.58) : width
  const bagColW = wide ? width - flowW - GAP : width
  const cw = Math.round(Math.min(236, flowW * (wide ? 0.6 : 0.64)))
  const ch = cw + 128
  const BW = Math.round(Math.min(wide ? 250 : 230, bagColW * 0.78)), BH = Math.round(BW * 0.94), HH = Math.round(BW * 0.36)

  // ── the row of products, as in StackD's hero ──
  const F = useRef({ pos: 0, target: 0, drag: null as null | { x: number; pos: number; moved: boolean; card: number }, last: 0, raf: 0 })
  const n = products.length
  const place = useCallback(() => {
    const st = F.current
    for (let i = 0; i < n; i++) {
      const el = cards.current[i]
      if (!el) continue
      const d = i - st.pos, a = Math.abs(d), near = Math.min(a, 1)
      const x = Math.sign(d) * (near * cw * 0.6 + Math.max(0, a - 1) * cw * 0.17)
      el.style.transform = `translateX(${x}px) rotateY(${-Math.sign(d) * near * 52}deg) scale(${1 - near * 0.17 - Math.max(0, a - 1) * 0.04})`
      el.style.zIndex = String(100 - Math.round(a * 10))
      el.style.opacity = String(Math.max(0, Math.min(1, (2.7 - a) / 1.1)))
    }
  }, [cw, n])
  const goFlow = useCallback(() => {
    const st = F.current
    if (st.raf) return
    st.last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now
      if (!st.drag) st.pos += (st.target - st.pos) * (1 - Math.pow(0.0008, dt))
      place()
      if (!st.drag && Math.abs(st.target - st.pos) < 0.001) { st.pos = st.target; place(); st.raf = 0; return }
      st.raf = requestAnimationFrame(frame)
    }
    st.raf = requestAnimationFrame(frame)
  }, [place])
  const to = useCallback((i: number) => {
    const st = F.current
    st.target = Math.max(0, Math.min(n - 1, i))
    setFocus(st.target)
    if (still) { st.pos = st.target; place() } else goFlow()
  }, [n, goFlow, place, still])
  useLayoutEffect(() => { place() }, [place])
  useEffect(() => () => cancelAnimationFrame(F.current.raf), [])
  useEffect(() => {
    const el = row.current
    if (!el) return
    const st = F.current
    const down = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('button') || target.closest('[data-pick]')) return
      const card = target.closest('[data-card]')
      st.drag = { x: e.clientX, pos: st.pos, moved: false, card: cards.current.indexOf(card as HTMLDivElement) }; el.setPointerCapture(e.pointerId); goFlow()
    }
    const move = (e: PointerEvent) => {
      const d = st.drag
      if (!d) return
      const dx = (e.clientX - d.x) / scale()
      if (Math.abs(dx) > 4) d.moved = true
      let p = d.pos - dx / (cw * 0.42)
      if (p < 0) p = -Math.pow(-p, 0.6) * 0.5
      if (p > n - 1) p = n - 1 + Math.pow(p - (n - 1), 0.6) * 0.5
      st.pos = p
    }
    const up = () => {
      if (!st.drag) return
      const tapped = !st.drag.moved && st.drag.card >= 0 && st.drag.card !== Math.round(st.target) ? st.drag.card : -1
      const tgt = tapped >= 0 ? tapped : Math.max(0, Math.min(n - 1, Math.round(st.pos)))
      if (tgt !== Math.round(st.drag.pos)) play('blink')
      st.target = tgt; setFocus(tgt)
      setTimeout(() => { st.drag = null; goFlow() }, 0)
    }
    const click = (e: MouseEvent) => { if (st.drag?.moved) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', click, true)
    }
  }, [cw, n, goFlow, to]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── the bag's springs: the squash when something lands, the lean toward what you carry, its mouth opening ──
  const B = useRef({ squash: spring(340, 10), lean: spring(200, 14), mouth: spring(220, 15), swing: spring(150, 4.5), raf: 0 })
  const shown = lines.slice(-3)
  const paintBag = useCallback(() => {
    const { squash, lean, mouth, swing } = B.current
    if (bodyEl.current) bodyEl.current.style.transform = `rotate(${lean.x * 6}deg) scale(${1 + squash.x * 0.06 + mouth.x * 0.03}, ${1 - squash.x * 0.08 - mouth.x * 0.02})`
    const hs = `translateY(${squash.x * 10}px) rotate(${lean.x * 8 + swing.x * 6}deg) scaleX(${1 + mouth.x * 0.14}) scaleY(${1 - squash.x * 0.25})`
    if (handleBack.current) handleBack.current.style.transform = hs
    if (handleFront.current) handleFront.current.style.transform = hs
    const k = shown.length
    peeks.current.forEach((el, i) => {
      if (!el) return
      const m = i - (k - 1) / 2
      el.style.transform = `translate(${m * (BW * 0.2 + mouth.x * 18) + lean.x * 10}px, ${-(mouth.x * 22) - (i % 2) * 7 + squash.x * 18}px) rotate(${m * (10 + mouth.x * 10) + lean.x * 8}deg)`
    })
  }, [shown.length, BW])
  const runBag = useCallback(() => {
    const st = B.current
    if (st.raf) return
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(32, now - last) / 1000; last = now
      let busy = false
      for (const sp of [st.squash, st.lean, st.mouth, st.swing]) {
        for (let k = 0; k < 2; k++) { sp.v += (sp.k * (sp.to - sp.x) - sp.c * sp.v) * (dt / 2); sp.x += sp.v * (dt / 2) }
        if (Math.abs(sp.to - sp.x) > 0.0008 || Math.abs(sp.v) > 0.0008) busy = true
        else { sp.x = sp.to; sp.v = 0 }
      }
      paintBag()
      st.raf = busy ? requestAnimationFrame(frame) : 0
    }
    st.raf = requestAnimationFrame(frame)
  }, [paintBag])
  useLayoutEffect(() => { paintBag() }, [paintBag, lines])
  useEffect(() => () => cancelAnimationFrame(B.current.raf), [])
  const thud = () => {
    if (still) return
    const st = B.current
    st.squash.v += 4.6; st.swing.v += (Math.random() > 0.5 ? 1 : -1) * 4.5
    runBag()
  }

  // ── where things are, in the component's own coordinates ──
  // the component may be scaled (a preview, a thumbnail): measure in its own, unscaled pixels
  const scale = () => { const el = wrap.current!; return el.getBoundingClientRect().width / el.offsetWidth || 1 }
  const local = (r: DOMRect): Rect => { const w = wrap.current!.getBoundingClientRect(), k = scale(); return { x: (r.left - w.left) / k, y: (r.top - w.top) / k, w: r.width / k, h: r.height / k } }
  const mouth = () => { const r = local(bodyEl.current!.getBoundingClientRect()); return { x: r.x + r.w / 2, y: r.y + 14 } }

  // ── into the bag ──
  const put = (p: Product, size?: string) => {
    const k = `${p.id}${size ? `-${size}` : ''}`
    setLines((all) => (all.some((l) => l.key === k) ? all.map((l) => (l.key === k ? { ...l, qty: l.qty + 1 } : l)) : [...all, { key: k, product: p, size, qty: 1 }]))
    thud()
    play('blob')
  }
  const add = (p: Product, size?: string) => {
    if (paid) return
    const i = products.findIndex((x) => x.id === p.id)
    const tile = tiles.current[i]
    if (still || !tile || !wrap.current) { put(p, size); return }
    setFlights((all) => [...all, { key: key.current++, product: p, size, from: local(tile.getBoundingClientRect()) }])
  }
  useImperativeHandle(ref, () => ({ add: (p, size) => add(p, size ?? p.sizes?.[0]) }))
  const flightRef = (f: Flight) => (el: HTMLDivElement | null) => {
    if (!el || el.dataset.flying) return
    el.dataset.flying = '1'
    const m = mouth()
    const dx = m.x - (f.from.x + f.from.w / 2), dy = m.y - (f.from.y + f.from.h / 2)
    const a = el.animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(0deg)' },
        { transform: `translate(${dx * 0.5}px, ${Math.min(dy * 0.5, 0) - 90}px) scale(0.8) rotate(${dx > 0 ? 10 : -10}deg)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.22) rotate(0deg)` },
      ],
      { duration: 640, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' },
    )
    B.current.mouth.to = 1; runBag()
    a.onfinish = () => { setFlights((all) => all.filter((x) => x.key !== f.key)); B.current.mouth.to = 0; put(f.product, f.size) }
  }

  // ── carrying a picture by hand ──
  const G = useRef({ x: 0, y: 0, tx: 0, ty: 0, tilt: 0, near: 0, s: 1, start: { x: 0, y: 0, w: 0, h: 0 }, off: { x: 0, y: 0 }, down: { x: 0, y: 0 }, moved: false, hot: false, raf: 0, product: null as Product | null })
  const paintGhost = () => {
    const g = G.current
    if (ghost.current) ghost.current.style.transform = `translate(${g.x}px, ${g.y}px) rotate(${g.tilt}deg) scale(${g.s})`
  }
  const follow = () => {
    const g = G.current
    if (g.raf) return
    const frame = () => {
      const vx = (g.tx - g.x) * 0.35
      g.x += vx; g.y += (g.ty - g.y) * 0.35
      g.tilt += (Math.max(-18, Math.min(18, vx * 1.6)) - g.tilt) * 0.25
      // lifted it grows a little; near the bag it shrinks, as if going in
      g.s += ((g.moved ? 1.06 : 1) - g.near * 0.58 - g.s) * 0.22
      paintGhost()
      g.raf = requestAnimationFrame(frame)
    }
    g.raf = requestAnimationFrame(frame)
  }
  const pick = (e: React.PointerEvent, p: Product, i: number) => {
    if (paid || i !== focus || still) return
    const tile = tiles.current[i]
    if (!tile || !wrap.current) return
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const r = local(tile.getBoundingClientRect())
    const w = wrap.current.getBoundingClientRect(), k = scale()
    const g = G.current
    Object.assign(g, { x: r.x, y: r.y, tx: r.x, ty: r.y, tilt: 0, near: 0, s: 1, start: r, off: { x: (e.clientX - w.left) / k - r.x, y: (e.clientY - w.top) / k - r.y }, down: { x: e.clientX, y: e.clientY }, moved: false, hot: false, product: p })
    setLifted(p.id)
    follow()
  }
  const carry = (e: React.PointerEvent) => {
    const g = G.current
    if (!g.product || !wrap.current || !bodyEl.current) return
    const w = wrap.current.getBoundingClientRect(), k = scale()
    if (!g.moved && Math.hypot(e.clientX - g.down.x, e.clientY - g.down.y) > 5) { g.moved = true; play('boop') }
    g.tx = (e.clientX - w.left) / k - g.off.x; g.ty = (e.clientY - w.top) / k - g.off.y
    // the bag feels it coming
    const m = mouth(), cx = g.tx + g.start.w / 2, cy = g.ty + g.start.h / 2
    const dist = Math.hypot(cx - m.x, cy - m.y)
    const near = Math.max(0, Math.min(1, 1 - (dist - 60) / 300))
    g.near = near
    const br = local(bodyEl.current.getBoundingClientRect())
    const over = cx > br.x - 30 && cx < br.x + br.w + 30 && cy > br.y - HH - 40 && cy < br.y + br.h + 10
    const st = B.current
    st.lean.to = Math.max(-1, Math.min(1, (cx - m.x) / 160)) * near
    st.mouth.to = over ? 1 : near * 0.6
    runBag()
    if (over !== g.hot) { g.hot = over; setHot(over); if (over) play('blink') }
  }
  const drop = () => {
    const g = G.current
    if (!g.product) return
    cancelAnimationFrame(g.raf); g.raf = 0
    const p = g.product, size = sizeOf(p)
    g.product = null
    const st = B.current
    st.lean.to = 0
    const el = ghost.current
    const done = () => { setLifted(null); setHot(false) }
    if (g.hot && el) {
      const m = mouth()
      const a = el.animate(
        [{ transform: el.style.transform }, { transform: `translate(${m.x - g.start.w / 2}px, ${m.y - g.start.h / 2}px) rotate(0deg) scale(0.22)` }],
        { duration: 300, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
      )
      a.onfinish = () => { st.mouth.to = 0; done(); put(p, size) }
    } else if (el && g.moved) {
      st.mouth.to = 0; runBag()
      const a = el.animate(
        [{ transform: el.style.transform }, { transform: `translate(${g.start.x}px, ${g.start.y}px) rotate(0deg) scale(1)` }],
        { duration: 480, easing: SPONGE, fill: 'forwards' },
      )
      a.onfinish = done
    } else { st.mouth.to = 0; runBag(); done() }
  }

  // ── the receipt ──
  const setQty = (k: string, q: number) => {
    if (q <= 0) {
      play('whee')
      setLeaving((l) => [...l, k])
      setTimeout(() => { setLines((all) => all.filter((l) => l.key !== k)); setLeaving((l) => l.filter((x) => x !== k)) }, still ? 0 : 360)
      return
    }
    play('blink')
    setLines((all) => all.map((l) => (l.key === k ? { ...l, qty: q } : l)))
  }
  useEffect(() => { if (phase === 'receipt' && !lines.length && !leaving.length) setPhase('shop') }, [lines.length, leaving.length, phase])
  const openBag = () => { if (!count || hot) return; play('boop'); setPhase('receipt') }
  const pay = async () => {
    if (!lines.length || phase !== 'receipt') return
    setPhase('paying')
    let res: unknown
    try {
      ;[res] = await Promise.all([onCheckout?.(lines), new Promise((r) => setTimeout(r, still ? 0 : 900))])
    } catch {
      setPhase('receipt')
      play('hmm')
      wrap.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 400, easing: 'ease-out' })
      return
    }
    setOrder(typeof res === 'string' || typeof res === 'number' ? String(res) : `SD${Math.floor(1000 + Math.random() * 9000)}`)
    setPhase('paid')
    play('rainbow')
    if (!still) stub.current?.animate(
      [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(26px) rotate(-5deg)' }, { transform: 'translateY(12px) rotate(-2deg)' }],
      { duration: 700, easing: SPONGE, fill: 'forwards' },
    )
  }
  const again = () => { stub.current?.getAnimations().forEach((a) => a.cancel()); setLines([]); setOrder(''); setPhase('shop') }

  const ease = still ? '0s' : `.6s ${SPONGE}`
  const handle = (front: boolean) => {
    const l = front ? 0.26 : 0.33, r = front ? 0.74 : 0.67, top = front ? 3 : -3
    return <path d={`M${BW * l} ${HH + 14} C${BW * (l - 0.03)} ${top} ${BW * (r + 0.03)} ${top} ${BW * r} ${HH + 14}`} fill="none" stroke={t.handle} strokeWidth={3.5} strokeLinecap="round" opacity={front ? 0.9 : 0.25} />
  }
  const lifting = lifted ? products.find((p) => p.id === lifted) : null

  return (
    <div
      ref={wrap}
      className={`relative select-none ${wide ? 'flex items-center' : 'flex flex-col items-center'} ${className}`}
      style={{ width, color: t.text, fontFamily: FONT }}
    >
      <style>{'@keyframes bagdrop-in{from{transform:translateY(70%);opacity:0}to{transform:none;opacity:1}}'}</style>

      {/* ── the products ── */}
      <div style={{ width: flowW }} className="shrink-0">
        <div ref={row} className="relative cursor-grab touch-pan-y active:cursor-grabbing" style={{ height: ch + 10, perspective: cw * 4.2 }} tabIndex={0} aria-label="Products" onKeyDown={(e) => { if (e.key === 'ArrowRight') to(focus + 1); if (e.key === 'ArrowLeft') to(focus - 1) }}>
          {products.map((p, i) => {
            const front = i === focus
            const size = sizeOf(p)
            return (
              <div key={p.id} data-card ref={(el) => { cards.current[i] = el }} className="absolute top-0 will-change-transform" style={{ left: (flowW - cw) / 2, width: cw, height: ch }}>
                <div className="flex h-full flex-col p-2" style={{ background: t.card, borderRadius: 30, boxShadow: `0 0 0 1px ${t.line}, ${t.shadow}`, pointerEvents: front ? 'auto' : 'none' }}>
                  {/* the picture: pick it up and carry it to the bag */}
                  <div
                    ref={(el) => { tiles.current[i] = el }}
                    data-pick
                    className="relative aspect-square w-full touch-none"
                    style={{ cursor: front && !paid ? (lifted === p.id ? 'grabbing' : 'grab') : 'default' }}
                    onPointerDown={(e) => pick(e, p, i)}
                    onPointerMove={carry}
                    onPointerUp={drop}
                    onPointerCancel={drop}
                  >
                    <div className="absolute inset-0 rounded-[22px]" style={{ background: p.tint ?? t.tile }} />
                    <div className="absolute inset-0" style={{ opacity: lifted === p.id ? 0.12 : 1, transition: 'opacity .15s' }}><Pic p={p} size="100%" radius={22} t={t} /></div>
                    {front && !paid ? <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px]" style={{ background: t.card, color: t.soft, opacity: lifted ? 0 : 0.95, transition: 'opacity .2s' }}>Drag to your bag</span> : null}
                  </div>
                  <div className="flex items-baseline justify-between gap-2 px-1.5 pt-3">
                    <p className="truncate text-[16px] font-semibold tracking-[-0.01em]">{p.name}</p>
                    <p className="shrink-0 text-[15px] tabular-nums" style={{ color: t.soft }}>{fmt(p.price)}</p>
                  </div>
                  {/* sizes */}
                  <div className="mt-2.5 flex gap-1.5 px-1.5">
                    {(p.sizes ?? []).map((s) => {
                      const on = s === size
                      return (
                        <button key={s} type="button" onClick={() => { setSizes((all) => ({ ...all, [p.id]: s })); play('blink') }} className="h-7 min-w-7 rounded-full px-2 text-[12px] font-medium transition-transform active:scale-90" style={{ background: on ? accent : t.faint, color: on ? INK : t.text, transition: `background .25s, transform .3s ${SPONGE}` }}>
                          {s}
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-auto flex gap-2 px-0.5 pb-0.5">
                    <button type="button" onClick={() => add(p, size)} disabled={paid} className="h-11 flex-1 rounded-full text-[14px] font-semibold transition-transform active:scale-[0.95] disabled:opacity-40" style={{ background: t.btn, color: t.btnText }}>Add to bag</button>
                    <button
                      type="button"
                      aria-label={saved[p.id] ? 'Saved' : 'Save'}
                      aria-pressed={!!saved[p.id]}
                      onClick={(e) => { const s = !saved[p.id]; setSaved((all) => ({ ...all, [p.id]: s })); onSave?.(p, s); play(s ? 'yep' : 'nope'); e.currentTarget.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.82)' }, { transform: 'scale(1)' }], { duration: 380, easing: SPONGE }) }}
                      className="grid h-11 w-11 place-items-center rounded-full"
                      style={{ boxShadow: `inset 0 0 0 1px ${t.line}` }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={saved[p.id] ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        {/* which one is in front */}
        <div className="mt-4 flex justify-center gap-1.5">
          {products.map((p, i) => (
            <button key={p.id} type="button" aria-label={p.name} onClick={() => to(i)} className="h-1.5 rounded-full" style={{ width: i === focus ? 18 : 6, background: i === focus ? accent : t.line, transition: `width ${ease}, background .3s` }} />
          ))}
        </div>
      </div>

      {/* ── the bag, and the receipt that comes out of it ── */}
      <div className="relative flex shrink-0 flex-col items-center justify-end" style={{ width: bagColW, minHeight: open ? 0 : BH + HH + 40, marginLeft: wide ? GAP : 0, marginTop: wide ? 0 : GAP }}>
        {/* the receipt */}
        <div
          className="relative w-full"
          style={{
            maxWidth: Math.min(360, bagColW - (wide ? 16 : 0)), display: open ? 'block' : 'none',
            filter: `drop-shadow(0 0 0.5px ${t.line}) drop-shadow(0 16px 24px rgba(0,0,0,${theme === 'dark' ? 0.5 : 0.1}))`,
            transformOrigin: '50% 100%',
            animation: open && !still ? `bagdrop-rise .7s ${SPONGE}` : undefined,
          }}
        >
          <style>{'@keyframes bagdrop-rise{from{transform:translateY(40%) scale(.5,.2);opacity:0}to{transform:none;opacity:1}}'}</style>
          <div ref={topRef} className="relative px-5 pb-4 pt-5">
            <svg className="absolute inset-0" width={topSize.w} height={topSize.h} aria-hidden><path d={piece(topSize.w, topSize.h, 'bottom')} fill={t.card} /></svg>
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {!paid ? (
                    <button type="button" aria-label="Back to the bag" onClick={() => setPhase('shop')} className="-ml-1.5 grid h-8 w-8 place-items-center rounded-full transition-transform active:scale-90" style={{ background: t.faint }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
                    </button>
                  ) : null}
                  <p className="text-[17px] font-semibold tracking-[-0.01em]">{paid ? 'Paid, thank you' : 'Your bag'}</p>
                </div>
                <p className="text-[13px] tabular-nums" style={{ color: t.soft }}>{count} {count === 1 ? 'item' : 'items'}</p>
              </div>
              <ul className="mt-3">
                {lines.map((l) => {
                  const gone = leaving.includes(l.key)
                  return (
                    <li key={l.key} className="grid" style={{ gridTemplateRows: gone ? '0fr' : '1fr', transition: still ? 'none' : `grid-template-rows .36s ${SPONGE}` }}>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-3 py-1.5" style={{ opacity: gone ? 0 : 1, transform: gone ? 'scale(1.05, 0.4)' : 'none', transition: 'opacity .25s, transform .3s' }}>
                          <Pic p={l.product} size={50} radius={14} t={t} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold leading-tight">{l.product.name}</p>
                            {l.size ? <p className="mt-0.5 text-[12px]" style={{ color: t.soft }}>Size · {l.size}</p> : null}
                            <p className="mt-0.5 text-[13px] tabular-nums">{fmt(l.product.price * l.qty)}</p>
                          </div>
                          {paid ? <span className="text-[13px] tabular-nums" style={{ color: t.soft }}>×{l.qty}</span> : <Stepper qty={l.qty} onQty={(q) => setQty(l.key, q)} t={t} />}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-2 flex justify-between text-[13px]" style={{ color: t.soft }}><span>Shipping</span><span>{shipping ? fmt(shipping) : 'Free'}</span></div>
            </div>
          </div>
          <div className="relative mx-[18px] h-0" style={{ borderTop: `1.5px dashed ${t.line}`, opacity: paid ? 0 : 1, transition: 'opacity .3s' }} />
          <div ref={stub} style={{ transformOrigin: '12% 0%' }}>
            <div ref={stubRef} className="relative px-5 pb-5 pt-4">
              <svg className="absolute inset-0" width={stubSize.w} height={stubSize.h} aria-hidden><path d={piece(stubSize.w, stubSize.h, 'top')} fill={t.card} /></svg>
              <div className="relative">
                {paid ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 rounded-[16px] px-3.5 py-3" style={{ background: accent, color: INK, animation: still ? undefined : `bagdrop-in .5s ${SPONGE} .25s both` }}>
                      {[['Order', order], ['Items', String(count)], ['Arrives', arrives]].map(([k, v]) => (
                        <div key={k} className="min-w-0"><p className="text-[11px] opacity-60">{k}</p><p className="truncate text-[15px] font-semibold tabular-nums">{v}</p></div>
                      ))}
                    </div>
                    <div className="mt-4 flex h-12 items-stretch" style={{ animation: still ? undefined : `bagdrop-in .5s ${SPONGE} .35s both` }} aria-label={`Order ${order}`}>
                      {bars(order).map((w, i) => <span key={i} style={{ flex: w, background: i % 2 ? 'transparent' : t.text, borderRadius: 1 }} />)}
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[13px] tabular-nums" style={{ color: t.soft }}>{fmt(total)} paid</span>
                      <button type="button" onClick={again} className="h-10 rounded-full px-4 text-[14px] font-medium transition-transform active:scale-95" style={{ boxShadow: `inset 0 0 0 1px ${t.line}` }}>Shop again</button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-end justify-between gap-3">
                    <div><p className="text-[13px]" style={{ color: t.soft }}>Total</p><p className="text-[28px] font-semibold leading-tight tracking-[-0.03em] tabular-nums">{fmt(rolled)}</p></div>
                    <button type="button" onClick={pay} disabled={!lines.length || phase === 'paying'} className="flex h-12 min-w-[132px] items-center justify-center rounded-full px-6 text-[15px] font-semibold transition-transform active:scale-[0.94]" style={{ background: t.btn, color: t.btnText }}>
                      {phase === 'paying' ? <span className="flex gap-1.5" aria-label="Paying">{[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 rounded-full bg-current" style={{ animation: `bagdrop-in .5s ${SPONGE} ${d * 0.12}s infinite alternate` }} />)}</span> : 'Pay'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* the bag */}
        <div
          ref={bagEl}
          className="relative"
          style={{
            width: BW, height: BH + HH, display: open ? 'none' : 'block',
            animation: !open && !still ? `bagdrop-in .5s ${SPONGE}` : undefined,
          }}
        >
          <svg ref={handleBack} className="pointer-events-none absolute left-0 top-0 overflow-visible" width={BW} height={HH + 14} style={{ transformOrigin: '50% 100%' }} aria-hidden>{handle(false)}</svg>
          {/* what's inside, poking out of the mouth */}
          <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top: HH - BW * 0.16 }}>
            {shown.map((l, i) => (
              <div key={l.key} ref={(el) => { peeks.current[i] = el }} className="absolute p-[3px]" style={{ background: t.card, borderRadius: 17, transformOrigin: '50% 100%', boxShadow: `0 0 0 1px ${t.line}, 0 8px 16px -10px rgba(0,0,0,0.3)` }}>
                <Pic p={l.product} size={Math.round(BW * 0.27)} radius={14} t={t} />
              </div>
            ))}
          </div>
          <svg ref={handleFront} className="pointer-events-none absolute left-0 top-0 overflow-visible" width={BW} height={HH + 14} style={{ transformOrigin: '50% 100%' }} aria-hidden>{handle(true)}</svg>
          <div
            ref={bodyEl}
            role="button"
            tabIndex={0}
            aria-label={count ? `Your bag, ${count} items. Open the receipt` : 'Your bag is empty'}
            onClick={openBag}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBag() } }}
            className="absolute inset-x-0 bottom-0 outline-none"
            style={{ height: BH, transformOrigin: '50% 100%', cursor: count ? 'pointer' : 'default' }}
          >
            <svg className="absolute inset-0 overflow-visible" width={BW} height={BH} aria-hidden>
              <path d={bagPath(BW, BH)} fill={t.card} stroke={hot ? t.strong : t.line} strokeWidth={hot ? 2 : 1} style={{ filter: `drop-shadow(0 18px 24px rgba(0,0,0,${theme === 'dark' ? 0.5 : 0.1}))`, transition: 'stroke .2s' }} />
              {/* the folded top */}
              <path d={`M${BW * 0.075} 22 H${BW * 0.925}`} stroke={t.line} strokeWidth={1} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-5 text-center">
              {count ? <span key={count} className="mb-2 grid h-7 min-w-7 place-items-center rounded-full px-2 text-[13px] font-semibold tabular-nums" style={{ background: accent, color: INK, animation: still ? undefined : `bagdrop-in .4s ${SPONGE}` }}>{count}</span> : null}
              <p className="text-[24px] font-semibold tracking-[-0.03em] tabular-nums">{count ? fmt(rolled) : 'Your bag'}</p>
              <p className="mt-1 text-[12px]" style={{ color: t.soft }}>{hot ? 'Drop to add' : count ? 'Tap to check out' : 'Drag a product here'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* the picture you carry */}
      {lifting ? (
        <div ref={ghost} className="pointer-events-none absolute left-0 top-0 z-[300]" style={{ width: G.current.start.w, height: G.current.start.h, transform: `translate(${G.current.x}px, ${G.current.y}px)` }}>
          <div className="h-full w-full" style={{ filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.25))' }}><Pic p={lifting} size="100%" radius={22} t={t} /></div>
        </div>
      ) : null}

      {/* flying in with Add to bag */}
      {flights.map((f) => (
        <div key={f.key} ref={flightRef(f)} className="pointer-events-none absolute z-[300]" style={{ left: f.from.x, top: f.from.y, width: f.from.w, height: f.from.h }}>
          <div className="h-full w-full" style={{ filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.22))' }}><Pic p={f.product} size="100%" radius={22} t={t} /></div>
        </div>
      ))}
    </div>
  )
})
