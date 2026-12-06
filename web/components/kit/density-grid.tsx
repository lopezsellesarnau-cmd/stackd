'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Density grid · StackD Kit
 * A product listing with one control: how many columns. 1 is a lookbook (one big picture, the details beside it),
 * 2 and 4 are the shop, 8 is a contact sheet with only index numbers. Every picture travels from its old place to
 * its new one, row after row like a wave from the one you were looking at, and that one stays where it was.
 * The words change with the size: name, price, colours and sizes at 1, name and price at 2, price at 4, number at 8.
 * Change it with the dial, + / −, a pinch on the trackpad (ctrl + scroll) or two fingers on a phone.
 *
 *   <DensityGrid products={products} onOpen={(p) => router.push(`/p/${p.id}`)} />
 *
 * Give it a `height` to scroll inside its own box (a card, a modal); without one it scrolls with the page.
 * Below 560 px wide the lookbook stacks (picture, then details). Works scaled (transform: scale) too.
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type DensityProduct = {
  id: string
  name: string
  price: number
  /** Up to two pictures: the second shows on hover (the back, a detail). */
  images?: string[]
  /** Shown while there's no picture, and behind it while it loads. */
  tint?: string
  /** Swatches, as CSS colours. */
  colors?: string[]
  sizes?: string[]
}

type Props = {
  products: DensityProduct[]
  /** The steps of the dial. */
  steps?: number[]
  /** Controlled columns; leave it out and the grid keeps its own. */
  columns?: number
  defaultColumns?: number
  onColumnsChange?: (columns: number) => void
  onOpen?: (product: DensityProduct) => void
  /** Price as text. */
  format?: (price: number) => string
  /** Left of the dial; false hides the whole bar (then drive `columns` yourself). */
  title?: ReactNode | false
  theme?: 'light' | 'dark'
  /** Scroll inside its own box of this height instead of with the page. */
  height?: number | string
  className?: string
}

