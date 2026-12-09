'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'

/**
 * Swatch fan · StackD Kit · editorial
 * A deck of colour chips on a metal pin. Tap it and it fans open, the outer chips whipping out last; move along it
 * and the chips lift under your finger, their neighbours leaning away. Pick one and it is pulled up out of the fan
 * and turns over to show the colour full bleed, while its name and values come in on top. Every chip is a spring:
 * it overshoots, settles, and bends a little when it moves fast.
 *
 *   <SwatchFan onPick={(s) => setColour(s?.hex)} />
 *
 * React + Tailwind, no other libraries. Respects reduced motion.
 */

export type Swatch = { name: string; hex: string }

const DEFAULT_SWATCHES: Swatch[] = [
  { name: 'Ecru', hex: '#EFE9DD' },
  { name: 'Sand', hex: '#D8C4A2' },
  { name: 'Ochre', hex: '#C9963A' },
  { name: 'Terracotta', hex: '#C2623C' },
  { name: 'Brick', hex: '#93392B' },
  { name: 'Plum', hex: '#5C2E44' },
  { name: 'Ink', hex: '#23262C' },
  { name: 'Navy', hex: '#26375A' },
  { name: 'Teal', hex: '#2E6662' },
  { name: 'Sage', hex: '#A6B396' },
  { name: 'Olive', hex: '#6F6B3A' },
  { name: 'Stone', hex: '#9C978F' },
]

type Props = {
  swatches?: Swatch[]
  /** Called with the chip you pull out, and with null when it goes back. */
  onPick?: (swatch: Swatch | null) => void
  /** Fans, browses, pulls one out and puts it back on its own, on a loop. Stops when touched. */
  autoplay?: boolean
  /** The card's size. Everything scales to fit; 360 × 640 makes a 9:16 video frame. Leave both out to fill the parent. */
  width?: number
  height?: number
  theme?: 'light' | 'dark'
  /** Words, for another language. */
  labels?: { title?: string; open?: string; close?: string; back?: string; copy?: string; copied?: string; colours?: string }
  className?: string
}

