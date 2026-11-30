'use client'

import { useEffect, useRef, useState } from 'react'
import { AsciiBot } from './ascii-bot'
import type { BotShape } from './bot'
import { PixelPromo } from './pixel-promo'
import { sounds } from './sounds'

/**
 * Bot paywall · StackD Kit
 * A quiet paywall with two layouts to choose from.
 *
 * Desktop: two equal halves. On the left, centred, the ASCII Bot (a different shape for each plan), the title and a
 * Monthly / Yearly switch. On the right, the plans as square cards in a vertical flow, each one a picture with a
 * white label in the middle (the plan and its price); the chosen one sits in the middle and tilts toward your
 * cursor, the others lean back above and below it. Under the cards, the plan's features and the button.
 *
 * Mobile: one column. The Bot on top as the hero, the title, the switch, then the cards you swipe sideways.
 *
 * Its own touches: the Bot changes shape as a plan reaches the middle and always starts as plain ink dots (the
 * characters only appear under your cursor); switching to Yearly stamps each paid card with a Pixel promo badge of
 * what it saves; prices roll; choosing squeezes the card and the button turns green with a check. Sounds (off until
 * the speaker is on): a tick as each plan passes the middle, the toggle for billing, a tap and a pop when it's done.
 *
 * React + Tailwind. Comes with the ASCII Bot, Pixel promo and the free StackD sounds. Respects reduced motion.
 */

export type PaywallPlan = {
  id: string
  name: string
  /** Price per month, and per month when billed yearly. 0 is shown as "Free". */
  price: { month: number; year: number }
  /** One line under the name. */
  note?: string
  features: string[]
  /** The card's picture (a painting, a photo of your product…). Without one the card is a soft grey. */
  image?: string
  /** The button's words for this plan. Default "Choose <name>". */
  cta?: string
  /** A small badge on the card, like "Most popular". */
  badge?: string
  /** The Bot's shape for this plan. Default: drop, hexagon, cloud, then the rest of the Bot's shapes. */
  shape?: BotShape
}
export type Billing = 'month' | 'year'

type Props = {
  /** 'desktop': two halves, cards in a vertical flow. 'mobile': one column, cards you swipe sideways. */
  layout?: 'desktop' | 'mobile'
  plans?: PaywallPlan[]
  /** The plan in the middle at the start (its id). Default: the one with a badge, or the first. */
  start?: string
  billing?: Billing
  currency?: string
  title?: string
  subtitle?: string
  /** Called with the chosen plan. Return a Promise and the button waits for it, then says you're on it. */
  onSelect?: (plan: PaywallPlan, billing: Billing) => void | Promise<unknown>
  theme?: 'light' | 'dark'
  /** Width in px, or '100%'. Default 920 (desktop) or 390 (mobile). */
  width?: number | string
  className?: string
}

export const PAYWALL_DEMO: PaywallPlan[] = [
  { id: 'free', name: 'Free', price: { month: 0, year: 0 }, note: 'To try it out', features: ['Up to 3 projects', 'Basic analytics', 'Community support'], cta: 'Stay on Free' },
  { id: 'pro', name: 'Pro', price: { month: 12, year: 9 }, note: 'For one person', features: ['Unlimited projects', 'Advanced analytics', 'Custom domain', 'Priority support'], badge: 'Most popular' },
  { id: 'team', name: 'Team', price: { month: 29, year: 24 }, note: 'For up to 10 people', features: ['Everything in Pro', '10 seats', 'Roles and permissions', 'Single sign-on'] },
]

const SHAPES: BotShape[] = ['drop', 'hexagon', 'cloud', 'circle', 'squircle', 'pill', 'arch', 'triangle', 'clover']
const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif'
const THEMES = {
  light: { page: '#FFFFFF', ink: '#141310', soft: '#F3F2F0', line: 'rgba(20,19,16,.08)', mute: 'rgba(20,19,16,.5)', label: '#FFFFFF' },
  dark: { page: '#141310', ink: '#F2F0EC', soft: '#22211E', line: 'rgba(242,240,236,.1)', mute: 'rgba(242,240,236,.5)', label: '#FFFFFF' },
}
const SPRING = 'cubic-bezier(.3,1.3,.5,1)'
const GREEN = '#34C759'
const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const save = (p: PaywallPlan) => (p.price.month > 0 ? Math.round((1 - p.price.year / p.price.month) * 100) : 0)

// Something that springs in when it appears (a new Bot shape, a new list of features)
function useIn() {
  const [on, setOn] = useState(false)
  useEffect(() => { const r = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(r) }, [])
  return on || calm()
}