const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const DURATION = 640
const ROW_DELAY = 45
const GAP: Record<number, number> = { 1: 48, 2: 16, 4: 10, 8: 4 }

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} EUR`
const pad = (n: number) => String(n).padStart(3, '0')
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// The box that scrolls it: itself (with `height`), a scrolling parent, or the page
function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  for (let p = el; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p
  }
  return null
}
// What of it can be seen, in screen pixels, and how much it's scaled (a scaled preview measures in screen pixels)
function viewOf(sc: HTMLElement | null) {
  if (!sc) return { top: 0, bottom: innerHeight, mid: innerHeight / 2, midX: innerWidth / 2, k: 1, h: innerHeight }
  const r = sc.getBoundingClientRect()
  const k = r.height / sc.offsetHeight || 1
  return { top: r.top, bottom: r.bottom, mid: r.top + r.height / 2, midX: r.left + r.width / 2, k, h: sc.clientHeight }
}

export function DensityGrid({
  products, steps = [1, 2, 4, 8], columns, defaultColumns = 4, onColumnsChange, onOpen,
  format = euro, title = 'New in', theme = 'light', height, className = '',
}: Props) {
  const [own, setOwn] = useState(defaultColumns)
  const cols = columns ?? own
  const root = useRef<HTMLDivElement>(null)
  const boxes = useRef(new Map<string, HTMLElement>())
  const hovered = useRef<string | null>(null)
  const inside = useRef(false)
  // Its width (the lookbook stacks when narrow) and the height that can be seen (the lookbook picture fits in it)
  const [size, setSize] = useState({ w: 1024, h: 800 })
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const fit = () => {
      const sc = scrollerOf(el) ?? (height !== undefined ? el : null)
      setSize({ w: el.offsetWidth, h: sc ? sc.clientHeight : innerHeight })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    addEventListener('resize', fit)
    return () => { ro.disconnect(); removeEventListener('resize', fit) }
  }, [height])
  const before = useRef<{ rects: Map<string, DOMRect>; anchor: string | null; anchorTop: number } | null>(null)
  const ink = theme === 'dark' ? '#F2F0EC' : '#111'
  const paper = theme === 'dark' ? '#0B0A09' : '#FFF'

  // The picture to keep still: the one under the pointer, else the one nearest the middle of the screen
  const anchorId = useCallback(() => {
    if (hovered.current) return hovered.current
    const v = viewOf(scrollerOf(root.current))
    let best: string | null = null
    let dist = Infinity
    boxes.current.forEach((el, id) => {
      const r = el.getBoundingClientRect()
      const d = Math.abs(r.top + r.height / 2 - v.mid) + Math.abs(r.left + r.width / 2 - v.midX) * 0.2
      if (d < dist) { dist = d; best = id }
    })
    return best
  }, [])

  const go = useCallback((next: number) => {
    if (next === cols || !steps.includes(next)) return
    // Where everything is now (mid-flight counts: getBoundingClientRect sees the transform)
    const rects = new Map<string, DOMRect>()
    boxes.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()))
    const anchor = anchorId()
    before.current = { rects, anchor, anchorTop: anchor ? rects.get(anchor)!.top : 0 }
    if (columns === undefined) setOwn(next)
    onColumnsChange?.(next)
  }, [cols, steps, columns, anchorId, onColumnsChange])

  const step = useCallback((dir: 1 | -1) => {
    const i = steps.indexOf(cols)
    const n = steps[Math.max(0, Math.min(steps.length - 1, (i < 0 ? 0 : i) + dir))]
    go(n)
  }, [steps, cols, go])

  // FLIP: after the new layout, keep the anchor's top where it was, then send every picture back to where it was and let it go
  useLayoutEffect(() => {
    const b = before.current
    before.current = null
    if (!b) return
    boxes.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()))
    const sc = scrollerOf(root.current)
    if (b.anchor) {
      const el = boxes.current.get(b.anchor)
      // scrollBy counts in the box's own pixels: undo the scale
      if (el) (sc ?? window).scrollBy(0, (el.getBoundingClientRect().top - b.anchorTop) / viewOf(sc).k)
    }
    if (reduced()) return
    const ids = products.map((p) => p.id)
    const anchorRow = b.anchor ? Math.floor(ids.indexOf(b.anchor) / cols) : 0
    const v = viewOf(sc)
    // Pictures move in their own pixels; the rects are in screen pixels
    const k = root.current ? root.current.getBoundingClientRect().width / root.current.offsetWidth || 1 : 1
    ids.forEach((id, i) => {
      const el = boxes.current.get(id)
      const o = b.rects.get(id)
      if (!el || !o) return
      const n = el.getBoundingClientRect()
      // Off screen before and after: nobody sees it move
      if ((o.bottom < v.top || o.top > v.bottom) && (n.bottom < v.top || n.top > v.bottom)) return
      const dx = (o.left - n.left) / k
      const dy = (o.top - n.top) / k
      const s = o.width / n.width
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(s - 1) < 0.002) return
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: 'none' }],
        { duration: DURATION, easing: EASE, delay: Math.min(8, Math.abs(Math.floor(i / cols) - anchorRow)) * ROW_DELAY, fill: 'backwards' },
      )
    })
  }, [cols, products])

  // + / − on the keyboard, while the pointer or the focus is in it (several on a page don't all move),
  // not while typing, not cmd/ctrl + which zooms the page
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (!inside.current && !root.current?.contains(document.activeElement)) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === '+' || e.key === '=') step(-1)
      else if (e.key === '-' || e.key === '_') step(1)
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [step])

  // Trackpad pinch (the browser sends it as ctrl + wheel) and two fingers on a phone
  useEffect(() => {
    const el = root.current
    if (!el) return
    let acc = 0
    let lock = 0
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      if (performance.now() < lock) return
      acc += e.deltaY
      if (Math.abs(acc) > 24) { step(acc > 0 ? 1 : -1); acc = 0; lock = performance.now() + 420 }
    }
    let start = 0
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
    const tstart = (e: TouchEvent) => { if (e.touches.length === 2) start = dist(e.touches) }
    const tmove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !start) return
      e.preventDefault()
      const r = dist(e.touches) / start
      if (r > 1.3 || r < 0.77) { step(r > 1 ? -1 : 1); start = dist(e.touches) }
    }
    const tend = () => { start = 0 }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('touchstart', tstart, { passive: true })
    el.addEventListener('touchmove', tmove, { passive: false })
    el.addEventListener('touchend', tend)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', tstart)
      el.removeEventListener('touchmove', tmove)
      el.removeEventListener('touchend', tend)
    }
  }, [step])

  const lookbook = cols === 1
  const narrow = size.w < 560
  // The lookbook picture is at most ~78% of what can be seen, so its details stay in view
  const lookW = Math.round(Math.max(160, (size.h - 60) * 0.78) * 2 / 3)
  return (
    <div
      ref={root}
      onPointerEnter={() => { inside.current = true }}
      onPointerLeave={() => { inside.current = false }}
      className={`relative ${className}`}
      style={{ color: ink, background: paper, ...(height !== undefined ? { height, overflowY: 'auto', overscrollBehavior: 'contain' } : null) }}
    >
      <style>{`@keyframes dg-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.dg-cap{animation:dg-in 420ms ${EASE} both}
