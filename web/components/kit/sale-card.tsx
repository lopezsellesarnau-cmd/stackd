'use client'

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

/**
 * Sale card · StackD
 * A sale as a bank card: your business where the card number goes, the amount big where VISA goes,
 * today's sales by hour along the bottom and today's total. It drops in on a hinge, then floats, tilting
 * a little; the cursor tilts it and a sheen of light follows. A new amount rolls in like an odometer and
 * its hour rises in rainbow. Set `open={false}` and it folds back up.
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

type Props = {
  /** The amount, in the currency's main unit: 59 or 7.5 */
  amount: number
  currency?: string
  /** Your business, top left */
  business?: string
  /** A square logo; the business's first letter if there's none */
  logo?: string
  /** Under the amount: what was sold, and where */
  product?: string
  from?: string
  /** Today's total, bottom right */
  today?: number
  /** Today's sales by hour (24 numbers); `hour` is the one this sale is in, it rises in rainbow */
  hours?: number[]
  hour?: number
  /** Tilt toward the cursor */
  tilt?: boolean
  open?: boolean
  href?: string
  className?: string
}

const W = 226
const H = 142
const EASE = 'cubic-bezier(.33,1,.68,1)'
const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

function money(n: number, currency: string, plus = false) {
  const s = new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n)
  return (plus ? '+' : '') + s
}

/** Characters that roll up like an odometer when the text changes, from the right */
function Odometer({ text, style, delay = 0 }: { text: string; style: CSSProperties; delay?: number }) {
  const [r, setR] = useState({ from: '', to: text, n: 0 })
  useLayoutEffect(() => setR((p) => (p.to === text ? p : { from: p.to, to: text, n: p.n + 1 })), [text])
  const n = Math.max(r.from.length, r.to.length)
  const a = r.from.padStart(n), b = r.to.padStart(n)
  const motion = !still()
  return (
    <span aria-label={text} className="inline-flex" style={style}>
      {Array.from({ length: n }, (_, i) => {
        const roll = motion && a[i] !== b[i]
        const d = `${delay + (n - 1 - i) * 50}ms`
        return (
          <span key={`${r.n}-${i}`} aria-hidden className="relative inline-block overflow-hidden" style={{ height: '1.1em' }}>
            <span className="invisible block whitespace-pre">{b[i].trim() ? b[i] : a[i]}</span>
            {roll ? <span className="absolute inset-0 whitespace-pre" style={{ animation: `sc-out 500ms ${EASE} ${d} both` }}>{a[i]}</span> : null}
            <span className="absolute inset-0 whitespace-pre" style={roll ? { animation: `sc-in 500ms ${EASE} ${d} both` } : undefined}>{b[i]}</span>
          </span>
        )
      })}
    </span>
  )
}