// A price that rolls to its new value with a little overshoot
function Price({ value, currency }: { value: number; currency: string }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (calm()) { setShown(value); from.current = value; return }
    const a = from.current, t0 = performance.now(), D = 520
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / D), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
      setShown(a + (value - a) * e)
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return value === 0 && Math.abs(shown) < 0.5 ? <>Free</> : <>{currency}{Math.max(0, Math.round(shown))}</>
}

function Features({ items, color }: { items: string[]; color: string }) {
  const on = useIn()
  return (
    <ul className="flex flex-col gap-2 text-[14px]">
      {items.map((f, k) => (
        <li key={f} className="flex items-center gap-2.5" style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(5px)', transition: `opacity .35s ${k * 50}ms, transform .5s ${SPRING} ${k * 50}ms` }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0" style={{ color }}><path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {f}
        </li>
      ))}
    </ul>
  )
}

// The Bot for the chosen plan: plain ink dots when it appears (characters only under the cursor), with a small spring
function Hero({ shape, size, ink }: { shape: BotShape; size: number; ink: string }) {
  const on = useIn()
  return (
    <div style={{ color: ink, transform: on ? 'scale(1)' : 'scale(.86)', opacity: on ? 1 : 0.4, transition: `transform .6s ${SPRING}, opacity .3s` }}>
      <AsciiBot shape={shape} eyes="tall" glyphs="code" width={size} height={size} size={size > 170 ? 7 : 6} reach={55} />
    </div>
  )
}