// The design box, scaled to the card (its height grows with the card)
const BW = 440
const BH = 560
// A chip, and where the pin goes through it
const CW = 56
const CH = 280
const HOLE = 20
const STRIP = 64
const SPREAD = 46 // degrees each side, open
const PULL = 60 // how far a picked chip comes up
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const rgb = (hex: string) => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const light = (hex: string) => {
  const [r, g, b] = rgb(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150
}
const pad = (n: number) => String(n).padStart(2, '0')

type Chip = { a: number; va: number; l: number; vl: number; f: number; vf: number }

export function SwatchFan({ swatches = DEFAULT_SWATCHES, onPick, autoplay = false, width: w0, height: h0, theme = 'light', labels, className = '' }: Props) {
  const L = { title: 'Swatches', open: 'Fan out', close: 'Close', back: 'Put back', copy: 'Copy hex', copied: 'Copied', colours: 'colours', ...labels }
  const n = swatches.length
  const dark = theme === 'dark'
  const paper = dark ? '#0B0A09' : '#FFFFFF'
  const ink = dark ? '#F2F0EC' : '#111111'

  // Size: fill the parent unless given one
  const fill = w0 === undefined && h0 === undefined
  const root = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: BW, h: BH })
  useEffect(() => {
    const el = root.current
    if (!fill || !el) return
    const ro = new ResizeObserver(() => { if (el.offsetWidth && el.offsetHeight) setBox({ w: el.offsetWidth, h: el.offsetHeight }) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [fill])
  const width = fill ? box.w : w0 ?? BW
  const height = fill ? box.h : h0 ?? BH
  const scale = Math.min(width / BW, height / BH)
  const bh = height / scale
  const PX = BW / 2
  const PY = bh - 122

  // What the deck is doing (state for the words, a ref for the animation loop)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(-1)
  const [picked, setPicked] = useState(-1)
  const [copied, setCopied] = useState(false)
  const ui = useRef({ open: false, openAt: -1e9, closeAt: -1e9, hover: -1, picked: -1, pickAt: 0 })
  const chips = useRef<Chip[]>([])
  const els = useRef<(HTMLDivElement | null)[]>([])
  const faces = useRef<(HTMLDivElement | null)[]>([])
  const design = useRef<HTMLDivElement>(null)
  const auto = useRef(autoplay)
  const onPickRef = useRef(onPick)
  onPickRef.current = onPick

  const closedAngle = (i: number) => -5 + (i - (n - 1) / 2) * 1.5 // a little tilted, every colour peeking out
  const openAngle = (i: number) => (n === 1 ? 0 : -SPREAD + (i * 2 * SPREAD) / (n - 1))
  if (chips.current.length !== n) chips.current = swatches.map((_, i) => ({ a: closedAngle(i), va: 0, l: 0, vl: 0, f: 0, vf: 0 }))

  const doOpen = useCallback((v: boolean) => {
    const u = ui.current
    if (u.open === v) return
    u.open = v
    if (v) u.openAt = performance.now()
    else { u.closeAt = performance.now(); u.hover = -1; setHover(-1) }
    setOpen(v)
  }, [])
  const doHover = useCallback((i: number) => {
    if (ui.current.hover === i) return
    ui.current.hover = i
    setHover(i)
  }, [])
  const doPick = useCallback((i: number) => {
    const u = ui.current
    if (u.picked === i) return
    u.picked = i
    u.pickAt = performance.now()
    setPicked(i)
    setCopied(false)
    onPickRef.current?.(i < 0 ? null : swatches[i])
  }, [swatches])
  const close = useCallback(() => {
    if (ui.current.picked >= 0) {
      doPick(-1)
      setTimeout(() => doOpen(false), 320)
    } else doOpen(false)
  }, [doOpen, doPick])

  // The springs: every chip has an angle about the pin, a lift along its own length, and a turn (to its back)
  useEffect(() => {
    const still = reduced()
    let raf = 0
    let last = performance.now()
    const c = (n - 1) / 2
    // what was last written to each chip: the same value isn't written again, so a deck at rest costs nothing
    const wrote: string[] = []
    const wroteFace: string[] = []
    const tick = (now: number) => {
      const u = ui.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      for (let i = 0; i < n; i++) {
        const s = chips.current[i]
        const far = Math.abs(i - c)
        // Opening: from the middle out, the outer chips last; closing: the outer ones first
        const fanned = u.open ? now - u.openAt >= far * 22 : now - u.closeAt < (c - far) * 16
        let ta = fanned ? openAngle(i) : closedAngle(i)
        let tl = 0
        let tf = 0
        if (u.picked >= 0) {
          if (i === u.picked) {
            ta *= 0.35
            tl = PULL
            tf = now - u.pickAt > 150 ? 180 : 0
          } else ta += Math.sign(i - u.picked) * 6 * Math.exp(-Math.abs(i - u.picked) / 1.6)
        } else if (u.hover >= 0 && u.open) {
          const d = Math.abs(i - u.hover)
          tl = d === 0 ? 18 : d === 1 ? 6 : d === 2 ? 2 : 0
          if (d > 0) ta += Math.sign(i - u.hover) * 2.2 * Math.exp(-d / 1.4)
        }
        const k = still ? 900 : 190 * (1 - 0.014 * far)
        const z = still ? 60 : 15
        // a few small steps, so it stays smooth at any frame rate
        for (let step = 0; step < 4; step++) {
          const h = dt / 4
          s.va += (k * (ta - s.a) - z * s.va) * h
          s.a += s.va * h
          s.vl += ((still ? 900 : 320) * (tl - s.l) - (still ? 60 : 22) * s.vl) * h
          s.l += s.vl * h
          s.vf += ((still ? 900 : 150) * (tf - s.f) - (still ? 60 : 17) * s.vf) * h
          s.f += s.vf * h
        }
        // the card flexes: its top lags behind when it swings fast
        const bend = still ? 0 : Math.max(-4, Math.min(4, s.va * 0.011))
        const el = els.current[i]
        if (el) {
          const lift = Math.max(0, s.l)
          const t = `rotate(${s.a.toFixed(2)}deg) translateY(${(-s.l).toFixed(2)}px) skewX(${bend.toFixed(2)}deg)`
          // a box shadow, not a filter: a filter on twelve moving chips is redrawn every frame
          const sh = lift > 0.5 ? `0 ${(2 + lift * 0.12).toFixed(1)}px ${(4 + lift * 0.2).toFixed(1)}px rgba(0,0,0,${(0.12 + Math.min(lift, 40) * 0.003).toFixed(3)})` : '-1px 0 2px rgba(0,0,0,.10)'
          const key = `${t}|${sh}|${i === u.picked}`
          if (wrote[i] !== key) {
            wrote[i] = key
            el.style.transform = t
            el.style.boxShadow = sh
            el.style.zIndex = String(i === u.picked ? 50 : i + 1)
          }
        }
        const face = faces.current[i]
        const ft = `perspective(700px) rotateY(${s.f.toFixed(2)}deg) scale(${(1 + Math.sin((s.f * Math.PI) / 180) * 0.04).toFixed(4)})`
        if (face && wroteFace[i] !== ft) { wroteFace[i] = ft; face.style.transform = ft }
      }
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    // only while it's on screen
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) }
    })
    if (root.current) io.observe(root.current)
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n])

  // Autoplay: fan out, browse to the end, come back to one, pull it out, put it back, close; then another
  useEffect(() => {
    auto.current = autoplay
    if (!autoplay) return
    const order = [3, 8, 5, 10, 1, 7].map((i) => i % n)
    let round = 0
    const timers: ReturnType<typeof setTimeout>[] = []
    const at = (ms: number, f: () => void) => timers.push(setTimeout(() => auto.current && f(), ms))
    const run = () => {
      const p = order[round++ % order.length]
      at(200, () => doOpen(true))
      for (let i = 0; i < n; i++) at(1100 + i * 110, () => doHover(i))
      const back = n - 1 - p
      for (let j = 1; j <= back; j++) at(1100 + n * 110 + j * 140, () => doHover(n - 1 - j))
      const t = 1100 + n * 110 + back * 140 + 300
      at(t, () => { doHover(-1); doPick(p) })
      at(t + 2600, () => doPick(-1))
      at(t + 3300, () => doOpen(false))
      at(t + 4400, run)
    }
    run()
    return () => timers.forEach(clearTimeout)
  }, [autoplay, n, doOpen, doHover, doPick])
  const stopAuto = () => { auto.current = false }

  // Which chip is under a point: the topmost one whose rectangle holds it
  const hit = (clientX: number, clientY: number) => {
    const d = design.current
    if (!d) return -1
    const r = d.getBoundingClientRect()
    const k = r.width / BW
    const dx = (clientX - r.left) / k - PX
    const dy = (clientY - r.top) / k - PY
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => (a === ui.current.picked ? 1 : b === ui.current.picked ? -1 : a - b)).reverse()
    for (const i of order) {
      const s = chips.current[i]
      const t = (s.a * Math.PI) / 180
      const lx = dx * Math.cos(t) + dy * Math.sin(t)
      const ly = dx * Math.sin(t) - dy * Math.cos(t) - s.l
      if (Math.abs(lx) <= CW / 2 + 2 && ly >= -HOLE && ly <= CH - HOLE) return i
    }
    return -1
  }
  const down = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: RPointerEvent) => {
    stopAuto()
    down.current = { x: e.clientX, y: e.clientY }
    if (ui.current.open && ui.current.picked < 0) doHover(hit(e.clientX, e.clientY))
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: RPointerEvent) => {
    if (!ui.current.open || ui.current.picked >= 0) return
    if (e.pointerType !== 'mouse' && !down.current) return
    doHover(hit(e.clientX, e.clientY))
  }
  const onUp = (e: RPointerEvent) => {
    if (!down.current) return
    down.current = null
    const u = ui.current
    const i = hit(e.clientX, e.clientY)
    if (!u.open) return doOpen(true)
    if (u.picked >= 0) return doPick(i === u.picked || i < 0 ? -1 : i)
    if (i >= 0) { doHover(-1); doPick(i) }
    if (e.pointerType !== 'mouse') doHover(-1)
  }
  const onKey = (e: KeyboardEvent) => {
    stopAuto()
    const u = ui.current
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (!u.open) doOpen(true)
      if (u.picked >= 0) doPick(-1)
      const from = u.hover < 0 ? (e.key === 'ArrowRight' ? -1 : n) : u.hover
      doHover(Math.max(0, Math.min(n - 1, from + (e.key === 'ArrowRight' ? 1 : -1))))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!u.open) doOpen(true)
      else if (u.picked >= 0) doPick(-1)
      else if (u.hover >= 0) doPick(u.hover)
    } else if (e.key === 'Escape') close()
  }

  const copy = () => {
    stopAuto()
    if (picked < 0) return
    navigator.clipboard?.writeText(swatches[picked].hex).catch(() => {})
    setCopied(true)
  }

  const shown = picked >= 0 ? picked : hover
  const sw = picked >= 0 ? swatches[picked] : null
  const [r, g, b] = sw ? rgb(sw.hex) : [0, 0, 0]
  const btn = 'outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:[outline-color:var(--oc)]'

  return (
    <div
      ref={root}
      className={`relative select-none overflow-hidden ${className}`}
      style={{ width: fill ? '100%' : width, height: fill ? '100%' : height, background: paper, color: ink, fontFamily: '"IBM Plex Sans", system-ui, sans-serif', ['--oc' as string]: ink }}
    >
      <style>{`
        @keyframes sf-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.sf-a{animation:none!important}}
      `}</style>
      <div ref={design} className="absolute left-1/2 top-1/2" style={{ width: BW, height: bh, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {/* Top: the chip you point at; a picked one's name and values, large */}
        {sw ? (
          <div key={`p${picked}`} className="absolute inset-x-7 top-6">
            <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
              <span>{L.title} <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">Nº {pad(picked + 1)} / {pad(n)}</span></span>
              <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">RGB {r} {g} {b}</span>
            </div>
            <div className="sf-a mt-3 text-[34px] font-light leading-none tracking-[-0.02em]" style={{ animation: 'sf-in 520ms 220ms cubic-bezier(.2,.8,.2,1) both' }}>{sw.name}</div>
            <div className="sf-a mt-2 font-mono text-[11px] tracking-[0.02em]" style={{ animation: 'sf-in 520ms 300ms cubic-bezier(.2,.8,.2,1) both' }}>{sw.hex.toUpperCase()}</div>
          </div>
        ) : (
          <div className="absolute inset-x-7 top-6 flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
            <span>{L.title} <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">Nº {shown >= 0 ? pad(shown + 1) : '––'} / {pad(n)}</span></span>
            <span className="flex items-center gap-2">
              {shown >= 0 ? (
                <>
                  <span className="inline-block h-[7px] w-[7px]" style={{ background: swatches[shown].hex, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)' }} />
                  {swatches[shown].name}
                </>
              ) : (
                <span className="opacity-40">{open ? '←  →' : L.open}</span>
              )}
            </span>
          </div>
        )}

        {/* The deck */}
        <div
          role="listbox"
          tabIndex={0}
          aria-label={`${L.title}: ${n} ${L.colours}`}
          aria-activedescendant={shown >= 0 ? `sf-${shown}` : undefined}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => { down.current = null }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !down.current && ui.current.picked < 0) doHover(-1) }}
          onKeyDown={onKey}
          className={`absolute inset-x-0 ${btn}`}
          style={{ top: 0, height: PY + 40, touchAction: 'none', cursor: 'pointer' }}
        >
          {swatches.map((s, i) => {
            const lt = light(s.hex)
            return (
              <div
                key={i}
                id={`sf-${i}`}
                role="option"
                aria-selected={i === picked}
                aria-label={`${s.name} ${s.hex}`}
                ref={(el) => { els.current[i] = el }}
                className="absolute rounded-[3px]"
                style={{ left: PX - CW / 2, top: PY - CH + HOLE, width: CW, height: CH, transformOrigin: `${CW / 2}px ${CH - HOLE}px`, willChange: 'transform' }}
              >
                <div ref={(el) => { faces.current[i] = el }} className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
                  {/* front: the colour, and the white strip with its name, value and the hole for the pin */}
                  <div className="absolute inset-0 overflow-hidden rounded-[3px]" style={{ backfaceVisibility: 'hidden', background: '#FBFAF7', boxShadow: 'inset 0 0 0 .5px rgba(0,0,0,.14)' }}>
                    <div className="absolute inset-x-0 top-0" style={{ height: CH - STRIP, background: `linear-gradient(172deg, rgba(255,255,255,.12), rgba(255,255,255,0) 38%, rgba(0,0,0,.05)), ${s.hex}` }} />
                    <div className="absolute inset-x-0 h-px" style={{ top: CH - STRIP, background: 'rgba(0,0,0,.06)' }} />
                    <div className="absolute left-[5px] right-[4px] text-[8.5px] leading-[1.15] text-[#111]" style={{ top: CH - STRIP + 6 }}>
                      <div className="truncate font-medium">{s.name}</div>
                      <div className="font-mono text-[7px] opacity-55">{s.hex.toUpperCase()}</div>
                    </div>
                    <span className="absolute h-[10px] w-[10px] rounded-full" style={{ left: CW / 2 - 5, top: CH - HOLE - 5, background: paper, boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,.35)' }} />
                  </div>
                  {/* back: the colour full bleed */}
                  <div className="absolute inset-0 overflow-hidden rounded-[3px]" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: `linear-gradient(188deg, rgba(255,255,255,.14), rgba(255,255,255,0) 40%, rgba(0,0,0,.06)), ${s.hex}`, boxShadow: 'inset 0 0 0 .5px rgba(0,0,0,.12)' }}>
                    <span className="absolute left-[6px] top-[8px] font-mono text-[7px] tracking-[0.04em]" style={{ color: lt ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.7)' }}>Nº {pad(i + 1)}</span>
                    <span className="absolute bottom-[34px] left-[7px] origin-bottom-left whitespace-nowrap font-mono text-[8px] tracking-[0.06em]" style={{ color: lt ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.78)', transform: 'translateX(9px) rotate(-90deg)' }}>{s.hex.toUpperCase()}</span>
                    <span className="absolute h-[10px] w-[10px] rounded-full" style={{ left: CW / 2 - 5, top: CH - HOLE - 5, background: paper, boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,.35)' }} />
                  </div>
                </div>
              </div>
            )
          })}
          {/* the pin */}
          <span
            className="pointer-events-none absolute rounded-full"
            style={{
              left: PX - 8, top: PY - 8, width: 16, height: 16, zIndex: 40,
              background: 'radial-gradient(circle at 35% 30%, #FFFFFF 0, #DAD5CC 22%, #9A948A 62%, #5F5A52 100%)',
              boxShadow: '0 1px 2px rgba(0,0,0,.35), inset 0 -1px 1px rgba(0,0,0,.25)',
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle at 40% 35%, #8C867C, #4A463F)' }} />
          </span>
        </div>

        {/* Bottom: a rule, the count or the picked value, and the buttons */}
        <span className="absolute h-px" style={{ left: 28, right: 28, top: PY + 50, background: ink }} />
        <div className="absolute inset-x-7 flex items-center justify-between" style={{ top: PY + 68 }}>
          <span className="font-mono text-[10px] tracking-[0.02em]">
            {sw ? (
              <span className="flex items-center gap-2"><span className="inline-block h-[7px] w-[7px]" style={{ background: sw.hex }} />{sw.hex.toUpperCase()}</span>
            ) : (
              <><span className="tabular-nums">{pad(n)}</span> <span className="opacity-60">{L.colours}</span></>
            )}
          </span>
          <span className="flex items-center gap-4 text-[11px] uppercase tracking-[0.08em]">
            {sw ? (
              <>
                <button type="button" onClick={() => { stopAuto(); doPick(-1) }} className={`underline underline-offset-4 ${btn}`}>{L.back}</button>
                <button type="button" onClick={copy} className={`h-8 min-w-[92px] px-4 ${btn}`} style={{ background: ink, color: paper }}>{copied ? L.copied : L.copy}</button>
              </>
            ) : open ? (
              <button type="button" onClick={() => { stopAuto(); close() }} className={`h-8 px-4 ${btn}`} style={{ boxShadow: `inset 0 0 0 1px ${ink}` }}>{L.close}</button>
            ) : (
              <button type="button" onClick={() => { stopAuto(); doOpen(true) }} className={`h-8 px-4 ${btn}`} style={{ background: ink, color: paper }}>{L.open}</button>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}
