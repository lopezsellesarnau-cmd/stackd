'use client'

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'

/**
 * Size guide · StackD Kit
 * Which size, editorial: your height and weight on two tape measures you drag, how you like it to fit, and the size
 * appears huge and thin, rolling to the one that suits you. Under it the size table in small type: a thin frame slides
 * to the recommended column, and a mark in each row shows where your measurements fall.
 *
 *   <SizeGuide onPick={(size) => setSize(size)} />
 *
 * The estimate is a guide from height and weight, not a fitting: pass your own table in `sizes`.
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type SizeRow = { size: string; chest: [number, number]; waist: [number, number]; hips: [number, number] }
export type Fit = 'slim' | 'regular' | 'relaxed'

const DEFAULT_SIZES: SizeRow[] = [
  { size: 'XS', chest: [78, 83], waist: [62, 67], hips: [84, 89] },
  { size: 'S', chest: [84, 89], waist: [68, 73], hips: [90, 95] },
  { size: 'M', chest: [90, 96], waist: [74, 80], hips: [96, 101] },
  { size: 'L', chest: [97, 103], waist: [81, 88], hips: [102, 107] },
  { size: 'XL', chest: [104, 111], waist: [89, 97], hips: [108, 114] },
]

type Props = {
  sizes?: SizeRow[]
  defaultHeight?: number
  defaultWeight?: number
  defaultFit?: Fit
  /** Called with "Choose M" */
  onPick?: (size: string) => void
  /** Labels, for another language */
  labels?: Partial<typeof LABELS>
  theme?: 'light' | 'dark'
  /** Fit exactly this height (a grid card): the chart shows only if there's room for it */
  height?: number
  className?: string
}

const LABELS = {
  title: 'Size guide',
  height: 'Height',
  weight: 'Weight',
  fit: 'Fit',
  fits: { slim: 'Slim', regular: 'Regular', relaxed: 'Relaxed' } as Record<Fit, string>,
  chest: 'Chest',
  waist: 'Waist',
  hips: 'Hips',
  yours: 'Yours',
  choose: (s: string) => `Choose ${s}`,
  chosen: (s: string) => `${s} chosen`,
  note: 'An estimate from height and weight. Measurements in cm.',
}

const EASE = 'cubic-bezier(.25,1,.5,1)'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Body measurements estimated from height (cm) and weight (kg): a guide, good enough to pick between sizes */
function estimate(h: number, w: number) {
  const bmi = w / (h / 100) ** 2
  const chest = 0.36 * h + 2.4 * (bmi - 21) + 30
  return { chest, waist: chest - 18 + (bmi - 21) * 1.2, hips: chest + 4 }
}

function recommend(sizes: SizeRow[], h: number, w: number, fit: Fit) {
  const { chest } = estimate(h, w)
  let best = 0
  sizes.forEach((r, i) => {
    const d = Math.abs((r.chest[0] + r.chest[1]) / 2 - chest)
    const b = Math.abs((sizes[best].chest[0] + sizes[best].chest[1]) / 2 - chest)
    if (d < b) best = i
  })
  const shift = fit === 'slim' ? -1 : fit === 'relaxed' ? 1 : 0
  return Math.min(sizes.length - 1, Math.max(0, best + shift))
}

/** A tape measure you drag sideways (or scroll, or arrow keys); the value sits under the centre mark */
function Tape({ label, unit, value, min, max, onChange, dark }: { label: string; unit: string; value: number; min: number; max: number; onChange: (v: number) => void; dark: boolean }) {
  const PX = 9
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const drag = useRef<{ x: number; v: number } | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v))))
  const down = (e: RPointerEvent) => {
    drag.current = { x: e.clientX, v: value }
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const move = (e: RPointerEvent) => drag.current && set(drag.current.v - (e.clientX - drag.current.x) / PX)
  const ink = dark ? 'bg-white' : 'bg-black'
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.12em] opacity-60">
        <span>{label}</span>
        <span className="tabular-nums">
          {value} {unit}
        </span>
      </div>
      <div
        ref={box}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(value + 1)
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(value - 1)
        }}
        onWheel={(e) => set(value + Math.sign(e.deltaX || e.deltaY))}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        className="relative h-9 cursor-grab touch-none select-none overflow-hidden outline-none active:cursor-grabbing"
        style={{ maskImage: 'linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)' }}>
        <div className="absolute inset-y-0 left-0" style={{ transform: `translateX(${w / 2 - (value - min) * PX}px)`, transition: drag.current ? 'none' : `transform 160ms ${EASE}` }}>
          {Array.from({ length: max - min + 1 }, (_, i) => {
            const n = min + i
            const big = n % 10 === 0
            return (
              <div key={n} className="absolute bottom-0" style={{ left: i * PX }}>
                <div className={`w-px ${ink} ${big ? 'h-4 opacity-70' : n % 5 === 0 ? 'h-2.5 opacity-40' : 'h-1.5 opacity-25'}`} />
                {big ? <span className="absolute -top-4 -translate-x-1/2 font-mono text-[9px] tabular-nums opacity-40">{n}</span> : null}
              </div>
            )
          })}
        </div>
        <div className={`pointer-events-none absolute bottom-0 left-1/2 h-7 w-[1.5px] -translate-x-1/2 ${ink}`} />
      </div>
    </div>
  )
}

