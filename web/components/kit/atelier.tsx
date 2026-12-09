'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

/**
 * Atelier · StackD Kit · editorial
 * A clothing store's dashboard, laid out like a fashion magazine and alive: today's takings roll up digit by digit as
 * orders come in, each new order slides in at the top with its garment, size and city, the bestsellers slide past
 * each other when the ranking changes, the stock grid by size fades as it sells (the last units turn red), and the
 * day's sales draw themselves hour by hour against yesterday's.
 *
 *   <AtelierDashboard brand="Atelier" />
 *
 * React + Tailwind, no other libraries. Phone to desktop, light and dark, respects reduced motion.
 */

export type AtelierProduct = { name: string; price: number; image?: string }

const DEFAULT_PRODUCTS: AtelierProduct[] = [
  { name: 'Camel blazer', price: 89.95, image: '/product/camel-1.jpg' },
  { name: 'Ivory suit', price: 119, image: '/product/cream-1.jpg' },
  { name: 'Ink suit', price: 129, image: '/product/ink-1.jpg' },
  { name: 'Sun tracksuit', price: 59.95, image: '/density/01.jpg' },
  { name: 'Shirt dress', price: 69.95, image: '/density/04.jpg' },
  { name: 'Sand coat', price: 149, image: '/density/08.jpg' },
  { name: 'Rib knit', price: 49.95, image: '/density/07.jpg' },
]

type Props = {
  /** The store's name, set large in the corner. */
  brand?: string
  /** What you sell; pictures are optional (a block of colour stands in). */
  products?: AtelierProduct[]
  theme?: 'light' | 'dark'
  /** Fixed height (it scrolls inside). Leave it out to grow with its content. */
  height?: number
  className?: string
}

const SANS = '"IBM Plex Sans", system-ui, sans-serif'
const SERIF = '"Didot", "Bodoni 72", "Bodoni MT", "Bodoni Moda", Georgia, serif'
const MONO = '"IBM Plex Mono", ui-monospace, monospace'
const SIZES = ['XS', 'S', 'M', 'L', 'XL']
const CITIES = ['Madrid', 'Paris', 'Milano', 'London', 'Lisboa', 'Berlin', 'Amsterdam', 'København', 'Barcelona', 'New York', 'Tokyo', 'Seoul']
const HOURS = Array.from({ length: 13 }, (_, i) => 9 + i) // 9:00 to 21:00
const RED = '#B23A2E'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Seeded numbers, so the first render is the same on the server and in the browser
const seed = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x) }
// A shop's day: busy at lunch and after work
const shape = (h: number) => 0.35 + Math.exp(-((h - 13) ** 2) / 5) * 0.8 + Math.exp(-((h - 19) ** 2) / 4) * 1
const eur = (n: number, dec = 2) => n.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec })
const pad = (n: number) => String(n).padStart(2, '0')

type Order = { id: number; p: number; size: string; city: string; qty: number; at: string }

