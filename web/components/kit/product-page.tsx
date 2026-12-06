'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Product page · StackD Kit
 * One product, editorial: the pictures in a column, the details beside them, small type and white space.
 * The motion is in three places:
 *  · Gallery counter: 01 / 05 rolls digit by digit as the pictures pass.
 *  · Colour: pick another and a curtain in that colour wipes down over the pictures, the new ones are under it
 *    when it lifts, and the colour's name is set again letter by letter.
 *  · Size becomes the button: the size you pick stretches into "Add M to bag" while the others fold away.
 *    Add, and a thin line runs while it's added, the button shrinks to a tick and the bag count jumps.
 * Wide: pictures left, details right and sticky. Below 760 px: the pictures swipe sideways, details under them.
 *
 *   <ProductPage product={product} onAdd={async ({ color, size }) => { await cart.add(product.id, color, size) }} />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type ProductColor = {
  name: string
  /** The swatch, and the curtain when this colour is picked. */
  swatch: string
  images: string[]
}
export type ProductInfo = {
  id: string
  name: string
  price: number
  description?: string
  colors: ProductColor[]
  sizes: string[]
  /** Sizes shown struck through, that can't be picked. */
  soldOut?: string[]
}

type Props = {
  product: ProductInfo
  /** Called with Add. Return a promise: the line runs until it settles; throw and the button shakes. */
  onAdd?: (pick: { product: ProductInfo; color: ProductColor; size: string }) => void | Promise<void>
  /** Bag count to start from. */
  bag?: number
  format?: (price: number) => string
  theme?: 'light' | 'dark'
  /** Scroll inside its own box of this height instead of with the page. */
  height?: number | string
  className?: string
}

