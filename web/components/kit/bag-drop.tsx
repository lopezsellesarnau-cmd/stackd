'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { sounds } from './sounds'

/**
 * Bag drop · StackD Kit (editorial, Dec 2026)
 * A small shop in one piece, editorial: big pictures in a strip, small mono type, a white paper bag. Pick a size and
 * drag a picture to the bag (it shrinks to a thumbnail on the way) or press Add: it slips into the bag, the bag sinks
 * a little with the weight and "BAG (2)" rolls to 3. Tap the bag and a paper slip slides out of it: the lines with
 * − / +, the total, Pay. Paying draws a thin line; then the slip folds and gets its stamp, PAID with the order number.
 *
 *   <BagDrop products={products} onCheckout={async (lines) => (await api.order(lines)).number} />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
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
  /** Put a product in the bag (it slides in from its picture if it's showing). */
  add: (product: Product, size?: string) => void
}

type Props = {
  products?: Product[]
  /** What's in the bag to start with. */
  lines?: BagLine[]
  onChange?: (lines: BagLine[]) => void
  /** Called with Pay. Return a promise: the slip waits for it, and shakes if it fails. Resolve with an order number to show it. */
  onCheckout?: (lines: BagLine[]) => unknown
  /** Called when Save under a picture is pressed (saved or not). */
  onSave?: (product: Product, saved: boolean) => void
  /** Shipping, added to the total. 0 shows "Free". */
  shipping?: number
  /** On the slip after paying. */
  arrives?: string
  currency?: string
  locale?: string
  /** The one colour, kept to the details: the size underline and the stamp. Default: the ink. */
  accent?: string
  theme?: 'light' | 'dark'
  /** Soft sounds (they only play once the user has turned sounds on). Default true. */
  sound?: boolean
  /** From about 700 px the bag sits beside the pictures; narrower, under them. */
  width?: number
  /** Fit exactly this height (a grid card): one row of products, the pictures take the room left over */
  height?: number
  className?: string
}

const photo = (n: number) => `/density/${String(n).padStart(2, '0')}.jpg`
export const SHOP_DEMO: Product[] = [
  { id: 'coat', name: 'Wool coat', price: 235, sizes: ['S', 'M', 'L'], image: photo(1) },
  { id: 'shirt', name: 'Poplin shirt', price: 59, sizes: ['S', 'M', 'L', 'XL'], image: photo(4) },
  { id: 'trousers', name: 'Wide trousers', price: 79, sizes: ['36', '38', '40'], image: photo(7) },
  { id: 'knit', name: 'Ribbed knit', price: 69, sizes: ['S', 'M', 'L'], image: photo(10) },
]

const EASE = 'cubic-bezier(.25,1,.5,1)'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
type Rect = { x: number; y: number; w: number; h: number }
type Flight = { id: number; image: Product['image']; from: Rect; to: Rect; at: Rect }
type Phase = 'shop' | 'slip' | 'paying' | 'paid'
const rectOf = (el: Element | null): Rect | null => {
  const r = el?.getBoundingClientRect()
  return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null
}

