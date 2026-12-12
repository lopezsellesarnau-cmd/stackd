'use client'

import { useEffect, useLayoutEffect, useState } from 'react'

/**
 * Rolling status card · StackD
 * One card for something that runs: a deploy, a CI run, an export, an order. It comes down once,
 * hinged at the top like it drops from a menu bar. After that, each new status only rolls the big
 * word, letter by letter like an odometer, and each letter's slot grows or shrinks to fit. At the
 * end the card turns green or red. Set `open={false}` and it folds back up.
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type RollingState = 'running' | 'success' | 'failed' | 'canceled'

type Props = {
  /** The big word: BUILDING, TEST, LIVE… Each change rolls in. */
  status: string
  state?: RollingState
  /** Top left, in bold: what runs (a project, a repo). */
  title?: string
  /** Top left, after the title: where (Vercel, GitHub Actions). */
  source?: string
  /** Bottom left, in quotes: the commit or the job. */
  note?: string
  /** Bottom right: a step like "2/3" while it runs. */
  step?: string
  /** Top right. Pass a start time (ms) and it counts while it runs; or a fixed string. */
  startedAt?: number
  time?: string
  /** When it's done, the card links here ("Visit ↗" on success, "Logs ↗" otherwise). */
  href?: string
  linkLabel?: string
  /** Comes down when true, folds back up when false. */
  open?: boolean
  theme?: 'light' | 'dark'
  className?: string
}

const W = 232
const H = 140
const ROLL = 500
const STAGGER = 45
const EASE = 'cubic-bezier(.33,1,.68,1)'
const FONT = '800 50px "Helvetica Neue", Helvetica, Arial, sans-serif'
const COLORS = { success: '#3DDC6A', failed: '#FF4A3D', canceled: '#6B6B6E' }

const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

let ctx: CanvasRenderingContext2D | null = null
/** Width of each letter at 50px, with the word's tight spacing */
function widths(word: string) {
  if (typeof document === 'undefined') return Array.from(word).map(() => 28)
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return Array.from(word).map(() => 28)
  ctx.font = FONT
  return Array.from(word).map((c) => ctx!.measureText(c).width - 50 * 0.045)
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return s < 3600 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
}