export function BotPaywall({
  layout = 'desktop',
  plans = PAYWALL_DEMO,
  start,
  billing: startBilling = 'year',
  currency = '€',
  title = 'Pick your plan',
  subtitle = 'Change or cancel any time.',
  onSelect,
  theme = 'light',
  width,
  className = '',
}: Props) {
  const c = THEMES[theme]
  const mobile = layout === 'mobile'
  const still = calm()
  const startAt = Math.max(0, plans.findIndex((p) => p.id === (start ?? plans.find((q) => q.badge)?.id)))
  const [active, setActive] = useState(startAt)
  const [billing, setBilling] = useState<Billing>(startBilling)
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [drag, setDrag] = useState(0)
  const [tilt, setTilt] = useState({ x: 0, y: 0 }) // the middle card leans toward the cursor, -1 to 1
  const [soundOn, setSoundOn] = useState(false)
  const flow = useRef<HTMLDivElement>(null)
  const grab = useRef<{ at: number; t: number; moved: boolean; id: number } | null>(null)
  const dragged = useRef(false)
  const plan = plans[active]
  const shape = plan.shape ?? SHAPES[active % SHAPES.length]
  const bestSave = Math.max(...plans.map(save))

  // square cards; the distance between plans in the flow
  const CS = mobile ? 230 : 250
  const GAP = mobile ? 196 : 128

  useEffect(() => { setSoundOn(sounds.isEnabled()); return sounds.subscribe(setSoundOn) }, [])
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } sounds.play('tick') }, [active])

  const go = (i: number) => { const n = Math.max(0, Math.min(plans.length - 1, i)); if (n !== active) { setActive(n); setState('idle'); setTilt({ x: 0, y: 0 }) } }
  const pickBilling = (b: Billing) => { if (b === billing) return; setBilling(b); sounds.play(b === 'year' ? 'toggleOn' : 'toggleOff') }

  // scroll moves through the plans (desktop); the page only stops scrolling while there's a plan to move to
  useEffect(() => {
    const el = flow.current
    if (!el || mobile) return
    let acc = 0, last = 0
    const wheel = (e: WheelEvent) => {
      const dir = Math.sign(e.deltaY)
      const can = dir > 0 ? active < plans.length - 1 : active > 0
      if (!can) return
      e.preventDefault()
      acc += e.deltaY
      const now = performance.now()
      if (Math.abs(acc) > 40 && now - last > 260) { go(active + dir); acc = 0; last = now }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  // drag along the flow; the pointer is only captured once it really drags, so a click still lands on its card
  const axis = (e: React.PointerEvent) => (mobile ? e.clientX : e.clientY)
  const down = (e: React.PointerEvent) => { grab.current = { at: axis(e), t: performance.now(), moved: false, id: e.pointerId } }
  const move = (e: React.PointerEvent) => {
    const g = grab.current; if (!g) return
    const d = axis(e) - g.at
    if (!g.moved && Math.abs(d) > 5) { g.moved = true; flow.current?.setPointerCapture(g.id); setTilt({ x: 0, y: 0 }) }
    if (g.moved) setDrag(d)
  }
  const up = (e: React.PointerEvent) => {
    const g = grab.current; grab.current = null
    if (!g) return
    const d = axis(e) - g.at, v = d / Math.max(1, performance.now() - g.t)
    setDrag(0)
    if (!g.moved) return
    dragged.current = true
    const steps = Math.abs(v) > 0.5 ? -Math.sign(d) : -Math.round(d / GAP)
    go(active + steps)
  }
  const tap = (i: number) => { if (dragged.current) { dragged.current = false; return } go(i) }
  const lean = (e: React.PointerEvent<HTMLDivElement>) => {
    if (still || grab.current?.moved || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 })
  }

  const choose = async () => {
    if (state !== 'idle') return
    sounds.play('tap')
    const r = onSelect?.(plan, billing)
    const done = () => { setState('done'); sounds.play('pop') }
    if (r && typeof (r as Promise<unknown>).then === 'function') {
      setState('busy')
      try { await r; done() } catch { setState('idle') }
    } else done()
  }

  // ── the pieces ──
  const bot = <Hero key={`${shape}-${theme}`} shape={shape} size={mobile ? 140 : 200} ink={c.ink} />

  const billingSwitch = (
    <div role="radiogroup" aria-label="Billing" className="relative grid w-fit grid-cols-2 rounded-full p-1 text-[13px] font-medium" style={{ background: c.soft }}>
      <span aria-hidden className="absolute bottom-1 top-1 rounded-full" style={{ left: 4, width: 'calc(50% - 4px)', background: c.page, boxShadow: '0 1px 4px rgba(0,0,0,.12)', transform: `translateX(${billing === 'year' ? '100%' : '0'})`, transition: still ? 'none' : `transform .45s ${SPRING}` }} />
      {(['month', 'year'] as const).map((b) => (
        <button key={b} type="button" role="radio" aria-checked={billing === b} onClick={() => pickBilling(b)} className="relative z-10 flex items-center justify-center gap-1.5 rounded-full px-5 py-1.5 transition-colors" style={{ color: billing === b ? c.ink : c.mute }}>
          {b === 'month' ? 'Monthly' : 'Yearly'}
          {b === 'year' && bestSave > 0 ? <span className="text-[11px] font-semibold" style={{ color: GREEN }}>−{bestSave}%</span> : null}
        </button>
      ))}
    </div>
  )

  const button = (
    <button
      type="button"
      onClick={choose}
      disabled={state === 'busy'}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium active:scale-95"
      style={{ background: state === 'done' ? GREEN : c.ink, color: state === 'done' ? '#fff' : c.page, transition: still ? 'none' : `background .35s, transform .2s ${SPRING}` }}
    >
      {state === 'done' ? (
        <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{`You're on ${plan.name}`}</>
      ) : state === 'busy' ? 'One moment…' : plan.cta ?? `Choose ${plan.name}`}
    </button>
  )

  const speaker = (
    <button
      type="button"
      aria-label={soundOn ? 'Sound off' : 'Sound on'}
      aria-pressed={soundOn}
      onClick={() => { const on = !soundOn; sounds.setEnabled(on); if (on) sounds.play('toggleOn', { force: true }) }}
      className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full transition-colors"
      style={{ background: c.page, boxShadow: `0 0 0 1px ${c.line}`, color: soundOn ? c.ink : c.mute }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        {soundOn ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  )

  // the plans: square picture cards in a flow; the middle one is the chosen plan and tilts toward the cursor
  const plansFlow = (
    <div
      ref={flow}
      role="listbox"
      aria-label="Plans"
      aria-activedescendant={`plan-${plan.id}`}
      tabIndex={0}
      onKeyDown={(e) => {
        const next = mobile ? 'ArrowRight' : 'ArrowDown', prev = mobile ? 'ArrowLeft' : 'ArrowUp'
        if (e.key === next) { e.preventDefault(); go(active + 1) }
        if (e.key === prev) { e.preventDefault(); go(active - 1) }
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { grab.current = null; setDrag(0) }}
      className={`relative shrink-0 select-none outline-none ${mobile ? 'touch-pan-y' : 'touch-pan-x'}`}
      style={{ width: mobile ? '100%' : CS + 60, height: mobile ? CS + 90 : CS + 2 * GAP * 0.62, perspective: 1100 }}
    >
      {plans.map((p, i) => {
        const pos = i - active + drag / GAP // 0 = in the middle
        const d = Math.min(Math.abs(pos), 2)
        const mid = Math.abs(pos) < 0.5
        const squeeze = mid && state === 'busy'
        const t = mid ? tilt : { x: 0, y: 0 }
        const lift = mobile
          ? `translate3d(${pos * GAP}px, 0, ${-d * 170}px) rotateY(${-pos * 28 + t.x * 12}deg) rotateX(${-t.y * 12}deg)`
          : `translate3d(0, ${pos * GAP}px, ${-d * 170}px) rotateX(${-pos * 30 - t.y * 12}deg) rotateY(${t.x * 12}deg)`
        return (
          <div
            key={p.id}
            id={`plan-${p.id}`}
            role="option"
            aria-selected={mid}
            onClick={() => tap(i)}
            onPointerMove={mid ? lean : undefined}
            onPointerLeave={mid ? () => setTilt({ x: 0, y: 0 }) : undefined}
            className="absolute left-1/2 top-1/2 cursor-pointer overflow-hidden rounded-[20px] text-left"
            style={{
              width: CS,
              height: CS,
              marginLeft: -CS / 2,
              marginTop: -CS / 2,
              background: c.soft,
              boxShadow: mid ? '0 30px 60px -28px rgba(0,0,0,.45)' : '0 12px 30px -20px rgba(0,0,0,.3)',
              zIndex: 10 - Math.round(d * 2),
              opacity: 1 - d * (mobile ? 0.45 : 0.4),
              transform: `${lift} scale(${squeeze ? 0.95 : 1})`,
              transition: still || drag ? 'none' : `transform ${mid && (tilt.x || tilt.y) ? '.18s ease-out' : `.6s ${SPRING}`}, opacity .35s, box-shadow .35s`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.image ? <img src={p.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" /> : null}
            {/* the plan, on a white label in the middle */}
            <div className="absolute left-1/2 top-1/2 min-w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-[14px] px-4 py-3 text-center" style={{ background: c.label, color: '#141310', boxShadow: '0 10px 24px -12px rgba(0,0,0,.35)' }}>
              <p className="text-[12px] font-medium" style={{ opacity: 0.55 }}>{p.badge ?? p.note ?? ''}</p>
              <p className="text-[19px] font-semibold tracking-[-0.01em]">{p.name}</p>
              <p className="mt-0.5 text-[15px] tabular-nums">
                <Price value={billing === 'year' ? p.price.year : p.price.month} currency={currency} />
                {p.price.month > 0 ? <span className="text-[12px]" style={{ opacity: 0.55 }}> / month</span> : null}
              </p>
            </div>
            {/* yearly stamps each paid plan with what it saves, as a Pixel promo badge */}
            {billing === 'year' && save(p) > 0 ? (
              <div className="pointer-events-none absolute right-3 top-3 rotate-[-6deg]">
                <PixelPromo key={`${p.id}-${billing}`} text={`-${save(p)}%`} cell={mobile ? 3.6 : 4} dots={3} />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )

  const details = (
    <div className="flex w-full flex-col gap-5">
      <Features key={plan.id} items={plan.features} color={GREEN} />
      {button}
      <p className="text-center text-[12px]" style={{ color: c.mute }}>{billing === 'year' && plan.price.month > 0 ? `Billed ${currency}${plan.price.year * 12} a year` : 'No card needed to start'}</p>
    </div>
  )

  return (
    <div
      className={`relative overflow-hidden rounded-[32px] ${className}`}
      style={{ width: width ?? (mobile ? 390 : 920), maxWidth: '100%', background: c.page, color: c.ink, fontFamily: FONT, boxShadow: `0 0 0 1px ${c.line}` }}
    >
      {speaker}
      {mobile ? (
        <div className="flex flex-col items-center px-6 pb-7 pt-9 text-center">
          {bot}
          <h3 className="mt-4 text-[28px] font-semibold leading-[1.1] tracking-[-0.025em]">{title}</h3>
          <p className="mt-1.5 text-[14px]" style={{ color: c.mute }}>{subtitle}</p>
          <div className="mt-5">{billingSwitch}</div>
          <div className="-mx-6 mt-1 w-[calc(100%+48px)] overflow-hidden [-webkit-mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)] [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]">{plansFlow}</div>
          <div className="mt-4 w-full text-left">{details}</div>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {/* left: who's asking, centred in its half */}
          <div className="flex flex-col items-center justify-center px-10 py-12 text-center">
            {bot}
            <h3 className="mt-6 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h3>
            <p className="mt-2 text-[15px]" style={{ color: c.mute }}>{subtitle}</p>
            <div className="mt-7">{billingSwitch}</div>
          </div>
          {/* right: the plans, then what the chosen one gives you and the button */}
          <div className="flex flex-col items-center justify-center px-10 py-10" style={{ background: c.soft }}>
            {plansFlow}
            <div className="mt-6 w-full max-w-[290px]">{details}</div>
          </div>
        </div>
      )}
    </div>
  )
}