export const BagDrop = forwardRef<BagDropHandle, Props>(function BagDrop(
  { products = SHOP_DEMO, lines: initial = [], onChange, onCheckout, onSave, shipping = 0, arrives, currency = 'EUR', locale = 'en-GB', accent, theme = 'light', sound = true, width, height, className = '' },
  ref,
) {
  const dark = theme === 'dark'
  const ink = dark ? '#F2F0EC' : '#141310'
  const mark = accent ?? ink
  const money = (v: number) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(v)
  const play = (n: Parameters<typeof sounds.play>[0]) => sound && sounds.play(n)

  const [lines, setLines] = useState<BagLine[]>(initial)
  const [sizes, setSizes] = useState<Record<string, string | undefined>>({})
  const [saved, setSaved] = useState<Record<string, boolean>>({})
  const [phase, setPhase] = useState<Phase>('shop')
  const [order, setOrder] = useState('')
  const [shake, setShake] = useState(false)
  const [sink, setSink] = useState(0) // bumps on each landing: the bag dips with the weight
  const [flights, setFlights] = useState<Flight[]>([])
  const bag = useRef<HTMLButtonElement>(null)
  const pics = useRef<Record<string, HTMLDivElement | null>>({})
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0)

  const update = (next: BagLine[]) => {
    setLines(next)
    onChange?.(next)
  }
  const put = (p: Product, size?: string) => {
    const key = `${p.id}·${size ?? ''}`
    setLines((ls) => {
      const has = ls.find((l) => l.key === key)
      const next = has ? ls.map((l) => (l === has ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { key, product: p, size, qty: 1 }]
      onChange?.(next)
      return next
    })
    setSink((n) => n + 1)
    play('blob')
  }

  // a picture slips into the bag: from where it is to the bag's mouth, shrinking on the way
  const fly = (p: Product, size: string | undefined, from: Rect) => {
    const b = rectOf(bag.current)
    if (!b || reduced()) return put(p, size)
    const to = { x: b.x + 4, y: b.y + b.h / 2 - 9, w: 12, h: 18 }
    const id = Date.now() + Math.random()
    setFlights((f) => [...f, { id, image: p.image, from, to, at: from }])
    requestAnimationFrame(() => requestAnimationFrame(() => setFlights((f) => f.map((x) => (x.id === id ? { ...x, at: to } : x)))))
    setTimeout(() => {
      setFlights((f) => f.filter((x) => x.id !== id))
      put(p, size)
    }, 560)
  }
  const add = (p: Product, size = sizes[p.id] ?? p.sizes?.[0]) => {
    const from = rectOf(pics.current[p.id])
    if (from) fly(p, size, from)
    else put(p, size)
  }
  useImperativeHandle(ref, () => ({ add }))

  // dragging a picture: a copy follows the finger and shrinks as it nears the bag; over the bag, let go and it drops in
  const [held, setHeld] = useState<{ p: Product; x: number; y: number; w: number; h: number; dx: number; dy: number } | null>(null)
  // a mouse picks it up at once; a finger after a short hold, so a quick swipe still scrolls the page
  const hold = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null)
  const pickUp = (e: RPointerEvent, p: Product) => {
    const r = rectOf(pics.current[p.id])
    if (!r) return
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    setHeld({ p, x: r.x, y: r.y, w: r.w, h: r.h, dx: e.clientX - r.x, dy: e.clientY - r.y })
  }
  const grab = (e: RPointerEvent, p: Product) => {
    if (e.pointerType === 'mouse') return pickUp(e, p)
    e.persist?.()
    const x = e.clientX
    const y = e.clientY
    hold.current = { t: setTimeout(() => pickUp(e, p), 260), x, y }
  }
  const unhold = () => {
    if (hold.current) clearTimeout(hold.current.t)
    hold.current = null
  }
  // while a picture is held, the page mustn't scroll under the finger
  useEffect(() => {
    if (!held) return
    const stop = (ev: TouchEvent) => ev.preventDefault()
    document.addEventListener('touchmove', stop, { passive: false })
    return () => document.removeEventListener('touchmove', stop)
  }, [held])
  const nearBag = (x: number, y: number) => {
    const b = rectOf(bag.current)
    if (!b) return 0
    const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2))
    return Math.max(0, Math.min(1, 1 - (d - 60) / 320))
  }
  const drag = (e: RPointerEvent) => {
    if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 8) unhold() // it's a scroll
    if (held) setHeld({ ...held, x: e.clientX - held.dx, y: e.clientY - held.dy })
  }
  const drop = (e: RPointerEvent) => {
    unhold()
    if (!held) return
    const b = rectOf(bag.current)
    const over = b && e.clientX > b.x - 40 && e.clientX < b.x + b.w + 40 && e.clientY > b.y - 40 && e.clientY < b.y + b.h + 40
    const k = 1 - nearBag(e.clientX, e.clientY) * 0.7
    if (over) fly(held.p, sizes[held.p.id] ?? held.p.sizes?.[0], { x: held.x, y: held.y, w: held.w * k, h: held.h * k })
    setHeld(null)
  }

  const pay = async () => {
    if (phase !== 'slip' || !lines.length) return
    setPhase('paying')
    try {
      const n = await onCheckout?.(lines)
      setOrder(typeof n === 'string' || typeof n === 'number' ? String(n) : String(Math.floor(10000 + Math.random() * 89999)))
      setPhase('paid')
      play('rainbow')
    } catch {
      setPhase('slip')
      setShake(true)
      setTimeout(() => setShake(false), 420)
    }
  }
  const again = () => {
    update([])
    setPhase('shop')
  }
  useEffect(() => {
    if (!lines.length && phase === 'slip') setPhase('shop')
  }, [lines.length, phase])

  const cols = (width ?? 820) >= 700 ? products.length : 2
  const mono = 'font-mono text-[10px] uppercase tracking-[0.14em]'
  const line = dark ? 'border-white/15' : 'border-black/10'
  const paper = dark ? '#1b1a18' : '#FBFAF6'
  const img = (p: Product, cls: string) => (typeof p.image === 'string' ? <img src={p.image} alt={p.name} draggable={false} className={cls} /> : p.image)
  const now = new Date()

  return (
    <div className={`relative ${height ? 'flex flex-col overflow-hidden' : ''} ${dark ? 'bg-[#111] text-[#F2F0EC]' : 'bg-white text-[#141310]'} ${className}`} style={{ width, height }}>
      {/* the header: the shop on the left, the bag on the right (where things are dropped) */}
      <div className={`relative z-20 flex h-14 items-center justify-between border-b ${line} px-5 ${dark ? 'bg-[#111]' : 'bg-white'}`}>
        <span className="text-[15px] font-light tracking-[0.3em]">STACKD</span>
        <button
          ref={bag}
          type="button"
          onClick={() => lines.length && phase !== 'paying' && setPhase(phase === 'shop' ? 'slip' : 'shop')}
          aria-label={`Bag, ${count} items`}
          className={`flex items-center gap-2 ${mono}`}>
          {/* while a picture is held, the bag grows (more as it comes closer) so it's clear where to drop it */}
          <span className="block origin-right" style={{ transform: `scale(${held ? 1.7 + nearBag(held.x + held.dx, held.y + held.dy) * 0.5 : 1})`, transition: `transform 260ms ${EASE}` }}>
          <span key={sink} className="block" style={{ animation: sink && !reduced() ? `bagdrop-sink 520ms ${EASE}` : undefined }}>
            <svg viewBox="0 0 20 22" className="h-[18px] w-[17px]" fill="none" stroke={ink} strokeWidth={1.2} aria-hidden>
              <path d="M3 7h14l1 14H2z" />
              <path d="M7 9V5.5a3 3 0 0 1 6 0V9" />
            </svg>
          </span>
          </span>
          <span>Bag (</span>
          <span className="relative -mx-1.5 inline-block h-[14px] overflow-hidden tabular-nums">
            <span key={count} className="block" style={{ animation: reduced() ? undefined : `bagdrop-roll 380ms ${EASE}` }}>
              {count}
            </span>
          </span>
          <span>)</span>
        </button>
      </div>

      {/* the products: tall columns side by side, split by thin lines */}
      <div className={`grid ${height ? 'min-h-0 flex-1' : ''}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: height ? 'minmax(0, 1fr)' : undefined }}>
        {(height ? products.slice(0, cols) : products).map((p, i) => {
          const size = sizes[p.id] ?? p.sizes?.[0]
          return (
            <div key={p.id} className={`flex min-h-0 flex-col ${i % cols ? `border-l ${line}` : ''} ${i >= cols ? `border-t ${line}` : ''}`}>
              <div
                ref={(el) => {
                  pics.current[p.id] = el
                }}
                onPointerDown={(e) => grab(e, p)}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={() => {
                  unhold()
                  setHeld(null)
                }}
                onContextMenu={(e) => e.preventDefault()}
                className={`${height ? 'min-h-0 flex-1' : 'aspect-[2/3]'} cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing [-webkit-touch-callout:none]`}
                style={{ background: p.tint ?? (dark ? '#1d1d1d' : '#EFEFEC'), opacity: held?.p.id === p.id ? 0.25 : 1, transition: 'opacity 200ms' }}>
                {img(p, 'h-full w-full object-cover')}
              </div>
              <div className={`flex flex-col gap-1 p-3 ${height ? '' : 'flex-1'}`}>
                <div className={`${height ? 'hidden' : 'flex'} justify-between ${mono}`}>
                  <span className="opacity-40">{String(i + 1).padStart(2, '0')}</span>
                  <button
                    type="button"
                    className="opacity-50 hover:opacity-100"
                    onClick={() => {
                      const on = !saved[p.id]
                      setSaved((x) => ({ ...x, [p.id]: on }))
                      onSave?.(p, on)
                    }}>
                    {saved[p.id] ? 'Saved' : 'Save'}
                  </button>
                </div>
                <div className="text-[12px] leading-4">{p.name}</div>
                <div className="text-[12px] tabular-nums opacity-60">{money(p.price)}</div>
                <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2">
                  {(p.sizes ?? []).map((sz) => (
                    <button key={sz} type="button" onClick={() => setSizes((x) => ({ ...x, [p.id]: sz }))} className={`relative ${mono} ${sz === size ? '' : 'opacity-40'}`}>
                      {sz}
                      <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left" style={{ background: mark, transform: `scaleX(${sz === size ? 1 : 0})`, transition: `transform 260ms ${EASE}` }} />
                    </button>
                  ))}
                  <button type="button" onClick={() => add(p)} className={`ml-auto ${mono} underline-offset-4 hover:underline`}>
                    Add
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* the bag, opened: a panel that drops down from the header */}
      {phase === 'slip' || phase === 'paying' ? (
        <div className={`absolute right-0 top-14 z-10 w-full max-w-[360px] border-b border-l ${line} ${dark ? 'bg-[#111]' : 'bg-white'} p-5`} style={{ animation: reduced() ? undefined : `bagdrop-down 420ms ${EASE} both${shake ? ', bagdrop-shake 400ms' : ''}` }}>
          <div className={`flex justify-between ${mono}`}>
            <span>Bag ({count})</span>
            {phase === 'slip' ? (
              <button type="button" onClick={() => setPhase('shop')} className="opacity-50 hover:opacity-100">
                Close
              </button>
            ) : null}
          </div>
          <div className="mt-3 max-h-[220px] overflow-y-auto">
            {lines.map((l) => (
              <div key={l.key} className={`flex items-center gap-3 border-t ${line} py-2.5`}>
                <div className="h-12 w-8 shrink-0 overflow-hidden" style={{ background: l.product.tint ?? '#EFEFEC' }}>
                  {img(l.product, 'h-full w-full object-cover')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px]">{l.product.name}</div>
                  <div className={`${mono} opacity-50`}>{l.size}</div>
                </div>
                <div className={`flex items-center gap-2 ${mono}`}>
                  <button type="button" aria-label="One less" onClick={() => update(lines.flatMap((x) => (x !== l ? [x] : x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : [])))}>
                    −
                  </button>
                  <span className="tabular-nums">{l.qty}</span>
                  <button type="button" aria-label="One more" onClick={() => update(lines.map((x) => (x === l ? { ...x, qty: x.qty + 1 } : x)))}>
                    +
                  </button>
                </div>
                <span className="w-16 text-right text-[12px] tabular-nums">{money(l.qty * l.product.price)}</span>
              </div>
            ))}
          </div>
          <div className={`flex justify-between border-t ${line} pt-3 text-[12px]`}>
            <span className="opacity-60">Shipping</span>
            <span className="tabular-nums">{shipping ? money(shipping) : 'Free'}</span>
          </div>
          <div className="mt-1 flex justify-between text-[15px]">
            <span>Total</span>
            <span className="tabular-nums">{money(subtotal + shipping)}</span>
          </div>
          <button type="button" onClick={pay} className={`relative mt-4 h-11 w-full overflow-hidden ${dark ? 'bg-[#F2F0EC] text-[#141310]' : 'bg-[#141310] text-white'} ${mono}`}>
            {phase === 'paying' ? 'Paying' : `Pay ${money(subtotal + shipping)}`}
            {phase === 'paying' ? <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-current" style={{ animation: 'bagdrop-run 1.2s linear infinite' }} /> : null}
          </button>
        </div>
      ) : null}

      {/* paid: a paper ticket prints out under the bag, torn at both ends */}
      {phase === 'paid' ? (
        <div className="absolute inset-0 z-30 flex items-start justify-end bg-black/10 pr-5 pt-14">
          <div
            className="w-[270px] px-6 py-7 font-mono text-[11px] leading-[1.55] text-[#2a2925] shadow-[0_22px_40px_-22px_rgba(0,0,0,0.45)]"
            style={{
              background: paper,
              color: dark ? '#E8E5DC' : '#2a2925',
              WebkitMask: 'radial-gradient(5px at 50% 0, #0000 98%, #000) 50% 0/10px 51% repeat-x, radial-gradient(5px at 50% 100%, #0000 98%, #000) 50% 100%/10px 51% repeat-x',
              mask: 'radial-gradient(5px at 50% 0, #0000 98%, #000) 50% 0/10px 51% repeat-x, radial-gradient(5px at 50% 100%, #0000 98%, #000) 50% 100%/10px 51% repeat-x',
              animation: reduced() ? undefined : `bagdrop-print 900ms steps(18) both`,
            }}>
            <div className="text-center text-[13px] tracking-[0.3em]">STACKD</div>
            <div className="mt-1 text-center opacity-60">
              {now.toLocaleDateString(locale)} · {now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-center opacity-60">ORDER {order}</div>
            <div className="my-3 border-t border-dashed border-current opacity-40" />
            {lines.map((l) => (
              <div key={l.key}>
                <div className="flex justify-between gap-3">
                  <span className="truncate uppercase">{l.product.name}</span>
                  <span className="tabular-nums">{money(l.qty * l.product.price)}</span>
                </div>
                <div className="opacity-60">
                  {l.qty} × {money(l.product.price)} {l.size ? `· ${l.size}` : ''}
                </div>
              </div>
            ))}
            <div className="my-3 border-t border-dashed border-current opacity-40" />
            <div className="flex justify-between">
              <span>SHIPPING</span>
              <span className="tabular-nums">{shipping ? money(shipping) : 'FREE'}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span>TOTAL</span>
              <span className="tabular-nums">{money(subtotal + shipping)}</span>
            </div>
            <div className="flex justify-between opacity-60">
              <span>PAID</span>
              <span>CARD</span>
            </div>
            <div className="my-3 border-t border-dashed border-current opacity-40" />
            <div className="text-center opacity-60">{arrives ?? 'Arrives in 2–3 days'}</div>
            {/* a barcode made from the order number */}
            <div className="mx-auto mt-3 flex h-9 w-fit items-stretch gap-px" aria-hidden>
              {Array.from(order.repeat(4)).map((d, k) => (
                <span key={k} style={{ width: (Number(d) % 3) + 1, background: 'currentColor', opacity: k % 2 ? 0.9 : 0.6 }} />
              ))}
            </div>
            <div className="mt-1 text-center tracking-[0.3em] opacity-60">{order}</div>
            <div className="mt-3 text-center">THANK YOU</div>
            <button type="button" onClick={again} className="mt-4 w-full text-center underline underline-offset-4 opacity-60 hover:opacity-100">
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      ) : null}

      {/* what's on its way to the bag: dragged, or sliding in after Add. On the page itself (a portal): inside a
          scaled parent "fixed" stops meaning the screen, and on a phone the picture landed in the wrong place */}
      {typeof document === 'undefined'
        ? null
        : createPortal(
            <>
      {held ? (
        <div className="pointer-events-none fixed left-0 top-0 z-50 overflow-hidden shadow-[0_18px_30px_-16px_rgba(0,0,0,0.45)]" style={{ transform: `translate(${held.x}px, ${held.y}px) scale(${1 - nearBag(held.x + held.dx, held.y + held.dy) * 0.7})`, transformOrigin: `${held.dx}px ${held.dy}px`, width: held.w, height: held.h }}>
          {img(held.p, 'h-full w-full object-cover')}
        </div>
      ) : null}
      {flights.map((f) => (
        <div
          key={f.id}
          className="pointer-events-none fixed left-0 top-0 z-50 overflow-hidden"
          style={{ transform: `translate(${f.at.x}px, ${f.at.y}px)`, width: f.at.w, height: f.at.h, opacity: f.at === f.to ? 0.2 : 1, transition: `transform 520ms ${EASE}, width 520ms ${EASE}, height 520ms ${EASE}, opacity 520ms ease-in` }}>
          {typeof f.image === 'string' ? <img src={f.image} alt="" className="h-full w-full object-cover" /> : f.image}
        </div>
      ))}

            </>,
            document.body,
          )}
      <style>{`
        @keyframes bagdrop-sink{0%{transform:translateY(0)}35%{transform:translateY(3px)}100%{transform:translateY(0)}}
        @keyframes bagdrop-roll{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes bagdrop-down{from{transform:translateY(-12px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes bagdrop-shake{0%,100%{translate:0}25%{translate:-6px}75%{translate:6px}}
        @keyframes bagdrop-run{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes bagdrop-print{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
      `}</style>
    </div>
  )
})
