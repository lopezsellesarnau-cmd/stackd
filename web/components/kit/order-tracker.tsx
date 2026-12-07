'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Order tracker · StackD Kit
 * Where an order is, editorial: the status in big thin type, the steps on one thin line that draws itself to where
 * the order is, with a small dot riding at its end. Each step it reaches takes its date. When the order moves on, the
 * line runs on from where it was and the status is set again letter by letter. Delivered, and a stamp lands on it.
 * Under the line: what's in the order, and the carrier's tracking number with Copy.
 * Wide: the line runs across. Below 600 px it runs down, with the steps beside it.
 *
 *   <OrderTracker number="48213" steps={steps} current={2} eta="Thu 12 Dec" items={items} carrier="DHL" tracking="JJD0003900" />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type OrderStep = {
  label: string
  /** Shown once the step is reached. */
  date?: string
  /** A short line under the date, for the step the order is at (where it is, who has it). */
  note?: string
}
export type OrderItem = { name: string; image?: string; detail?: string }

type Props = {
  number: string
  steps: OrderStep[]
  /** The step the order is at (0 = the first). The last step is delivered. */
  current: number
  eta?: string
  items?: OrderItem[]
  carrier?: string
  tracking?: string
  theme?: 'light' | 'dark'
  /** Fit exactly this height (a grid card): the status at the top, the steps spread to the bottom */
  height?: number
  className?: string
}

