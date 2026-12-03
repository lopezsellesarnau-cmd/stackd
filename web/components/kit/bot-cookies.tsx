'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Bot } from './bot'

/**
 * Bot cookies · StackD Kit
 * A cookie banner where the Bot holds the cookie, and the cookie is the consent: every kind of cookie you allow adds
 * its chocolate chips, every one you turn off takes them away. Accept all and the Bot eats it, bite by bite, happy;
 * only the necessary ones and it keeps a plain biscuit and nods. Customize opens a switch for each kind.
 * It remembers the choice (localStorage) and tells you with onChoice.
 *
 * React + Tailwind, needs the Bot. Mouse, touch and keyboard; real switches for screen readers. Respects reduced motion.
 */

export type CookieChoice = { necessary: true; analytics: boolean; marketing: boolean; preferences: boolean }
type Kind = Exclude<keyof CookieChoice, 'necessary'>
export type CookieKind = { key: 'necessary' | Kind; name: string; detail: string }

const KINDS: CookieKind[] = [
  { key: 'necessary', name: 'Necessary', detail: 'Sign-in, your basket, security. Always on.' },
  { key: 'analytics', name: 'Analytics', detail: 'Which pages people use, so we can improve them.' },
  { key: 'marketing', name: 'Marketing', detail: 'Ads that are about things you like.' },
  { key: 'preferences', name: 'Preferences', detail: 'Your language, theme and other settings.' },
]

type Props = {
  title?: string
  body?: string
  /** Where your cookie policy is. Without it there's no link. */
  policyHref?: string
  /** The kinds and their words. Keys are fixed: necessary, analytics, marketing, preferences. */
  kinds?: CookieKind[]
  /** Called once the choice is made (after the Bot's little scene). */
  onChoice?: (choice: CookieChoice) => void
  /** Where the choice is kept. null: not kept, it shows every time. Default "stackd-cookies". */
  storageKey?: string | null
  /** Show it even if a choice is kept (for demos and settings pages). */
  alwaysShow?: boolean
  /** Fixed in the bottom-left corner of the page (default), or in place. */
  floating?: boolean
  /** Start with the switches open (Customize). */
  defaultOpen?: boolean
  /** The switches as they start, e.g. a saved choice on a settings page. Default: all on. */
  defaultChoice?: Partial<Omit<CookieChoice, 'necessary'>>
  theme?: 'light' | 'dark'
  className?: string
}

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
const THEMES = {
  light: { card: '#FFFFFF', ink: '#141310', dim: 'rgba(20,19,16,0.55)', soft: 'rgba(20,19,16,0.05)', line: 'rgba(20,19,16,0.08)' },
  dark: { card: '#1E1D1A', ink: '#F2F0EC', dim: 'rgba(242,240,236,0.55)', soft: 'rgba(242,240,236,0.07)', line: 'rgba(242,240,236,0.1)' },
}
const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// where each kind's chips sit on the cookie (in a 100 box): necessary has its own two, always there
const CHIPS: Record<keyof CookieChoice, [number, number, number][]> = {
  necessary: [[38, 34, 6], [62, 66, 5.5]],
  analytics: [[64, 36, 5], [30, 58, 5.5]],
  marketing: [[50, 52, 6.5], [72, 52, 4.5]],
  preferences: [[44, 72, 5], [52, 26, 4.5]],
}
// the bites, round mouthfuls out of the top-right edge, in order
const BITES = [[86, 22, 17], [92, 46, 15], [76, 8, 14]]

/** The cookie: a biscuit with the chips of what you allowed; bites come out of it while the Bot eats */
function Cookie({ choice, bites, size, crumbs }: { choice: CookieChoice; bites: number; size: number; crumbs: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="block overflow-visible">
      <defs>
        <mask id={`${id}-bite`}>
          <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
          {BITES.slice(0, bites).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#000" />)}
        </mask>
      </defs>
      <g mask={`url(#${id}-bite)`}>
        <circle cx="50" cy="50" r="44" fill="#C98A3F" />
        <circle cx="50" cy="50" r="39" fill="#DCA45A" />
        {(Object.keys(CHIPS) as (keyof CookieChoice)[]).map((k) =>
          CHIPS[k].map(([x, y, r], i) => {
            const on = choice[k]
            return (
              <ellipse key={`${k}${i}`} cx={x} cy={y} rx={r} ry={r * 0.82} fill="#4A2A17"
                style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: on ? 'scale(1)' : 'scale(0)', transition: `transform 520ms cubic-bezier(.34,1.8,.5,1) ${i * 70}ms` }} />
            )
          }),
        )}
      </g>
      {/* crumbs fall from the last bite */}
      {Array.from({ length: crumbs }, (_, i) => (
        <circle key={`c${i}-${bites}`} cx={78 + (i % 3) * 6} cy={36} r={2 + (i % 2)} fill="#C98A3F" className="bc-crumb" style={{ animationDelay: `${i * 60}ms`, ['--dx' as string]: `${(i - 1) * 8}px` }} />
      ))}
    </svg>
  )
}

