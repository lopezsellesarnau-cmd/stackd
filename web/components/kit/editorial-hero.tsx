'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DensityGrid, type DensityProduct } from './density-grid'

/**
 * Editorial hero · StackD Kit
 * A shop's first screen, editorial: your name as a giant pale word behind everything, small bold mono labels on
 * a three-column grid, and a mosaic of pictures in mixed sizes running off the right edge in black and white.
 *  · The letters of the word rise in; as you scroll it drifts up slower than the page.
 *  · X.0204 Y.0113 follows the cursor across the hero.
 *  · Point at a picture: it turns to colour and the middle label becomes its name and price, letter by letter.
 *  · Scroll down and the mosaic slides sideways, so the pictures past the edge come in.
 *  · [+] opens the shop: every picture flies to its place in a Density grid (and back with [−]).
 *  · `still`: the mosaic doesn't slide; it's packed to the screen's width (square and tall cells only), and the
 *    pictures that don't fit aren't shown. `fit="contain"`: each picture whole, with a margin in its `tint`.
 *
 *   <EditorialHero word="ATELIER" products={products} tagline={'Clothes made slowly\nin small runs'} collection="Autumn winter 26" />
 *
 * React + Tailwind and DensityGrid.tsx, no other libraries. Respects reduced motion.
 */

type Props = {
  /** The giant word behind everything: your name. Short reads best (4 to 8 letters). */
  word: string
  products: DensityProduct[]
  /** Top middle label. A line break starts a new line. */
  tagline?: string
  /** Left label of the row above the pictures. */
  collection?: string
  /** The middle label when no picture is pointed at. */
  note?: string
  /** What the pictures are, for the count and the shop's title: "pieces" (default), "products", "components"… */
  unit?: string
  /** The mosaic stays put: packed to the width of the screen, no sliding (and no extra scroll). */
  still?: boolean
  /** "cover" (default) fills each cell; "contain" shows each picture whole, with a margin in the product's `tint`. */
  fit?: 'cover' | 'contain'
  /** With `still`: which pictures take a big square (two by two). Unset: the mosaic's own pattern. */
  big?: (product: DensityProduct) => boolean
  format?: (price: number) => string
  /** Pressed in the shop: a picture. */
  onOpen?: (product: DensityProduct) => void
  theme?: 'light' | 'dark'
  /** Scroll inside its own box of this height instead of with the page. */
  height?: number
  className?: string
}