const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const IN_OUT = 'cubic-bezier(.76,0,.24,1)'
const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} EUR`
const pad2 = (n: number) => String(n).padStart(2, '0')
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function ProductPage({ product, onAdd, bag: bag0 = 0, format = euro, theme = 'light', height, className = '' }: Props) {
  const ink = theme === 'dark' ? '#F2F0EC' : '#111'
  const paper = theme === 'dark' ? '#0B0A09' : '#FFF'
  const root = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(1024)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.offsetWidth))
    ro.observe(el)
    setW(el.offsetWidth)
    return () => ro.disconnect()
  }, [])
  const narrow = w < 760

  const [ci, setCi] = useState(0) // colour shown
  const color = product.colors[ci]
  const [bag, setBag] = useState(bag0)
  const bagRef = useRef<HTMLSpanElement>(null)

  // Colour: the curtain comes down in the new colour, the pictures change under it, then it lifts
  const curtain = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const pickColor = async (i: number) => {
    if (i === ci || busy.current) return
    const el = curtain.current
    if (!el || reduced()) return setCi(i)
    busy.current = true
    el.style.background = product.colors[i].swatch
    await el.animate([{ transform: 'scaleY(0)', transformOrigin: 'top' }, { transform: 'scaleY(1)', transformOrigin: 'top' }], { duration: 380, easing: IN_OUT, fill: 'forwards' }).finished
    setCi(i)
    await wait(60)
    await el.animate([{ transform: 'scaleY(1)', transformOrigin: 'bottom' }, { transform: 'scaleY(0)', transformOrigin: 'bottom' }], { duration: 460, easing: IN_OUT, fill: 'forwards' }).finished
    busy.current = false
  }

  // Which picture is in view: nearest the middle of what can be seen (down the column, or across the strip)
  const strip = useRef<HTMLDivElement>(null)
  const shots = useRef<(HTMLDivElement | null)[]>([])
  const [at, setAt] = useState(0)
  useEffect(() => {
    const own = height !== undefined ? root.current : null
    let raf = 0
    const measure = () => {
      raf = 0
      let best = 0
      let dist = Infinity
      const s = strip.current?.getBoundingClientRect()
      const o = own?.getBoundingClientRect()
      const mid = narrow && s ? s.left + s.width / 2 : o ? o.top + o.height / 2 : innerHeight / 2
      shots.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const d = Math.abs((narrow ? r.left + r.width / 2 : r.top + r.height / 2) - mid)
        if (d < dist) { dist = d; best = i }
      })
      setAt(best)
    }
    const f = () => { if (!raf) raf = requestAnimationFrame(measure) }
    const targets: (HTMLElement | Window)[] = [own ?? window]
    if (strip.current) targets.push(strip.current)
    targets.forEach((t) => t.addEventListener('scroll', f, { passive: true }))
    measure()
    return () => { targets.forEach((t) => t.removeEventListener('scroll', f)); cancelAnimationFrame(raf) }
  }, [narrow, height, ci])

  const added = useCallback(() => {
    setBag((b) => b + 1)
    if (!reduced()) bagRef.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 420, easing: EASE })
  }, [])

  const gallery = (
    <div className="relative">
      <div
        ref={strip}
        className={narrow ? 'flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'flex flex-col gap-1'}
      >
        {color.images.map((src, i) => (
          <div key={`${ci}-${i}`} ref={(el) => { shots.current[i] = el }} className={`relative aspect-[2/3] shrink-0 ${narrow ? 'w-full snap-center' : 'w-full'}`} style={{ background: theme === 'dark' ? '#1A1917' : '#F1F0EE' }}>
            <img src={src} alt={i === 0 ? `${product.name}, ${color.name}` : ''} draggable={false} loading={i ? 'lazy' : 'eager'} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        ))}
      </div>
      {/* the curtain: one box over the whole gallery, scaled from nothing */}
      <div ref={curtain} aria-hidden className="pointer-events-none absolute inset-0 z-[1]" style={{ transform: 'scaleY(0)' }} />
      {narrow ? (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[2] bg-white/85 px-1.5 py-1 text-[#111]">
          <Counter at={at} of={color.images.length} />
        </div>
      ) : null}
    </div>
  )

  const sizeRow = <SizeButton product={product} color={color} ink={ink} paper={paper} format={format} onAdd={onAdd} onAdded={added} />

  const details = (
    <div className={`flex flex-col gap-7 text-[11px] uppercase tracking-[0.08em] ${narrow ? 'px-3 pb-10 pt-5' : 'sticky top-6 self-start pr-4 pt-2'}`}>
      <div className="flex items-baseline justify-between">
        {narrow ? <span /> : <Counter at={at} of={color.images.length} />}
        <span>Bag <span ref={bagRef} className="inline-block min-w-[1ch] font-mono tabular-nums">{bag}</span></span>
      </div>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[13px] font-normal">{product.name}</h2>
        <span>{format(product.price)}</span>
      </div>
      {product.description ? <p className="max-w-[38ch] text-[12px] normal-case leading-[1.55] tracking-normal opacity-70">{product.description}</p> : null}
      <div className="flex flex-col gap-2.5">
        <Letters key={color.name} text={color.name} />
        <div className="flex gap-2">
          {product.colors.map((c, i) => (
            <button
              key={c.name}
              type="button"
              aria-label={c.name}
              aria-pressed={i === ci}
              onClick={() => pickColor(i)}
              className="relative h-[18px] w-[18px]"
              style={{ background: c.swatch, boxShadow: `inset 0 0 0 1px ${theme === 'dark' ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.12)'}` }}
            >
              <span className="absolute -bottom-[5px] left-0 h-px w-full transition-transform duration-300" style={{ background: ink, transform: `scaleX(${i === ci ? 1 : 0})`, transitionTimingFunction: EASE }} />
            </button>
          ))}
        </div>
      </div>
      {narrow ? null : sizeRow}
    </div>
  )

  return (
    <div
      ref={root}
      className={`relative ${className}`}
      style={{ color: ink, background: paper, ...(height !== undefined ? { height, overflowY: 'auto', overscrollBehavior: 'contain' } : null) }}
    >
      <style>{`@keyframes pp-in{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.pp-l{animation:none!important}}`}</style>
      {narrow ? (
        <>
          {gallery}
          {details}
          {/* on a phone the sizes and Add stay at the bottom of the screen while you look */}
          <div className="sticky bottom-0 z-10 px-3 pb-1 pt-3 text-[11px]" style={{ background: paper, boxShadow: `0 -1px 0 ${theme === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'}` }}>{sizeRow}</div>
        </>
      ) : (
        <div className="grid gap-12 p-4" style={{ gridTemplateColumns: 'minmax(0, 1.2fr) minmax(260px, 1fr)' }}>
          {gallery}
          {details}
        </div>
      )}
    </div>
  )
}