/** A switch that squishes as it slides */
function Switch({ on, locked, onChange, label, c }: { on: boolean; locked?: boolean; onChange: (v: boolean) => void; label: string; c: (typeof THEMES)['light'] }) {
  const [squish, setSquish] = useState(false)
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label} disabled={locked}
      onClick={() => { if (locked) return; setSquish(true); setTimeout(() => setSquish(false), 200); onChange(!on) }}
      className="relative h-[26px] w-[44px] shrink-0 rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#BE9344] disabled:cursor-not-allowed"
      style={{ background: on ? c.ink : c.soft, boxShadow: on ? undefined : `inset 0 0 0 1px ${c.line}`, opacity: locked ? 0.45 : 1 }}
    >
      <span
        className="absolute top-[3px] h-5 rounded-full"
        style={{
          left: on ? (squish ? 15 : 21) : 3, width: squish ? 26 : 20,
          background: on ? c.card : c.ink, opacity: on ? 1 : 0.35,
          transition: 'left 420ms cubic-bezier(.34,1.6,.5,1), width 200ms ease, background-color 300ms',
        }}
      />
    </button>
  )
}

export function BotCookies({
  title = 'We use cookies',
  body = 'Some keep the site working. Others help us make it better. You choose which ones.',
  policyHref,
  kinds = KINDS,
  onChoice,
  storageKey = 'stackd-cookies',
  alwaysShow = false,
  floating = true,
  defaultOpen = false,
  defaultChoice,
  theme = 'light',
  className = '',
}: Props) {
  const c = THEMES[theme]
  const titleId = useId()
  // hidden until we know there's no choice kept (and on the server), so it never flashes
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const start = (): CookieChoice => ({ necessary: true, analytics: true, marketing: true, preferences: true, ...defaultChoice })
  const [open, setOpen] = useState(defaultOpen) // Customize
  const [choice, setChoice] = useState<CookieChoice>(start)
  const [bites, setBites] = useState(0)
  const [chew, setChew] = useState(0) // the Bot's mouth while it eats
  const [happy, setHappy] = useState(false)
  const [nod, setNod] = useState(false)
  const [busy, setBusy] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => {
    let kept = false
    try { kept = !!(storageKey && localStorage.getItem(storageKey)) } catch { /* private mode: ask */ }
    setShown(alwaysShow || !kept)
  }, [storageKey, alwaysShow])

  const finish = (final: CookieChoice, delay: number) => {
    later(delay, () => setLeaving(true))
    later(delay + 420, () => {
      try { if (storageKey) localStorage.setItem(storageKey, JSON.stringify({ ...final, at: new Date().toISOString() })) } catch { /* not kept */ }
      onChoice?.(final)
      if (alwaysShow) {
        // a demo: come back after a moment, whole again
        later(1600, () => { setBites(0); setHappy(false); setNod(false); setOpen(defaultOpen); setBusy(false); setChoice(start()); setLeaving(false) })
      } else setShown(false)
    })
  }
  // everything allowed: the Bot eats the cookie, three bites, happy
  const eat = (final: CookieChoice) => {
    setBusy(true); setChoice(final); setHappy(true)
    if (calm()) { setBites(3); finish(final, 300); return }
    BITES.forEach((_, i) => {
      later(250 + i * 380, () => { setChew(1); setBites(i + 1) })
      later(250 + i * 380 + 170, () => setChew(0))
    })
    finish(final, 250 + BITES.length * 380 + 300)
  }
  // something turned off: the cookie keeps only its chips, the Bot nods and keeps it
  const keep = (final: CookieChoice) => {
    setBusy(true); setChoice(final)
    if (calm()) { finish(final, 300); return }
    later(450, () => setNod(true))
    later(800, () => setNod(false))
    finish(final, 1100)
  }
  const decide = (final: CookieChoice) => (final.analytics && final.marketing && final.preferences ? eat(final) : keep(final))

  if (!shown) return null
  const rows = kinds.filter((k) => KINDS.some((d) => d.key === k.key))

  return (
    <section
      role="dialog" aria-labelledby={titleId}
      className={`${floating ? 'fixed bottom-4 left-4 z-50' : ''} w-[min(380px,calc(100vw-32px))] rounded-[26px] p-5 ${className}`}
      style={{
        background: c.card, color: c.ink, fontFamily: FONT,
        boxShadow: `0 0 0 1px ${c.line}, 0 18px 50px rgba(20,19,16,0.14)`,
        transform: leaving ? 'translateY(24px) scale(0.96)' : 'none', opacity: leaving ? 0 : 1,
        transition: 'transform 420ms cubic-bezier(.5,0,.75,0), opacity 380ms ease',
      }}
    >
      <style>{CSS}</style>
      <div className="flex items-center gap-4">
        {/* the Bot with its cookie in front */}
        <div className="relative h-[84px] w-[92px] shrink-0">
          <div style={{ transform: nod ? 'translateY(4px) rotate(-4deg)' : 'none', transition: 'transform 300ms cubic-bezier(.34,1.6,.5,1)' }}>
            <Bot size={76} shape="hexagon" eyes="tall" color={c.ink} eyeColor={c.card} happy={happy} mouth={chew} look={busy ? { x: 0.45, y: 0.35 } : undefined} follow={0.6} />
          </div>
          <div className="absolute bottom-[-4px] right-[-4px]" style={{ transform: busy && happy ? 'translate(-6px,-6px) rotate(-12deg)' : 'none', transition: 'transform 300ms cubic-bezier(.34,1.6,.5,1)' }}>
            <Cookie choice={choice} bites={bites} size={54} crumbs={bites ? 3 : 0} />
          </div>
        </div>
        <div className="min-w-0">
          <h2 id={titleId} className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="mt-1 text-[13.5px] leading-[1.4]" style={{ color: c.dim }}>
            {body}{' '}
            {policyHref ? <a href={policyHref} className="underline underline-offset-2" style={{ color: c.ink }}>Cookie policy</a> : null}
          </p>
        </div>
      </div>

      {/* Customize: a switch for each kind; the chips follow */}
      <div className="grid transition-[grid-template-rows] duration-500 [transition-timing-function:cubic-bezier(.34,1.3,.5,1)]" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <ul className="mt-4 flex flex-col gap-1 rounded-[18px] p-1.5" style={{ background: c.soft }} aria-hidden={!open}>
            {rows.map((k) => {
              const locked = k.key === 'necessary'
              const on = locked || choice[k.key as Kind]
              return (
                <li key={k.key} className="flex items-center gap-3 rounded-[14px] px-3 py-2.5" style={{ background: c.card }}>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium">{k.name}</p>
                    <p className="text-[12px] leading-[1.35]" style={{ color: c.dim }}>{k.detail}</p>
                  </div>
                  <Switch on={on} locked={locked} label={k.name} c={c} onChange={(v) => setChoice((x) => ({ ...x, [k.key]: v }))} />
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {open ? (
          <button type="button" disabled={busy} onClick={() => decide(choice)} className="bc-press h-10 flex-1 rounded-full px-4 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ background: c.ink, color: c.card }}>
            Save my choice
          </button>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => decide({ necessary: true, analytics: true, marketing: true, preferences: true })} className="bc-press h-10 flex-1 rounded-full px-4 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ background: c.ink, color: c.card }}>
              Accept all
            </button>
            <button type="button" disabled={busy} onClick={() => decide({ necessary: true, analytics: false, marketing: false, preferences: false })} className="bc-press h-10 flex-1 rounded-full px-4 text-[14px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ background: c.soft, color: c.ink }}>
              Only necessary
            </button>
          </>
        )}
        <button type="button" disabled={busy} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="h-10 w-full rounded-full text-[13px] font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ color: c.dim }}>
          {open ? 'Back' : 'Customize'}
        </button>
      </div>
    </section>
  )
}

const CSS = `
.bc-press{transition:transform 420ms cubic-bezier(.34,1.8,.5,1),opacity 200ms}
.bc-press:active{transform:scale(.94,.9);transition-duration:90ms}
.bc-press:disabled{opacity:.6}
.bc-crumb{animation:bc-crumb 700ms cubic-bezier(.5,0,.8,.6) both}
@keyframes bc-crumb{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),46px);opacity:0}}
@media (prefers-reduced-motion:reduce){.bc-crumb{animation:none;opacity:0}}
`