export function RollingStatus({ status, state = 'running', title, source, note, step, startedAt, time, href, linkLabel, open = true, theme = 'dark', className = '' }: Props) {
  // the word before and the word now, and how many times it changed (a new key restarts the roll)
  const [roll, setRoll] = useState({ from: '', to: status, n: 0 })
  useLayoutEffect(() => {
    setRoll((r) => (r.to === status ? r : { from: r.to, to: status, n: r.n + 1 }))
  }, [status])

  // shown at all: stays mounted while it folds up
  const [here, setHere] = useState(open)
  useEffect(() => {
    if (open) return setHere(true)
    const id = setTimeout(() => setHere(false), still() ? 0 : 520)
    return () => clearTimeout(id)
  }, [open])

  // the clock while it runs
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (state !== 'running' || startedAt === undefined) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [state, startedAt])

  if (!here) return null

  const done = state !== 'running'
  const dark = theme === 'dark'
  const bg = done ? COLORS[state] : dark ? '#0B0B0A' : '#FFFFFF'
  const ink = state === 'success' ? '#0B0B0A' : done || dark ? '#FFFFFF' : '#0B0B0A'
  const corner = time ?? (startedAt !== undefined && !done ? clock(now - startedAt) : '')
  const right = done ? (href ? linkLabel ?? (state === 'success' ? 'Visit ↗' : 'Logs ↗') : '') : step ?? ''

  // one slot per letter; the word shrinks to fit the card
  const a = Array.from(roll.from), b = Array.from(roll.to)
  const wa = widths(roll.from), wb = widths(roll.to)
  const widest = Math.max(wa.reduce((s, w) => s + w, 0), wb.reduce((s, w) => s + w, 0))
  const size = widest > W - 36 ? Math.floor((50 * (W - 36)) / widest) : 50
  const k = size / 50
  const motion = !still()

  const Tag = done && href ? 'a' : 'div'
  return (
    <div className={`relative ${className}`} style={{ width: W, height: H, perspective: 640 }}>
      <style>{`
@keyframes rs-in{from{transform:translateY(-40px) rotateX(80deg);opacity:0}to{transform:none;opacity:1}}
@keyframes rs-out{from{transform:none;opacity:1}to{transform:translateY(-40px) rotateX(80deg);opacity:0}}
@keyframes rs-up{from{transform:translateY(0)}to{transform:translateY(-100%)}}
@keyframes rs-rise{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes rs-w{from{width:var(--a)}to{width:var(--b)}}
@keyframes rs-dot{0%,100%{opacity:.35}50%{opacity:1}}`}</style>
      <Tag
        {...(Tag === 'a' ? { href, target: '_blank', rel: 'noreferrer' } : {})}
        role="status"
        aria-live="polite"
        aria-label={[title, source, status].filter(Boolean).join(' · ')}
        className="absolute inset-0 block overflow-hidden rounded-[16px] no-underline outline-none focus-visible:ring-2 focus-visible:ring-[#888]/60"
        style={{
          background: bg,
          color: ink,
          transformOrigin: '50% 0',
          boxShadow: dark ? '0 14px 32px rgba(0,0,0,.45)' : '0 0 0 1px rgba(11,11,10,.06), 0 14px 32px rgba(11,11,10,.16)',
          transition: motion ? `background-color 500ms ease, color 500ms ease` : undefined,
          animation: motion ? `${open ? 'rs-in' : 'rs-out'} 520ms ${EASE} both` : undefined,
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        }}
      >
        <div className="absolute left-[13px] right-[13px] top-[11px] flex items-baseline justify-between gap-2 text-[11px] leading-[14px]">
          <span className="min-w-0 truncate">
            {title ? <b className="font-bold">{title}</b> : null}
            {source ? <span className="font-medium">{title ? ' · ' : ''}{source}</span> : null}
          </span>
          <span className="shrink-0 font-medium tabular-nums">{corner}</span>
        </div>

        {/* the word: the old letter rolls up and out, the new one up and in, a little after the one before */}
        <div className="absolute bottom-[30px] left-[11px] flex items-end" style={{ height: 52 * k }}>
          {Array.from({ length: Math.max(a.length, b.length) }, (_, i) => {
            const from = (wa[i] ?? 0) * k, to = (wb[i] ?? 0) * k
            const delay = `${i * STAGGER}ms`
            const run = motion && roll.n > 0
            return (
              <span
                key={`${roll.n}-${i}`}
                aria-hidden
                className="relative block h-full overflow-hidden"
                style={{
                  width: to,
                  ['--a' as string]: `${from}px`,
                  ['--b' as string]: `${to}px`,
                  animation: run ? `rs-w ${ROLL}ms ${EASE} ${delay} both` : undefined,
                }}
              >
                {run && a[i] ? (
                  <span className="absolute bottom-0 left-0" style={{ ...glyph(size), animation: `rs-up ${ROLL}ms ${EASE} ${delay} both` }}>{a[i]}</span>
                ) : null}
                {b[i] ? (
                  <span className="absolute bottom-0 left-0" style={{ ...glyph(size), animation: run ? `rs-rise ${ROLL}ms ${EASE} ${delay} both` : undefined }}>{b[i]}</span>
                ) : null}
              </span>
            )
          })}
          {!done ? (
            <span aria-hidden className="mb-[8px] ml-[4px] block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: '#FFC56B', animation: motion ? 'rs-dot 2s ease-in-out infinite' : undefined }} />
          ) : null}
        </div>

        <div className="absolute bottom-[9px] left-[13px] right-[13px] flex items-baseline justify-between gap-2 text-[9.5px] leading-[12px] opacity-60">
          <span className="min-w-0 truncate">{note ? `“${note}”` : ''}</span>
          <span className="shrink-0">{right}</span>
        </div>
      </Tag>
    </div>
  )
}

const glyph = (size: number): React.CSSProperties => ({
  font: `800 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`,
  letterSpacing: '-0.045em',
  lineHeight: `${size * 1.04}px`,
  whiteSpace: 'pre',
})