const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const STEP_MS = 420 // the line's time per step it runs over
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function OrderTracker({ number, steps, current, eta, items, carrier, tracking, height, theme = 'light', className = '' }: Props) {
  const ink = theme === 'dark' ? '#F2F0EC' : '#111'
  const paper = theme === 'dark' ? '#0B0A09' : '#FFF'
  const root = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(900)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.offsetWidth))
    ro.observe(el)
    setW(el.offsetWidth)
    return () => ro.disconnect()
  }, [])
  const down = w < 600
  const last = steps.length - 1
  const at = Math.max(0, Math.min(last, current))
  const delivered = at === last

  // The line starts empty and runs to the step; later it runs on from where it was.
  // `from` is where this run started (for when each step lights up), `dur` how long it takes.
  const [run, setRun] = useState({ shown: 0, from: 0, dur: 0 })
  useEffect(() => {
    // one update a frame after mount or change: the new duration and the new end go in together, so the
    // transition runs from where the line is with the time this run needs
    const id = requestAnimationFrame(() => setRun((l) => ({ shown: at, from: l.shown, dur: reduced() ? 0 : STEP_MS * Math.max(1, Math.abs(at - l.shown)) + 200 })))
    return () => cancelAnimationFrame(id)
  }, [at])
  const { shown, dur } = run
  const p = last ? shown / last : 1
  // when the line reaches step i on this run
  const delayFor = (i: number) => {
    if (!dur) return 0
    const span = Math.abs(shown - run.from) || 1
    return Math.max(0, ((i - run.from) / span) * (dur - 200))
  }

  const [copied, setCopied] = useState(false)
  const copy = async () => {
    if (!tracking) return
    try { await navigator.clipboard.writeText(tracking) } catch { /* not allowed here: still show it */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  const line = { background: `color-mix(in srgb, ${ink} 16%, transparent)` }
  const mark = (i: number) => {
    const on = i <= shown
    return {
      background: on ? ink : paper,
      boxShadow: `inset 0 0 0 1px ${on ? ink : `color-mix(in srgb, ${ink} 30%, transparent)`}`,
      transition: `background 200ms ${EASE} ${on ? delayFor(i) : 0}ms, box-shadow 200ms ${EASE} ${on ? delayFor(i) : 0}ms`,
    }
  }
  const stepText = (s: OrderStep, i: number) => {
    const on = i <= shown
    return (
      <>
        <span style={{ opacity: on ? 1 : 0.4, transition: `opacity 300ms ${EASE} ${on ? delayFor(i) : 0}ms` }}>{s.label}</span>
        {s.date ? (
          <span className="font-mono text-[10px] normal-case tracking-[0.02em]" style={{ opacity: on ? 0.6 : 0, transition: `opacity 300ms ${EASE} ${on ? delayFor(i) + 120 : 0}ms` }}>{s.date}</span>
        ) : null}
        {s.note && i === at ? (
          <span key={`${at}-${s.note}`} className="text-[10px] normal-case tracking-normal opacity-60" style={{ animation: `ot-in 420ms ${EASE} ${delayFor(i) + 220}ms both` }}>{s.note}</span>
        ) : null}
      </>
    )
  }

  return (
    <div ref={root} className={`relative ${height ? 'overflow-hidden' : ''} ${className}`} style={{ color: ink, background: paper, height }}>
      <style>{`@keyframes ot-in{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
@keyframes ot-stamp{0%{opacity:0;transform:rotate(-9deg) scale(1.7)}55%{opacity:1;transform:rotate(-9deg) scale(.94)}100%{opacity:1;transform:rotate(-9deg) scale(1)}}
@media (prefers-reduced-motion: reduce){.ot-a{animation:none!important}}`}</style>

      <div className={`flex flex-col ${height ? 'h-full justify-between gap-4 p-5' : down ? 'gap-8 p-5' : 'gap-12 p-8'}`}>
        {/* the order and where it is */}
        <div className="relative flex items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-[11px] uppercase tracking-[0.08em]">Order <span className="font-mono normal-case tracking-[0.02em] opacity-60">Nº {number}</span></span>
            <h2 className={`font-light leading-[0.95] tracking-[-0.02em] ${down ? 'text-[40px]' : 'text-[64px]'}`} aria-live="polite">
              <Letters key={steps[at].label} text={steps[at].label} />
            </h2>
          </div>
          {eta && !delivered ? (
            <span className="shrink-0 pb-1.5 text-right text-[11px] uppercase tracking-[0.08em]">
              <span className="opacity-50">Arrives</span><br />{eta}
            </span>
          ) : null}
          {/* the stamp mounts once the line is on its way to the end, and lands as it arrives */}
          {delivered && shown === last ? (
            <span
              key={`stamp-${number}`}
              className={`ot-a absolute right-0 top-0 flex flex-col items-center border-[1.5px] px-3 py-2 text-[11px] uppercase tracking-[0.22em] ${down ? 'scale-90' : ''}`}
              style={{ borderColor: ink, animation: `ot-stamp 520ms cubic-bezier(.2,.9,.3,1.2) ${dur}ms both` }}
              aria-hidden
            >
              Delivered
              {steps[last].date ? <span className="mt-0.5 font-mono text-[9px] normal-case tracking-[0.04em] opacity-70">{steps[last].date}</span> : null}
            </span>
          ) : null}
        </div>

        {/* the line */}
        {down ? (
          <div className="relative grid gap-y-6 pl-6 text-[11px] uppercase tracking-[0.08em]">
            <span className="absolute bottom-2 left-[3px] top-2 w-px" style={line} />
            <span className="absolute left-[3px] top-2 w-px origin-top" style={{ height: 'calc(100% - 16px)', background: ink, transform: `scaleY(${p})`, transition: `transform ${dur}ms ${EASE}` }} />
            {steps.map((s, i) => (
              <div key={s.label} className="relative flex flex-col gap-1">
                <span className="absolute -left-6 top-[3px] h-[7px] w-[7px]" style={mark(i)} />
                {stepText(s, i)}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[11px] uppercase tracking-[0.08em]">
            <div className="relative mx-[3px] h-[7px]">
              <span className="absolute inset-x-0 top-[3px] h-px" style={line} />
              <span className="absolute inset-x-0 top-[3px] h-px origin-left" style={{ background: ink, transform: `scaleX(${p})`, transition: `transform ${dur}ms ${EASE}` }} />
              {steps.map((s, i) => (
                <span key={s.label} className="absolute top-0 h-[7px] w-[7px] -translate-x-1/2" style={{ left: `${last ? (i / last) * 100 : 0}%`, ...mark(i) }} />
              ))}
            </div>
            <div className="relative mt-4 h-16">
              {steps.map((s, i) => (
                <div
                  key={s.label}
                  // nowrap: placed absolutely and shifted, the end ones would otherwise wrap into a thin column
                  className="absolute top-0 flex flex-col gap-1 whitespace-nowrap"
                  style={{
                    left: `${last ? (i / last) * 100 : 0}%`,
                    // the first and last line up with the ends, the rest sit centred on their mark
                    transform: i === 0 ? 'none' : i === last ? 'translateX(-100%)' : 'translateX(-50%)',
                    alignItems: i === 0 ? 'flex-start' : i === last ? 'flex-end' : 'center',
                    textAlign: i === 0 ? 'left' : i === last ? 'right' : 'center',
                  }}
                >
                  {stepText(s, i)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* what's in it, and the carrier */}
        {items?.length || tracking ? (
          <div className={`flex gap-6 text-[11px] uppercase tracking-[0.08em] ${down ? 'flex-col' : 'items-end justify-between'}`}>
            {items?.length ? (
              <div className="flex gap-3">
                {items.map((it, i) => (
                  <div key={i} className="flex w-[72px] flex-col gap-1.5">
                    <div className="relative aspect-[2/3] w-full overflow-hidden" style={{ background: theme === 'dark' ? '#1A1917' : '#F1F0EE' }}>
                      {it.image ? <img src={it.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" /> : null}
                    </div>
                    <span className="truncate text-[10px]">{it.name}</span>
                    {it.detail ? <span className="-mt-1 text-[10px] opacity-50">{it.detail}</span> : null}
                  </div>
                ))}
              </div>
            ) : <span />}
            {tracking ? (
              <div className="flex items-baseline gap-3">
                {carrier ? <span className="opacity-50">{carrier}</span> : null}
                <span className="font-mono normal-case tracking-[0.02em]">{tracking}</span>
                <button type="button" onClick={copy} className="relative uppercase tracking-[0.08em] underline underline-offset-4">
                  <span style={{ opacity: copied ? 0 : 1, transition: 'opacity 160ms' }}>Copy</span>
                  <span className="absolute left-0 top-0" style={{ opacity: copied ? 1 : 0, transition: 'opacity 160ms' }}>Copied</span>
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** The status, set again letter by letter. */
function Letters({ text }: { text: string }) {
  return (
    <span aria-label={text} className="flex flex-wrap">
      {text.split('').map((ch, i) => (
        <span key={i} aria-hidden className="ot-a inline-block whitespace-pre" style={{ animation: `ot-in 460ms ${EASE} ${i * 26}ms both` }}>{ch}</span>
      ))}
    </span>
  )
}