const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const FLY = 'cubic-bezier(.65,0,.25,1)'
// the mosaic's pattern of [columns, rows] per picture, repeated
const SPANS: [number, number][] = [[1, 1], [1, 1], [1, 1], [2, 2], [1, 1], [1, 1], [2, 1], [1, 1], [1, 2], [1, 1], [1, 1], [2, 2]]
const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} EUR`
const pad4 = (n: number) => String(Math.round(Math.max(0, Math.min(9999, n)))).padStart(4, '0')
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function EditorialHero({
  word, products, tagline = '', collection = '', note = '', unit = 'pieces', still: keep = false, fit = 'cover', big, format = euro, onOpen, theme = 'light', height, className = '',
}: Props) {
  const ink = theme === 'dark' ? '#F2F0EC' : '#111'
  const paper = theme === 'dark' ? '#0B0A09' : '#EFEFEE'
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const wordBox = useRef<HTMLDivElement>(null)
  const wordText = useRef<HTMLSpanElement>(null)
  const coords = useRef<HTMLSpanElement>(null)
  const gridWrap = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const tiles = useRef(new Map<string, HTMLElement>())

  // Its width and the height of what can be seen
  const [size, setSize] = useState({ w: 1200, h: 800 })
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    // the screen's height from the layout viewport, read on window resizes only: innerHeight read while the page
    // grows can come back wrong, and on phones it jumps as the address bar hides
    const viewH = () => height ?? document.documentElement.clientHeight
    const fitW = () => setSize((s) => (s.w === el.offsetWidth ? s : { ...s, w: el.offsetWidth }))
    const fit = () => setSize({ w: el.offsetWidth, h: viewH() })
    fit()
    const ro = new ResizeObserver(fitW)
    ro.observe(el)
    addEventListener('resize', fit)
    return () => { ro.disconnect(); removeEventListener('resize', fit) }
  }, [height])
  const narrow = size.w < 640
  const pad = narrow ? 12 : 16
  const topH = Math.round(size.h * (narrow ? 0.4 : 0.44))
  const rowH = Math.max(80, Math.floor((size.h - topH - 44 - pad - 6) / 2))
  const colW = Math.round(rowH * 0.78)
  // Still: as many columns as fit, packed column by column like the mosaic (big squares where they fit, single
  // cells in the holes); whatever doesn't fit is left out
  const still = (() => {
    if (!keep) return null
    const gap = 6, W = size.w - pad * 2
    const cols = Math.max(2, Math.round((W + gap) / (colW + gap)))
    const free = Array.from({ length: cols }, () => [true, true])
    const fits = (c: number, r: number, k: number) => c + k <= cols && r + k <= 2 && free.slice(c, c + k).every((col) => col.slice(r, r + k).every(Boolean))
    const cells: { c: number; r: number; k: number }[] = []
    const squares = SPANS.filter(([c, r]) => c === r)
    for (let i = 0; i < products.length; i++) {
      // two columns (a phone): single cells only, or one big square would be the whole mosaic
      let k = cols <= 2 ? 1 : big ? (big(products[i]) ? 2 : 1) : squares[i % squares.length][0]
      let at: { c: number; r: number } | null = null
      for (; k >= 1 && !at; k--) {
        for (let c = 0; c < cols && !at; c++) for (let r = 0; r < 2 && !at; r++) if (fits(c, r, k)) at = { c, r }
        if (at) break
      }
      if (!at) break
      for (let c = at.c; c < at.c + k; c++) for (let r = at.r; r < at.r + k; r++) free[c][r] = false
      cells.push({ ...at, k })
    }
    return { cols, cells, gap }
  })()
  // The giant word fills the width
  const [fs, setFs] = useState(160)
  useLayoutEffect(() => {
    const t = wordText.current
    if (!t) return
    t.style.fontSize = '100px'
    const nw = t.offsetWidth
    t.style.fontSize = ''
    if (nw) setFs((100 * (size.w - pad * 2)) / nw)
  }, [word, size.w, pad])

  const [mode, setMode] = useState<'hero' | 'shop'>('hero')
  const [flying, setFlying] = useState(false)

  // How far the mosaic can slide: the page is that much taller, and scrolling it slides the mosaic
  const [extra, setExtra] = useState(0)
  useLayoutEffect(() => {
    const t = track.current
    if (!t || mode !== 'hero') return
    if (keep) { setExtra(0); return }
    const f = () => setExtra(Math.max(0, t.scrollWidth - (size.w - pad * 2)))
    f()
    const ro = new ResizeObserver(f)
    ro.observe(t)
    return () => ro.disconnect()
  }, [size.w, pad, mode, rowH, products.length, keep])

  const scale = () => {
    const r = root.current
    return r ? r.getBoundingClientRect().width / r.offsetWidth || 1 : 1
  }
  // Scroll: the mosaic slides sideways, the word drifts up slower (straight on the elements, no re-render)
  useEffect(() => {
    const el = root.current
    if (!el || mode !== 'hero') return
    const own = height !== undefined
    let raf = 0
    const apply = () => {
      raf = 0
      const k = scale()
      const top = own ? -el.scrollTop : el.getBoundingClientRect().top / k
      const p = extra ? Math.max(0, Math.min(1, -top / extra)) : 0
      if (track.current) track.current.style.transform = `translate3d(${-p * extra}px, 0, 0)`
      if (wordBox.current && !reduced()) wordBox.current.style.transform = `translate3d(0, ${-p * size.h * 0.08}px, 0)`
    }
    const f = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const target: HTMLElement | Window = own ? el : window
    target.addEventListener('scroll', f, { passive: true })
    apply()
    return () => { target.removeEventListener('scroll', f); cancelAnimationFrame(raf) }
  }, [mode, extra, height, size.h])

  // X / Y follow the cursor, as a share of the hero in ten-thousandths
  const onMove = (e: React.PointerEvent) => {
    const c = coords.current
    if (!c) return
    const r = e.currentTarget.getBoundingClientRect()
    c.textContent = `X.${pad4(((e.clientX - r.left) / r.width) * 10000)} Y.${pad4(((e.clientY - r.top) / r.height) * 10000)}`
  }

  // The middle label: the picture pointed at, else the note
  const [hover, setHover] = useState<DensityProduct | null>(null)
  const caption = hover ? `${hover.name}  ${format(hover.price)}` : note

  // [+] / [−]: every picture flies between the mosaic and the grid. Clones fly, the real ones wait hidden.
  const flight = useRef<{ dir: 'in' | 'out'; rects: Map<string, DOMRect> } | null>(null)
  const open = useCallback(() => {
    if (flying) return
    const rects = new Map<string, DOMRect>()
    tiles.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()))
    flight.current = { dir: 'in', rects }
    setHover(null)
    setMode('shop')
  }, [flying])
  const close = useCallback(() => {
    if (flying) return
    const rects = new Map<string, DOMRect>()
    root.current?.querySelectorAll<HTMLElement>('[data-dg-id]').forEach((el) => rects.set(el.dataset.dgId!, el.getBoundingClientRect()))
    flight.current = { dir: 'out', rects }
    setMode('hero')
  }, [flying])

  useLayoutEffect(() => {
    const f = flight.current
    flight.current = null
    const el = root.current
    if (!f || !el) return
    // back to the hero's start, so the labels stay where they are on screen
    const k = scale()
    if (height !== undefined) el.scrollTop = 0
    else if (el.getBoundingClientRect().top < 0) scrollBy(0, el.getBoundingClientRect().top)
    if (track.current) track.current.style.transform = 'none'
    if (reduced() || !layer.current) return
    const targets = new Map<string, DOMRect>()
    if (f.dir === 'in') el.querySelectorAll<HTMLElement>('[data-dg-id]').forEach((b) => targets.set(b.dataset.dgId!, b.getBoundingClientRect()))
    else tiles.current.forEach((t, id) => targets.set(id, t.getBoundingClientRect()))
    const hide = f.dir === 'in' ? gridWrap.current : track.current
    if (hide) hide.style.opacity = '0'
    // the layer sits in the hero, so positions are the hero's own pixels (it may be scaled)
    const o = el.getBoundingClientRect()
    const local = (r: DOMRect) => ({ left: `${(r.left - o.left) / k}px`, top: `${(r.top - o.top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px` })
    const vb = height !== undefined ? o.bottom : innerHeight
    const runs: Promise<unknown>[] = []
    let n = 0
    products.forEach((p) => {
      const a = f.rects.get(p.id)
      const b = targets.get(p.id)
      const src = p.images?.[0]
      if (!a || !b || !src) return
      if ((a.bottom < 0 || a.top > vb) && (b.bottom < 0 || b.top > vb)) return
      const img = document.createElement('img')
      img.src = src
      img.alt = ''
      Object.assign(img.style, { position: 'absolute', objectFit: 'cover', margin: '0', ...local(a) })
      layer.current!.appendChild(img)
      const g = f.dir === 'in' ? [1, 0] : [0, 1]
      runs.push(img.animate(
        [{ ...local(a), filter: `grayscale(${g[0]})` }, { ...local(b), filter: `grayscale(${g[1]})` }],
        { duration: 780, easing: FLY, delay: n++ * 30, fill: 'forwards' },
      ).finished)
    })
    setFlying(true)
    Promise.all(runs).finally(() => {
      if (hide) hide.style.opacity = ''
      if (layer.current) layer.current.innerHTML = ''
      setFlying(false)
    })
  }, [mode, products, height])

  const label = 'font-mono text-[11px] font-semibold uppercase leading-[1.25] tracking-[0.02em]'
  const hero = mode === 'hero'

  const top = (
    <div className="relative" style={{ height: topH }}>
      {/* the giant word, pale, behind the labels */}
      <div ref={wordBox} aria-hidden className="pointer-events-none absolute left-0 top-0 select-none" style={{ paddingLeft: pad, color: `color-mix(in srgb, ${ink} 7%, ${paper})` }}>
        <span ref={wordText} className="block overflow-hidden whitespace-nowrap font-light leading-[0.8] tracking-[-0.04em]" style={{ fontSize: fs }}>
          {word.split('').map((ch, i) => (
            <span key={i} className="eh-l inline-block" style={{ animation: `eh-rise 1000ms ${EASE} ${120 + i * 55}ms both` }}>{ch}</span>
          ))}
        </span>
      </div>
      <div className={`relative grid gap-y-3 ${label}`} style={{ padding: `${Math.round(topH * 0.3)}px ${pad}px 0`, gridTemplateColumns: narrow ? '1fr auto' : '1fr 1fr 1fr' }}>
        <span ref={coords} className="tabular-nums">X.0000 Y.0000</span>
        {narrow ? <span>{still ? still.cells.length : products.length} {unit}</span> : null}
        <span className={`whitespace-pre-line ${narrow ? 'col-span-2' : ''}`}>{tagline}</span>
        {narrow ? null : <span className="text-right">{still ? still.cells.length : products.length} {unit}</span>}
      </div>
    </div>
  )

  const row = (
    <div className={`flex h-11 items-center gap-4 ${label}`} style={{ padding: `0 ${pad}px` }}>
      <span className="w-1/3 shrink-0 truncate">{collection}</span>
      <span className="min-w-0 flex-1 truncate" aria-live="polite"><Letters key={caption} text={caption} /></span>
      <button type="button" onClick={hero ? open : close} aria-expanded={!hero} aria-label={hero ? 'Open the shop' : 'Back'} className={`${label} shrink-0`}>
        [{hero ? '+' : '−'}]
      </button>
    </div>
  )

  return (
    <div
      ref={root}
      className={`relative ${className}`}
      style={{ color: ink, background: paper, ...(height !== undefined ? { height, overflowY: 'auto', overscrollBehavior: 'contain' } : null) }}
    >
      <style>{`@keyframes eh-rise{from{transform:translateY(105%)}to{transform:none}}
@keyframes eh-in{from{opacity:0;transform:translateY(.4em)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.eh-l{animation:none!important}}`}</style>
      {hero ? (
        // the hero is as tall as the screen plus how far the mosaic slides; its inside stays put while it slides
        <div style={{ height: size.h + extra }}>
          <div className="sticky top-0 overflow-hidden" style={{ height: size.h }} onPointerMove={onMove}>
            {top}
            {row}
            <div style={{ padding: `0 ${pad}px` }}>
              <div
                ref={track}
                className="grid will-change-transform"
                style={still
                  ? { gridTemplateColumns: `repeat(${still.cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(2, ${rowH}px)`, gap: still.gap }
                  : { gridTemplateRows: `repeat(2, ${rowH}px)`, gridAutoColumns: `${colW}px`, gridAutoFlow: 'column dense', gap: 6 }}
              >
                {(still ? products.slice(0, still.cells.length) : products).map((p, i) => {
                  const cell = still?.cells[i]
                  const [c, r] = cell ? [cell.k, cell.k] : SPANS[i % SPANS.length]
                  return (
                    <button
                      key={p.id}
                      type="button"
                      ref={(el) => { if (el) tiles.current.set(p.id, el); else tiles.current.delete(p.id) }}
                      aria-label={`${p.name}, ${format(p.price)}`}
                      onPointerEnter={() => setHover(p)}
                      onPointerLeave={() => setHover((h) => (h?.id === p.id ? null : h))}
                      onFocus={() => setHover(p)}
                      onClick={open}
                      className={`group relative overflow-hidden ${fit === 'contain' ? 'grayscale transition-[filter] duration-500 hover:grayscale-0' : ''}`}
                      style={{
                        ...(cell ? { gridColumn: `${cell.c + 1} / span ${c}`, gridRow: `${cell.r + 1} / span ${r}` } : { gridColumn: `span ${c}`, gridRow: `span ${r}` }),
                        background: p.tint ?? `color-mix(in srgb, ${ink} 8%, ${paper})`,
                      }}
                    >
                      {p.images?.[0] ? (
                        fit === 'contain'
                          ? <img src={p.images[0]} alt="" draggable={false} className="absolute inset-[7%] h-[86%] w-[86%] object-contain" />
                          : <img src={p.images[0]} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0" />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div onPointerMove={onMove}>
          {top}
          {row}
          <div ref={gridWrap}>
            <DensityGrid products={products} title={`All ${unit}`} format={format} onOpen={onOpen} theme={theme} />
          </div>
        </div>
      )}
      {/* the clones fly here */}
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-visible" />
    </div>
  )
}

/** The middle label, set again letter by letter. */
function Letters({ text }: { text: string }) {
  return (
    <span aria-label={text} className="inline-flex whitespace-pre">
      {text.split('').map((ch, i) => (
        <span key={i} aria-hidden className="eh-l inline-block" style={{ animation: `eh-in 360ms ${EASE} ${i * 14}ms both` }}>{ch}</span>
      ))}
    </span>
  )
}