/** A number whose digits roll to their new value, like a mechanical counter */
function Roll({ text, still }: { text: string; still: boolean }) {
  const chars = text.split('')
  return (
    <span className="inline-flex" aria-label={text} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {chars.map((ch, i) => {
        const key = chars.length - i
        if (!/\d/.test(ch)) return <span key={`s${key}${ch}`} aria-hidden>{ch}</span>
        return (
          <span key={key} aria-hidden className="relative inline-block overflow-hidden" style={{ height: '1em', lineHeight: '1em' }}>
            <span className="invisible">0</span>
            <span className="absolute left-0 top-0" style={{ transform: `translateY(${-+ch}em)`, transition: still ? 'none' : `transform ${700 + (i % 3) * 90}ms cubic-bezier(.2,.8,.2,1)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <span key={d} className="block" style={{ height: '1em' }}>{d}</span>)}
            </span>
          </span>
        )
      })}
    </span>
  )
}

function Pic({ p, className = '' }: { p: AtelierProduct; className?: string }) {
  const [bad, setBad] = useState(false)
  const tint = `hsl(${Math.round(seed(p.name.length * 7) * 360)} 14% 78%)`
  return p.image && !bad ? (
    <img src={p.image} alt="" draggable={false} onError={() => setBad(true)} className={`object-cover ${className}`} />
  ) : (
    <span className={`block ${className}`} style={{ background: tint }} />
  )
}

export function AtelierDashboard({ brand = 'Atelier', products = DEFAULT_PRODUCTS, theme = 'light', height, className = '' }: Props) {
  const dark = theme === 'dark'
  const c = dark
    ? { bg: '#0B0A09', ink: '#F2F0EC', ink3: '242,240,236', mute: 'rgba(242,240,236,.5)', line: 'rgba(242,240,236,.14)', soft: '#151412' }
    : { bg: '#FFFFFF', ink: '#111111', ink3: '17,17,17', mute: 'rgba(17,17,17,.5)', line: 'rgba(17,17,17,.12)', soft: '#F4F3F0' }
  const P = products.length

  // Width: the layout follows the box it's in, not the window
  const root = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(1200)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const narrow = w < 680
  const wide = w >= 1040

  // The day so far (seeded), then live
  const [now, setNow] = useState({ h: 15, m: 42, date: '' })
  const [hourly, setHourly] = useState(() => HOURS.map((h, i) => (h <= 15 ? Math.round(shape(h) * 1150 * (0.85 + seed(i) * 0.3)) : 0)))
  const yesterday = useMemo(() => HOURS.map((h, i) => Math.round(shape(h) * 1080 * (0.8 + seed(i + 40) * 0.35))), [])
  const [units, setUnits] = useState(() => products.map((_, i) => Math.round(40 + seed(i + 9) * 90)))
  const init = useMemo(() => products.map((_, i) => SIZES.map((_, s) => Math.round(6 + seed(i * 5 + s) * 22 * (s === 2 ? 1.4 : s === 0 || s === 4 ? 0.6 : 1)))), [products])
  const [stock, setStock] = useState(() => init.map((r, i) => r.map((n, s) => (i === 2 && s === 1 ? 2 : i === 5 && s === 4 ? 0 : n))))
  const [hit, setHit] = useState<{ p: number; s: number; k: number } | null>(null)
  const [orders, setOrders] = useState<Order[]>(() =>
    [0, 1, 2, 3, 4].map((k) => ({ id: -k, p: Math.floor(seed(k + 70) * P), size: SIZES[Math.floor(seed(k + 80) * 5)], city: CITIES[Math.floor(seed(k + 90) * CITIES.length)], qty: seed(k + 99) > 0.8 ? 2 : 1, at: `15:${pad(41 - k * 3)}` })),
  )
  const [count, setCount] = useState(214)
  const [byCity, setByCity] = useState(() => CITIES.map((_, i) => Math.round(4 + seed(i + 120) * 30)))
  const [returns, setReturns] = useState(3.8)
  const revenue = hourly.reduce((a, b) => a + b, 0) + 0.35
  const still = typeof window !== 'undefined' && reduced()

  // Orders keep coming in
  useEffect(() => {
    // the date is today's; the shop's clock starts mid-afternoon and moves on a minute or two with each order
    setNow((t) => ({ ...t, date: new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) }))
    let clock = 15 * 60 + 42
    let id = 1
    let tm: ReturnType<typeof setTimeout>
    const tick = () => {
      const p = Math.floor(Math.pow(Math.random(), 1.4) * P)
      const s = [0, 1, 2, 2, 2, 3, 3, 4][Math.floor(Math.random() * 8)]
      const qty = Math.random() > 0.82 ? 2 : 1
      const ci = Math.floor(Math.pow(Math.random(), 1.3) * CITIES.length)
      clock = clock >= 20 * 60 + 50 ? 15 * 60 + 42 : clock + 1 + Math.floor(Math.random() * 2)
      const hh = Math.floor(clock / 60)
      const mm = clock % 60
      setStock((st) => {
        if (st[p][s] <= 0) return st
        const next = st.map((r) => r.slice())
        next[p][s] = Math.max(0, next[p][s] - qty)
        return next
      })
      setHit({ p, s, k: id })
      setOrders((o) => [{ id: id++, p, size: SIZES[s], city: CITIES[ci], qty, at: `${hh}:${pad(mm)}` }, ...o].slice(0, 6))
      setUnits((u) => u.map((n, i) => (i === p ? n + qty : n)))
      setCount((n) => n + 1)
      setByCity((b) => b.map((n, i) => (i === ci ? n + 1 : n)))
      setNow((t) => ({ ...t, h: hh, m: mm }))
      setHourly((hs) => {
        const at = HOURS.indexOf(hh)
        return hs.map((v, i) => (i === at ? v + Math.round(products[p].price * qty) : v))
      })
      if (Math.random() > 0.7) setReturns((r) => Math.max(2.4, Math.min(5.2, +(r + (Math.random() - 0.5) * 0.2).toFixed(1))))
      // now and then a sold-out size comes back in
      if (Math.random() > 0.9) setStock((st) => st.map((r, i) => r.map((n, j) => (n === 0 ? init[i][j] : n))))
      tm = setTimeout(tick, 1700 + Math.random() * 1600)
    }
    tm = setTimeout(tick, 1200)
    return () => clearTimeout(tm)
  }, [P, products, init])

  const rank = useMemo(() => {
    const order = products.map((_, i) => i).sort((a, b) => units[b] - units[a])
    const r: number[] = []
    order.forEach((p, k) => { r[p] = k })
    return r
  }, [units, products])
  const cityRank = useMemo(() => {
    const r: number[] = []
    CITIES.map((_, i) => i).sort((a, b) => byCity[b] - byCity[a]).forEach((ci, k) => { r[ci] = k })
    return r
  }, [byCity])
  const maxUnits = Math.max(...units)
  const basket = revenue / count
  const nowIdx = HOURS.indexOf(now.h)

  // ── The pieces ──────────────────────────────────────────────────────────────────────────────────────────────
  const label = 'text-[10px] uppercase tracking-[0.14em]'
  const section = (title: string, aside?: ReactNode) => (
    <div className="mb-4 flex items-baseline justify-between border-b pb-2" style={{ borderColor: c.ink }}>
      <span className={label}>{title}</span>
      {aside ? <span className="text-[10px] tracking-[0.04em]" style={{ color: c.mute, fontFamily: MONO }}>{aside}</span> : null}
    </div>
  )

  const big = narrow ? 58 : wide ? 92 : 76
  const [whole, cents] = eur(revenue).split(',')
  const hero = (
    <div>
      {section('Today', now.date || 'Live')}
      <div className="flex items-start font-extralight leading-none tracking-[-0.04em]" style={{ fontSize: big }}>
        <Roll text={whole} still={still} />
        <span className="ml-1 mt-[0.12em] flex flex-col text-[0.24em] leading-[1.1] tracking-[-0.01em]">
          <span>,<Roll text={cents} still={still} /></span>
          <span className={label} style={{ fontSize: 10, color: c.mute }}>EUR</span>
        </span>
      </div>
      <div className="mt-6 grid grid-cols-3 border-t" style={{ borderColor: c.line }}>
        {[
          ['Orders', String(count), '+12%'],
          ['Avg. basket', eur(basket), '+4%'],
          ['Returns', eur(returns, 1) + '%', '−0.6'],
        ].map(([k, v, d], i) => (
          <div key={k} className="pt-3" style={{ borderLeft: i ? `1px solid ${c.line}` : undefined, paddingLeft: i ? 12 : 0 }}>
            <div className={label} style={{ color: c.mute }}>{k}</div>
            <div className="mt-1 text-[26px] font-light leading-none tracking-[-0.02em]"><Roll text={v} still={still} /></div>
            <div className="mt-1 text-[10px]" style={{ fontFamily: MONO, color: c.mute }}>{d}{narrow ? '' : ' vs. yesterday'}</div>
          </div>
        ))}
      </div>
    </div>
  )

  // Sales by hour: today's line against yesterday's, drawn up to now
  const CW = 600
  const CH = 190
  const top = Math.max(...yesterday, ...hourly) * 1.12
  const x = (i: number) => (i / (HOURS.length - 1)) * CW
  const y = (v: number) => CH - (v / top) * CH
  const line = (vals: number[], upto: number) => vals.slice(0, upto + 1).map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
  const todayPath = line(hourly, nowIdx)
  const chart = (
    <div>
      {section('Sales by hour', <span><span style={{ color: c.ink }}>— today</span> &nbsp;- - yesterday</span>)}
      <svg viewBox={`-8 -10 ${CW + 16} ${CH + 34}`} className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id="at-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.ink} stopOpacity=".10" />
            <stop offset="1" stopColor={c.ink} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={0} x2={CW} y1={CH * (1 - f)} y2={CH * (1 - f)} stroke={c.line} strokeWidth={1} />)}
        <line x1={0} x2={CW} y1={CH} y2={CH} stroke={c.ink} strokeWidth={1} />
        <path d={line(yesterday, HOURS.length - 1)} fill="none" stroke={c.mute} strokeWidth={1} strokeDasharray="3 4" />
        <path d={`${todayPath} L${x(nowIdx)} ${CH} L0 ${CH} Z`} fill="url(#at-fill)" style={{ transition: 'd 700ms cubic-bezier(.2,.8,.2,1)' }} />
        <path className="at-draw" d={todayPath} fill="none" stroke={c.ink} strokeWidth={1.6} pathLength={1} style={{ transition: 'd 700ms cubic-bezier(.2,.8,.2,1)' }} />
        <line x1={x(nowIdx)} x2={x(nowIdx)} y1={0} y2={CH} stroke={c.ink} strokeWidth={1} strokeDasharray="1 3" />
        <circle className="at-pulse" cx={x(nowIdx)} cy={y(hourly[nowIdx])} r={4} fill={c.ink} style={{ transition: 'cy 700ms cubic-bezier(.2,.8,.2,1)' }} />
        {HOURS.map((h, i) => (i % 2 === 0 ? <text key={h} x={x(i)} y={CH + 22} textAnchor={i === 0 ? 'start' : i === HOURS.length - 1 ? 'end' : 'middle'} fontSize={narrow ? 19 : 11} fill={c.mute} style={{ fontFamily: MONO }}>{h}:00</text> : null))}
      </svg>
    </div>
  )

  const live = (
    <div>
      {section('Live orders', <span className="flex items-center gap-[6px]"><span className="at-pulse inline-block h-[6px] w-[6px] rounded-full" style={{ background: RED }} />{now.h}:{pad(now.m)}</span>)}
      <div>
        {orders.map((o, k) => {
          const p = products[o.p]
          return (
            <div key={o.id} className={o.id > 0 && k === 0 ? 'at-in' : ''} style={{ overflow: 'hidden' }}>
              <div className="flex items-center gap-3 border-b py-[9px]" style={{ borderColor: c.line }}>
                <Pic p={p} className="h-[46px] w-[34px] shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] leading-tight">{p.name}</div>
                  <div className="mt-[3px] text-[10px] uppercase tracking-[0.1em]" style={{ color: c.mute }}>{o.size} · {o.city}{o.qty > 1 ? ` · ×${o.qty}` : ''}</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px]" style={{ fontFamily: MONO }}>{eur(p.price * o.qty)} EUR</div>
                  <div className="mt-[3px] text-[10px]" style={{ fontFamily: MONO, color: c.mute }}>{o.at}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  // Bestsellers: every product has a card; the top three show, and they slide when the ranking changes
  const SHOW = narrow ? 2 : 3
  const best = (
    <div>
      {section('Bestsellers', 'Units today')}
      <div className="relative overflow-hidden">
        <div aria-hidden className="invisible" style={{ width: `calc((100% - ${(SHOW - 1) * 12}px) / ${SHOW})` }}>
          <div style={{ aspectRatio: '3 / 4' }} />
          <div className="mt-2 text-[12px]">&nbsp;</div>
          <div className="mt-[6px] h-px" />
        </div>
        {products.map((p, i) => {
          const r = rank[i]
          const shown = r < SHOW
          return (
            <div
              key={p.name}
              className="absolute top-0"
              style={{
                width: `calc((100% - ${(SHOW - 1) * 12}px) / ${SHOW})`,
                transform: `translateX(calc(${Math.min(r, SHOW)} * (100% + 12px))) translateY(${shown ? 0 : 14}px)`,
                opacity: shown ? 1 : 0,
                transition: still ? 'none' : 'transform 900ms cubic-bezier(.65,0,.25,1), opacity 500ms',
                zIndex: SHOW - r,
              }}
            >
              <div className="relative overflow-hidden" style={{ aspectRatio: '3 / 4', background: c.soft }}>
                <Pic p={p} className="absolute inset-0 h-full w-full" />
                <span className="absolute left-2 top-1 text-[34px] leading-none text-white" style={{ fontFamily: SERIF, textShadow: '0 1px 12px rgba(0,0,0,.25)' }}>{pad(r + 1)}</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="truncate text-[12px]">{p.name}</span>
                <span className="text-[11px]" style={{ fontFamily: MONO }}><Roll text={String(units[i])} still={still} /></span>
              </div>
              <div className="mt-[6px] h-px w-full" style={{ background: c.line }}>
                <div className="h-px" style={{ width: `${(units[i] / maxUnits) * 100}%`, background: c.ink, transition: 'width 700ms cubic-bezier(.2,.8,.2,1)' }} />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-10">
        {section('By city', 'Orders today')}
        <div className="relative" style={{ height: 5 * 26 }}>
          {CITIES.map((city, i) => {
            const r = cityRank[i]
            const max = Math.max(...byCity)
            return (
              <div key={city} className="absolute inset-x-0 flex items-center gap-3 text-[11px]" style={{ height: 26, transform: `translateY(${Math.min(r, 5) * 26}px)`, opacity: r < 5 ? 1 : 0, transition: still ? 'none' : 'transform 700ms cubic-bezier(.65,0,.25,1), opacity 400ms' }}>
                <span className="w-[18px] text-[10px]" style={{ fontFamily: MONO, color: c.mute }}>{pad(r + 1)}</span>
                <span className="w-[84px] truncate">{city}</span>
                <span className="h-px flex-1" style={{ background: c.line }}>
                  <span className="block h-px" style={{ width: `${(byCity[i] / max) * 100}%`, background: c.ink, transition: 'width 700ms cubic-bezier(.2,.8,.2,1)' }} />
                </span>
                <span className="w-[24px] text-right" style={{ fontFamily: MONO }}>{byCity[i]}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  // Stock by size: each cell fades as it sells; the last units turn red; sold out is crossed through
  const stockGrid = (
    <div>
      {section('Stock by size', 'Units left')}
      <div className="grid gap-px" style={{ gridTemplateColumns: `minmax(0, 1.6fr) repeat(${SIZES.length}, minmax(0, 1fr))` }}>
        <span />
        {SIZES.map((s) => <span key={s} className="pb-1 text-center text-[10px] tracking-[0.1em]" style={{ color: c.mute }}>{s}</span>)}
        {products.map((p, i) => (
          <div key={p.name} className="contents">
            <span className="truncate pr-2 text-[11px] leading-[30px]">{p.name}</span>
            {SIZES.map((s, j) => {
              const n = stock[i][j]
              const f = Math.min(1, n / Math.max(1, init[i][j]))
              const low = n > 0 && n <= 3
              const a = n === 0 ? 0 : 0.03 + f * 0.13
              const isHit = hit && hit.p === i && hit.s === j
              return (
                <span
                  key={isHit ? `${s}-${hit!.k}` : s}
                  className={`relative flex h-[30px] items-center justify-center text-[11px] ${isHit && !still ? 'at-hit' : ''}`}
                  style={{
                    fontFamily: MONO,
                    background: `rgba(${c.ink3},${a})`,
                    color: low ? RED : c.ink,
                    boxShadow: low ? `inset 0 0 0 1px ${RED}` : undefined,
                    transition: 'background 600ms, color 600ms',
                    ['--at' as string]: c.ink,
                  }}
                  title={`${p.name} ${s}: ${n}`}
                >
                  {n === 0 ? (
                    <span className="absolute inset-0" style={{ background: `linear-gradient(to top right, transparent calc(50% - .5px), ${c.line} 50%, transparent calc(50% + .5px))` }} />
                  ) : low ? (
                    <span>{n}<span className="ml-[2px] text-[8px] uppercase">left</span></span>
                  ) : (
                    n
                  )}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-[10px] uppercase tracking-[0.1em]" style={{ color: c.mute }}>
        <span className="flex items-center gap-[6px]"><span className="h-[8px] w-[8px]" style={{ background: `rgba(${c.ink3},.16)` }} />In stock</span>
        <span className="flex items-center gap-[6px]"><span className="h-[8px] w-[8px]" style={{ boxShadow: `inset 0 0 0 1px ${RED}` }} />Last units</span>
        <span className="flex items-center gap-[6px]"><span className="h-[8px] w-[8px]" style={{ background: `linear-gradient(to top right, transparent calc(50% - .5px), ${c.mute} 50%, transparent calc(50% + .5px))`, boxShadow: `inset 0 0 0 1px ${c.line}` }} />Sold out</span>
      </div>
    </div>
  )

  const NAV = ['Overview', 'Orders', 'Products', 'Stock', 'Customers']
  const [tab, setTab] = useState('Overview')
  return (
    <div
      ref={root}
      className={`relative w-full ${className}`}
      style={{ height, overflowY: height ? 'auto' : undefined, background: c.bg, color: c.ink, fontFamily: SANS, padding: narrow ? '18px 16px 24px' : '28px 36px 36px' }}
    >
      <style>{`
        @keyframes at-in{from{max-height:0;opacity:0;transform:translateY(-8px)}to{max-height:80px;opacity:1;transform:none}}
        .at-in{animation:at-in 650ms cubic-bezier(.2,.8,.2,1) both}
        @keyframes at-hit{0%{box-shadow:inset 0 0 0 2px var(--at);transform:scale(1.06)}100%{transform:none}}
        .at-hit{animation:at-hit 700ms cubic-bezier(.2,.8,.2,1)}
        @keyframes at-pulse{0%,100%{opacity:1}50%{opacity:.25}}
        .at-pulse{animation:at-pulse 1.6s ease-in-out infinite}
        @keyframes at-draw{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}
        .at-draw{animation:at-draw 1.6s cubic-bezier(.4,0,.2,1) both}
        @media (prefers-reduced-motion:reduce){.at-in,.at-hit,.at-pulse,.at-draw{animation:none!important}}
      `}</style>

      {/* Masthead */}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b pb-4" style={{ borderColor: c.ink }}>
        <span className="uppercase leading-[0.8] tracking-[-0.02em]" style={{ fontFamily: SERIF, fontSize: narrow ? 40 : 58 }}>{brand}</span>
        <nav className={`flex gap-5 ${narrow ? 'w-full overflow-x-auto' : ''}`}>
          {NAV.map((n) => (
            <button key={n} type="button" onClick={() => setTab(n)} className={`${label} whitespace-nowrap pb-1 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4`} style={{ borderBottom: `1px solid ${tab === n ? c.ink : 'transparent'}`, color: tab === n ? c.ink : c.mute, transition: 'color 200ms, border-color 200ms' }}>
              {n}
            </button>
          ))}
        </nav>
      </header>

      {/* Today and the day's curve */}
      <div className="mt-8 grid gap-10" style={{ gridTemplateColumns: wide ? 'minmax(0,5fr) minmax(0,7fr)' : 'minmax(0,1fr)' }}>
        {hero}
        {chart}
      </div>

      {/* Orders, bestsellers, stock */}
      <div className="mt-12 grid gap-10" style={{ gridTemplateColumns: wide ? 'minmax(0,4fr) minmax(0,5fr) minmax(0,4fr)' : narrow ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1fr)' }}>
        {live}
        {best}
        <div style={{ gridColumn: !wide && !narrow ? '1 / -1' : undefined }}>{stockGrid}</div>
      </div>
    </div>
  )
}