export function SaleCard({ amount, currency = 'EUR', business = 'Your shop', logo, product, from, today, hours, hour, tilt = true, open = true, href, className = '' }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLElement>(null)
  const sheen = useRef<HTMLSpanElement>(null)
  const [here, setHere] = useState(open)

  useEffect(() => {
    if (open) return setHere(true)
    const id = setTimeout(() => setHere(false), still() ? 0 : 620)
    return () => clearTimeout(id)
  }, [open])

  // the cursor's pull, eased
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  useEffect(() => {
    if (!tilt) return
    const move = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect()
      if (!r) return
      const dx = (e.clientX - (r.left + r.width / 2)) / 260, dy = (e.clientY - (r.top + r.height / 2)) / 200
      const near = Math.abs(dx) < 1.4 && Math.abs(dy) < 1.6
      mouse.current.tx = near ? clamp(dx, -0.6, 0.6) : 0
      mouse.current.ty = near ? clamp(dy, -0.6, 0.6) : 0
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [tilt])

  // drop on the hinge, float, fold: one clock, transforms only
  const opened = useRef({ at: 0, out: 0 })
  useEffect(() => {
    const now = performance.now()
    if (open) opened.current = { at: now, out: 0 }
    else opened.current.out = now
  }, [open])
  useEffect(() => {
    if (!here) return
    const motion = !still()
    let raf = 0
    const tick = (now: number) => {
      const o = opened.current, m = mouse.current
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12
      const ease = (x: number) => 1 - (1 - clamp(x)) ** 3, io = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x))
      const k = motion ? ease((now - o.at) / 600) * (1 - (o.out ? io((now - o.out) / 600) : 0)) : 1
      const t = now / 1000
      const rx = (1 - k) * 80 + (motion ? k * (Math.sin(t * 1.3) * 3 - m.y * 18) : 0)
      const ry = motion ? k * (Math.sin(t * 0.9) * 4 + m.x * 22) : 0
      if (card.current) {
        card.current.style.transform = `translateY(${(1 - k) * -40}px) rotateX(${rx}deg) rotateY(${ry}deg)`
        card.current.style.opacity = String(motion ? clamp(k * 1.6) : open ? 1 : 0)
      }
      const since = (now - o.at) / 1000
      const at = clamp(0.5 + ry / 60 - (rx - (1 - k) * 80) / 80 + (since < 2 ? (since - 1.2) * 0.6 : 0))
      if (sheen.current) sheen.current.style.backgroundPosition = `${100 - at * 100}% 0`
      raf = requestAnimationFrame(tick)
    }
    // only while the card is on screen: off screen it would float for nobody
    const el = card.current
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) raf = requestAnimationFrame(tick)
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0 }
    })
    if (el) io.observe(el)
    else raf = requestAnimationFrame(tick)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [here, open])

  if (!here) return null
  const bars = hours ?? []
  const top = Math.max(1, ...bars)
  const Tag = href ? 'a' : 'div'

  return (
    <div ref={box} className={`relative ${className}`} style={{ width: W, height: H, perspective: 700 }}>
      <style>{`@keyframes sc-in{from{transform:translateY(100%)}to{transform:none}}@keyframes sc-out{from{transform:none}to{transform:translateY(-100%)}}@keyframes sc-rise{from{transform:scaleY(0)}60%{transform:scaleY(1.15)}to{transform:scaleY(1)}}`}</style>
      <Tag
        ref={card as never}
        {...(href ? { href, target: '_blank', rel: 'noreferrer' } : {})}
        role="status"
        aria-label={`${business}: ${money(amount, currency, true)}${product ? `, ${product}` : ''}${today !== undefined ? `. Today ${money(today, currency)}` : ''}`}
        className="absolute inset-0 block overflow-hidden rounded-[14px] no-underline outline-none focus-visible:ring-2 focus-visible:ring-[#888]/60"
        style={{
          transformOrigin: '50% 0',
          willChange: 'transform',
          background: 'radial-gradient(75% 62% at 70% 0%,#ff3d9a 0%,#ff74b899 45%,transparent 100%),linear-gradient(180deg,#ff5aa8 0%,#ffb2d5 38%,#f6eefa 62%,#cfe0ff 100%)',
          boxShadow: '0 18px 34px -10px rgba(0,0,0,.55), inset 0 0 0 .5px rgba(255,255,255,.4)',
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        }}
      >
        <span className="absolute left-[14px] top-[12px] flex items-center gap-[7px] text-[11px] font-semibold text-white/90">
          {logo ? <img src={logo} alt="" className="h-[18px] w-[18px] rounded-[5px] object-cover" /> : (
            <span className="grid h-[18px] w-[18px] place-items-center rounded-[5px] bg-white text-[10px] font-extrabold text-[#ff3d9a]">{business.slice(0, 1).toUpperCase()}</span>
          )}
          <span className="max-w-[100px] truncate">{business}</span>
        </span>

        <span className="absolute right-[13px] top-[8px] text-white">
          <Odometer text={money(amount, currency, true)} delay={open ? 450 : 0} style={{ font: 'italic 700 27px "Helvetica Neue",Helvetica,Arial,sans-serif', letterSpacing: '-0.04em', lineHeight: 1.05 }} />
        </span>
        <span className="absolute right-[14px] top-[42px] max-w-[150px] text-right text-[9.5px] leading-[12px] text-white/85">
          {product ? <span className="block truncate">{product}</span> : null}
          {from ? <span className="block truncate">{from}</span> : null}
        </span>

        {bars.length ? (
          <span aria-hidden className="absolute bottom-[14px] left-[14px] flex h-[22px] w-[120px] items-end gap-[2px]">
            {bars.map((v, i) => (
              <i
                key={`${i}-${amount}-${hour}`}
                className="block flex-1 rounded-[1.5px]"
                style={{
                  height: 3 + (18 * v) / top,
                  transformOrigin: '50% 100%',
                  background: i === hour ? 'linear-gradient(180deg,#ff3d9a,#a78bfa 55%,#5ee7ff)' : 'rgba(59,79,154,.2)',
                  animation: i === hour && !still() ? `sc-rise 800ms ${EASE} 800ms both` : undefined,
                }}
              />
            ))}
          </span>
        ) : null}

        {today !== undefined ? (
          <span className="absolute bottom-[12px] right-[14px] text-right text-[9px] leading-[1.2] text-[#2d3c78]">
            Today
            <span className="block">
              <Odometer text={money(today, currency)} delay={1000} style={{ font: '700 15px "Helvetica Neue",Helvetica,Arial,sans-serif', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }} />
            </span>
          </span>
        ) : null}

        {/* the sheen: a band of light that moves with the tilt */}
        <span
          ref={sheen}
          aria-hidden
          className="pointer-events-none absolute -inset-[20%]"
          style={{ mixBlendMode: 'screen', backgroundImage: 'linear-gradient(105deg,transparent 35%,rgba(94,231,255,.3) 42%,rgba(255,255,255,.75) 48%,rgba(255,122,217,.55) 53%,rgba(255,197,107,.3) 58%,transparent 65%)', backgroundSize: '300% 100%' }}
        />
      </Tag>
    </div>
  )
}