/** 01 / 05, each digit a column that rolls to its number. */
function Counter({ at, of }: { at: number; of: number }) {
  return (
    <span className="inline-flex items-baseline gap-1 font-mono text-[10px] tracking-[0.04em]" aria-label={`Picture ${at + 1} of ${of}`}>
      <span className="inline-flex">{pad2(at + 1).split('').map((d, i) => <Digit key={i} d={+d} />)}</span>
      <span className="opacity-45">/ {pad2(of)}</span>
    </span>
  )
}
function Digit({ d }: { d: number }) {
  return (
    <span className="relative inline-block h-[1.2em] overflow-hidden leading-[1.2em]" aria-hidden>
      <span className="flex flex-col transition-transform duration-500" style={{ transform: `translateY(${-d * 1.2}em)`, transitionTimingFunction: EASE }}>
        {Array.from({ length: 10 }, (_, n) => <span key={n} className="h-[1.2em]">{n}</span>)}
      </span>
    </span>
  )
}

/** The colour's name, set again letter by letter. */
function Letters({ text }: { text: string }) {
  return (
    <span aria-label={text} className="flex">
      {text.split('').map((ch, i) => (
        <span key={i} aria-hidden className="pp-l inline-block whitespace-pre" style={{ animation: `pp-in 420ms ${EASE} ${i * 28}ms both` }}>{ch}</span>
      ))}
    </span>
  )
}

type Mode = 'sizes' | 'ready' | 'adding' | 'added'