export function SizeGuide({ sizes = DEFAULT_SIZES, defaultHeight = 170, defaultWeight = 65, defaultFit = 'regular', onPick, labels, theme = 'light', height, className = '' }: Props) {
  const chart = !height || height >= 620
  const L = { ...LABELS, ...labels }
  const dark = theme === 'dark'
  const [h, setH] = useState(defaultHeight)
  const [w, setW] = useState(defaultWeight)
  const [fit, setFit] = useState<Fit>(defaultFit)
  const [chosen, setChosen] = useState<string | null>(null)
  const at = recommend(sizes, h, w, fit)
  const size = sizes[at].size
  const you = estimate(h, w)
  const slow = reduced() ? '0ms' : '520ms'
  const rows: { key: 'chest' | 'waist' | 'hips'; label: string }[] = [
    { key: 'chest', label: L.chest },
    { key: 'waist', label: L.waist },
    { key: 'hips', label: L.hips },
  ]
  // the "chosen" tick fades when anything changes again
  useEffect(() => setChosen(null), [h, w, fit])

  return (
    <div className={`w-full ${height ? 'flex flex-col justify-between overflow-hidden p-5' : 'max-w-[680px] p-6 sm:p-8'} ${dark ? 'bg-[#111] text-white' : 'bg-white text-black'} ${className}`} style={{ height }}>
      <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] opacity-60">
        <span>{L.title}</span>
        <span>cm · kg</span>
      </div>

      <div className="mt-6 grid gap-8 sm:grid-cols-[auto_1fr] sm:items-end">
        {/* the size, huge and thin: rolls to the recommended one */}
        <div className="h-[132px] overflow-hidden" aria-live="polite" aria-label={size}>
          <div style={{ transform: `translateY(${-at * 132}px)`, transition: `transform ${slow} ${EASE}` }}>
            {sizes.map((r) => (
              <div key={r.size} className="h-[132px] text-[120px] font-extralight leading-[132px] tracking-[-0.04em]">
                {r.size}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <Tape label={L.height} unit="cm" value={h} min={140} max={210} onChange={setH} dark={dark} />
          <Tape label={L.weight} unit="kg" value={w} min={40} max={130} onChange={setW} dark={dark} />
          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.12em] opacity-60">{L.fit}</span>
            {(['slim', 'regular', 'relaxed'] as Fit[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFit(f)}
                aria-pressed={fit === f}
                className={`h-8 px-3 text-[12px] uppercase tracking-[0.08em] transition-colors duration-200 ${fit === f ? (dark ? 'bg-white text-black' : 'bg-black text-white') : dark ? 'border border-white/25' : 'border border-black/20'}`}>
                {L.fits[f]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* the table: a frame slides to the recommended column; a mark shows where you fall in each row */}
      {chart ? (
      <div className="relative mt-8 text-[12px] tabular-nums">
        <div className="grid" style={{ gridTemplateColumns: `72px repeat(${sizes.length}, 1fr)` }}>
          <div />
          {sizes.map((r, i) => (
            <div key={r.size} className={`py-2 text-center font-mono uppercase tracking-[0.1em] transition-opacity duration-300 ${i === at ? '' : 'opacity-45'}`}>
              {r.size}
            </div>
          ))}
          {rows.map((row) => (
            <Row key={row.key} label={row.label} yours={you[row.key]} ranges={sizes.map((r) => r[row.key])} at={at} dark={dark} youLabel={L.yours} />
          ))}
        </div>
        <div
          className={`pointer-events-none absolute inset-y-0 border ${dark ? 'border-white' : 'border-black'}`}
          style={{ left: `calc(72px + (100% - 72px) * ${at / sizes.length})`, width: `calc((100% - 72px) / ${sizes.length})`, transition: `left ${slow} ${EASE}` }}
        />
      </div>
      ) : null}

      <div className={`${height ? 'mt-4' : 'mt-8'} flex items-center justify-between gap-4`}>
        {height ? <span /> : <p className="text-[11px] leading-4 opacity-50">{L.note}</p>}
        <button
          type="button"
          onClick={() => {
            setChosen(size)
            onPick?.(size)
          }}
          className={`h-11 shrink-0 px-6 text-[12px] uppercase tracking-[0.1em] ${dark ? 'bg-white text-black' : 'bg-black text-white'}`}>
          {chosen === size ? `✓ ${L.chosen(size)}` : L.choose(size)}
        </button>
      </div>
    </div>
  )
}

/** One row of the table; a small mark under the size whose range holds your estimate */
function Row({ label, yours, ranges, at, dark, youLabel }: { label: string; yours: number; ranges: [number, number][]; at: number; dark: boolean; youLabel: string }) {
  const hit = ranges.findIndex(([a, b]) => yours >= a && yours <= b + 0.99)
  return (
    <>
      <div className={`border-t py-3 ${dark ? 'border-white/15' : 'border-black/10'}`}>
        <div className="uppercase tracking-[0.08em]">{label}</div>
        <div className="mt-0.5 font-mono text-[10px] opacity-50">
          {youLabel} ≈ {Math.round(yours)}
        </div>
      </div>
      {ranges.map(([a, b], i) => (
        <div key={i} className={`relative border-t py-3 text-center ${dark ? 'border-white/15' : 'border-black/10'} ${i === at ? '' : 'opacity-45'}`}>
          {a}–{b}
          {i === hit ? <span className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${dark ? 'bg-white' : 'bg-black'}`} /> : null}
        </div>
      ))}
    </>
  )
}