@media (prefers-reduced-motion: reduce){.dg-cap{animation:none}}`}</style>

      {title === false ? null : (
        <div className={`sticky top-0 z-10 flex items-baseline justify-between ${narrow ? 'px-3' : 'px-4'} py-4 text-[11px] uppercase tracking-[0.08em]`} style={{ background: paper }}>
          <span>{title} <span className="opacity-45">{products.length}</span></span>
          <Dial steps={steps} value={cols} onChange={go} ink={ink} />
        </div>
      )}

      <div
        className={`grid pb-16 ${narrow ? 'px-3' : 'px-4'}`}
        style={{
          gridTemplateColumns: lookbook ? 'minmax(0, 1fr)' : `repeat(${cols}, minmax(0, 1fr))`,
          columnGap: narrow ? Math.min(GAP[cols] ?? 8, 8) : GAP[cols] ?? 8,
          rowGap: lookbook ? (narrow ? 40 : 56) : cols >= 8 ? 14 : narrow ? 20 : 28,
        }}
      >
        {products.map((p, i) => (
          <article
            key={p.id}
            onPointerEnter={() => { hovered.current = p.id }}
            onPointerLeave={() => { if (hovered.current === p.id) hovered.current = null }}
            className={lookbook ? `mx-auto grid w-full max-w-[1100px] ${narrow ? 'gap-4' : 'items-end gap-8'}` : 'min-w-0'}
            // Wide: picture and details side by side. Narrow: one under the other
            style={lookbook ? { gridTemplateColumns: narrow ? `min(100%, ${lookW}px)` : `min(58%, ${lookW}px) 1fr` } : undefined}
          >
            <button
              type="button"
              aria-label={`${p.name}, ${format(p.price)}`}
              onClick={() => onOpen?.(p)}
              ref={(el) => { if (el) boxes.current.set(p.id, el); else boxes.current.delete(p.id) }}
              data-dg-id={p.id}
              className="group relative block aspect-[2/3] w-full overflow-hidden outline-none focus-visible:ring-1"
              style={{ background: p.tint ?? (theme === 'dark' ? '#1A1917' : '#F1F0EE'), transformOrigin: '0 0' }}
            >
              {p.images?.[0] ? <img src={p.images[0]} alt="" draggable={false} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
              {p.images?.[1] ? (
                <img src={p.images[1]} alt="" draggable={false} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              ) : null}
            </button>
            <Caption key={cols} cols={cols} p={p} n={i + 1} format={format} narrow={narrow} />
          </article>
        ))}
      </div>
    </div>
  )
}

function Caption({ cols, p, n, format, narrow }: { cols: number; p: DensityProduct; n: number; format: (n: number) => string; narrow: boolean }) {
  if (cols >= 8) return <div className="dg-cap mt-1.5 font-mono text-[9px] tracking-[0.04em] opacity-55">{pad(n)}</div>
  if (cols >= 4) return <div className="dg-cap mt-2 text-[10px] tracking-[0.04em]">{format(p.price)}</div>
  if (cols >= 2) {
    return (
      // Narrow: the price under the name, so the name isn't cut short
      <div className={`dg-cap mt-2.5 flex text-[11px] uppercase tracking-[0.06em] ${narrow ? 'flex-col gap-1' : 'items-baseline justify-between gap-3'}`}>
        <span className="truncate">{p.name}</span>
        <span className="shrink-0">{format(p.price)}</span>
      </div>
    )
  }
  return (
    <div className="dg-cap flex flex-col gap-5 pb-2 text-[11px] uppercase tracking-[0.08em]">
      <span className="font-mono text-[10px] opacity-45">{pad(n)}</span>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px]">{p.name}</span>
        <span>{format(p.price)}</span>
      </div>
      {p.colors?.length ? (
        <div className="flex gap-1.5">
          {p.colors.map((c) => <span key={c} className="h-2.5 w-2.5" style={{ background: c, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.12)' }} />)}
        </div>
      ) : null}
      {p.sizes?.length ? <div className="flex gap-4 opacity-70">{p.sizes.map((s) => <span key={s}>{s}</span>)}</div> : null}
    </div>
  )
}

/** 1 · 2 · 4 · 8 with a thin line that slides under the one picked. */
function Dial({ steps, value, onChange, ink }: { steps: number[]; value: number; onChange: (n: number) => void; ink: string }) {
  const refs = useRef(new Map<number, HTMLButtonElement>())
  const [line, setLine] = useState<{ left: number; width: number } | null>(null)
  useLayoutEffect(() => {
    const el = refs.current.get(value)
    if (el) setLine({ left: el.offsetLeft, width: el.offsetWidth })
  }, [value])
  return (
    <div role="radiogroup" aria-label="Columns" className="relative flex gap-4 font-mono text-[11px]">
      {steps.map((s) => (
        <button
          key={s}
          ref={(el) => { if (el) refs.current.set(s, el) }}
          type="button"
          role="radio"
          aria-checked={s === value}
          onClick={() => onChange(s)}
          className="px-0.5 pb-1 transition-opacity duration-200"
          style={{ opacity: s === value ? 1 : 0.35 }}
        >
          {s}
        </button>
      ))}
      {line ? (
        <span
          aria-hidden
          className="absolute bottom-0 h-px"
          style={{ left: line.left, width: line.width, background: ink, transition: `left 420ms ${EASE}, width 420ms ${EASE}` }}
        />
      ) : null}
    </div>
  )
}