/** The sizes in a row; the one you pick stretches into the Add button. */
function SizeButton({ product, color, ink, paper, format, onAdd, onAdded }: {
  product: ProductInfo; color: ProductColor; ink: string; paper: string; format: (n: number) => string
  onAdd?: Props['onAdd']; onAdded: () => void
}) {
  const [mode, setMode] = useState<Mode>('sizes')
  const [size, setSize] = useState<string | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const chips = useRef(new Map<string, HTMLButtonElement>())
  const btn = useRef<HTMLButtonElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const from = useRef<{ left: number; width: number } | null>(null)
  const sold = new Set(product.soldOut ?? [])

  const chipRect = (s: string) => {
    const c = chips.current.get(s)
    return c ? { left: c.offsetLeft, width: c.offsetWidth } : { left: 0, width: 0 }
  }

  const pick = (s: string) => {
    if (sold.has(s) || mode !== 'sizes') return
    from.current = chipRect(s)
    setSize(s)
    setMode('ready')
  }

  // ready: the button grows out of the chip to the whole row
  useLayoutEffect(() => {
    if (mode !== 'ready' || !from.current || !btn.current || !row.current) return
    const f = from.current
    from.current = null
    if (reduced()) return
    btn.current.animate(
      [{ left: `${f.left}px`, width: `${f.width}px` }, { left: '0px', width: `${row.current.offsetWidth}px` }],
      { duration: 520, easing: EASE },
    )
  }, [mode])

  // back to the sizes: the button shrinks into its chip again
  const back = async () => {
    if (mode !== 'ready' || !size || !btn.current) return
    if (!reduced()) {
      const r = chipRect(size)
      await btn.current.animate([{ left: '0px', width: `${row.current?.offsetWidth ?? 0}px` }, { left: `${r.left}px`, width: `${r.width}px` }], { duration: 380, easing: EASE, fill: 'forwards' }).finished
    }
    setMode('sizes')
    setSize(null)
  }

  const add = async () => {
    if (mode !== 'ready' || !size) return
    setMode('adding')
    const run = line.current?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 900, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' })
    try {
      await Promise.all([onAdd?.({ product, color, size }), wait(reduced() ? 0 : 650)])
    } catch {
      run?.cancel()
      setMode('ready')
      btn.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 360 })
      return
    }
    // shrink to a square tick at the right end
    const rw = row.current?.offsetWidth ?? 0
    const h = btn.current?.offsetHeight ?? 44
    setMode('added')
    onAdded()
    if (!reduced()) await btn.current?.animate([{ left: '0px', width: `${rw}px` }, { left: `${rw - h}px`, width: `${h}px` }], { duration: 480, easing: EASE, fill: 'forwards' }).finished
    await wait(1100)
    if (btn.current && !reduced()) await btn.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished
    setMode('sizes')
    setSize(null)
  }

  const chipsOut = mode !== 'sizes'
  return (
    <div className="flex flex-col gap-2.5 [&_button]:uppercase [&_button]:tracking-[0.08em]">
      <div ref={row} className="relative h-11">
        <div className="flex h-full" role="radiogroup" aria-label="Size">
          {product.sizes.map((s, i) => {
            const off = sold.has(s)
            const me = s === size
            return (
              <button
                key={s}
                ref={(el) => { if (el) chips.current.set(s, el) }}
                type="button"
                role="radio"
                aria-checked={me}
                aria-disabled={off}
                tabIndex={chipsOut ? -1 : 0}
                onClick={() => pick(s)}
                className={`relative flex-1 border-y border-r ${i === 0 ? 'border-l' : ''} ${off ? 'cursor-default line-through' : ''}`}
                style={{
                  borderColor: 'color-mix(in srgb, currentColor 18%, transparent)',
                  // the others fold away from the one picked
                  opacity: chipsOut ? 0 : off ? 0.35 : 1,
                  transform: chipsOut && !me ? `translateY(${6}px)` : 'none',
                  transition: `opacity 240ms ${EASE} ${chipsOut ? 0 : 120 + i * 30}ms, transform 360ms ${EASE} ${chipsOut ? 0 : 120 + i * 30}ms`,
                }}
              >
                {s}
              </button>
            )
          })}
        </div>
        {mode !== 'sizes' && size ? (
          <button
            ref={btn}
            type="button"
            onClick={add}
            aria-label={mode === 'added' ? 'Added' : `Add ${size} to bag`}
            className="absolute inset-y-0 left-0 w-full overflow-hidden"
            style={{ background: ink, color: paper }}
          >
            <span ref={line} className="absolute bottom-0 left-0 h-[2px] w-full origin-left" style={{ background: paper, transform: 'scaleX(0)', opacity: mode === 'adding' ? 0.8 : 0 }} />
            {mode === 'added' ? (
              <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1" style={{ animation: `pp-tick 420ms ${EASE} 220ms both` }} />
                <style>{'@keyframes pp-tick{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}'}</style>
              </svg>
            ) : (
              <span className="flex h-full items-center justify-between whitespace-nowrap px-4" style={{ animation: `pp-in 360ms ${EASE} 200ms both` }}>
                <span>{mode === 'adding' ? 'Adding' : `Add ${size} to bag`}</span>
                <span className="opacity-70">{format(product.price)}</span>
              </span>
            )}
          </button>
        ) : null}
      </div>
      <button
        type="button"
        onClick={back}
        className="self-start text-[10px] underline underline-offset-4 transition-opacity duration-200"
        style={{ opacity: mode === 'ready' ? 0.55 : 0, pointerEvents: mode === 'ready' ? 'auto' : 'none' }}
        tabIndex={mode === 'ready' ? 0 : -1}
      >
        Change size
      </button>
    </div>
  )
}
