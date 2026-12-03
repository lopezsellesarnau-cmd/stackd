'use client'

import { useEffect, useRef, useState } from 'react'
import { Bot } from './bot'

/**
 * Bot avatar · StackD Kit
 * A profile picture uploader. Empty, it's the Bot in a dashed circle, watching your cursor; drag a photo over it and
 * the circle swells and the Bot's eyes widen. Drop it (or pick one) and it lands in the circle with a jelly squash.
 * Drag to move it, scroll or pinch to zoom; the rest of the photo shows faded around the circle, so you see what's
 * cut. Save gives you the cropped image, square (a Blob and a URL; JPEG by default).
 *
 * React + Tailwind, needs the Bot. Mouse, touch (one finger moves, two pinch) and keyboard (arrows move, + and −
 * zoom, Enter saves). Respects reduced motion.
 */

export type AvatarResult = { blob: Blob; url: string }

type Props = {
  /** The circle's size, px. Default 180. */
  size?: number
  /** A picture to start with (a URL). */
  defaultSrc?: string
  /** With defaultSrc: open it straight in the cropper (to edit a picture someone already has). */
  editOnStart?: boolean
  /** Called with the cropped image when Save is pressed, or with null when the picture is removed. */
  onChange?: (result: AvatarResult | null) => void
  /** Size of the image you get, px (square). Default 512. */
  output?: number
  /** The image you get: "image/jpeg" (default, small for photos), "image/webp" or "image/png". */
  type?: 'image/jpeg' | 'image/webp' | 'image/png'
  /** Largest file accepted, MB. Default 10. */
  maxMB?: number
  theme?: 'light' | 'dark'
  className?: string
}

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
const THEMES = {
  light: { card: '#FFFFFF', ink: '#141310', dim: 'rgba(20,19,16,0.55)', soft: 'rgba(20,19,16,0.05)', line: 'rgba(20,19,16,0.18)' },
  dark: { card: '#1E1D1A', ink: '#F2F0EC', dim: 'rgba(242,240,236,0.55)', soft: 'rgba(242,240,236,0.07)', line: 'rgba(242,240,236,0.25)' },
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const MAX_ZOOM = 4

export function BotAvatar({ size = 180, defaultSrc, editOnStart = false, onChange, output = 512, type = 'image/jpeg', maxMB = 10, theme = 'light', className = '' }: Props) {
  const c = THEMES[theme]
  const [phase, setPhase] = useState<'empty' | 'crop' | 'done'>(defaultSrc ? 'done' : 'empty')
  const [src, setSrc] = useState<string | null>(null) // the photo being cropped
  const [done, setDone] = useState<string | null>(defaultSrc ?? null) // the saved avatar
  const [nat, setNat] = useState({ w: 1, h: 1 })
  const [zoom, setZoom] = useState(1)
  const [off, setOff] = useState({ x: 0, y: 0 }) // the photo's centre, from the circle's centre, px
  const [over, setOver] = useState(false)
  const [land, setLand] = useState(0) // a new jelly landing
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const img = useRef<HTMLImageElement | null>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const pinch = useRef<{ d: number; z: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  // the photo at zoom 1 just covers the circle
  const base = size / Math.min(nat.w, nat.h)
  const scale = base * zoom
  const fit = (o: { x: number; y: number }, z = zoom) => {
    const s = base * z, rx = Math.max(0, (nat.w * s - size) / 2), ry = Math.max(0, (nat.h * s - size) / 2)
    return { x: clamp(o.x, -rx, rx), y: clamp(o.y, -ry, ry) }
  }

  const open = (file: File | undefined) => {
    setError('')
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('That isn’t a picture'); return }
    if (file.size > maxMB * 1024 * 1024) { setError(`Too large · max ${maxMB} MB`); return }
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => {
      img.current = im
      setNat({ w: im.naturalWidth, h: im.naturalHeight })
      setZoom(1); setOff({ x: 0, y: 0 })
      setSrc(url); setPhase('crop'); setLand((n) => n + 1)
    }
    im.onerror = () => setError('This picture couldn’t be opened')
    im.src = url
  }
  // a saved avatar to edit again
  const reopen = () => {
    if (!done) return
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => { img.current = im; setNat({ w: im.naturalWidth, h: im.naturalHeight }); setZoom(1); setOff({ x: 0, y: 0 }); setSrc(done); setPhase('crop') }
    im.src = done
  }

  // edit the starting picture right away
  useEffect(() => { if (defaultSrc && editOnStart) reopen() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    const im = img.current
    if (!im) return
    const cv = document.createElement('canvas'); cv.width = cv.height = output
    const g = cv.getContext('2d')!
    const k = output / size
    g.imageSmoothingQuality = 'high'
    const w = nat.w * scale * k, h = nat.h * scale * k
    g.drawImage(im, output / 2 + off.x * k - w / 2, output / 2 + off.y * k - h / 2, w, h)
    if (type === 'image/jpeg') { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, output, output) } // no black behind a transparent picture
    const blob: Blob | null = await new Promise((r) => cv.toBlob(r, type, 0.9))
    if (!blob) { setError('The picture couldn’t be saved'); return }
    const url = URL.createObjectURL(blob)
    setDone(url); setPhase('done'); setLand((n) => n + 1)
    onChange?.({ blob, url })
  }
  const remove = () => { setDone(null); setSrc(null); setPhase('empty'); onChange?.(null) }

  // moving and pinching: one pointer moves, two pinch
  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 1) drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y }
    if (pointers.current.size === 2) { const [a, b] = Array.from(pointers.current.values()); pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }; drag.current = null }
  }
  const move = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values())
      const z = clamp(pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d), 1, MAX_ZOOM)
      setZoom(z); setOff((o) => fit(o, z))
    } else if (drag.current) {
      const d = drag.current
      setOff(fit({ x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y }))
    }
  }
  const up = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; if (!pointers.current.size) drag.current = null }
  const wheel = (e: React.WheelEvent) => { const z = clamp(zoom * Math.exp(-e.deltaY * 0.002), 1, MAX_ZOOM); setZoom(z); setOff((o) => fit(o, z)) }
  // the page shouldn't scroll while you zoom with the wheel over the photo
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const stop = (e: WheelEvent) => e.preventDefault()
    el.addEventListener('wheel', stop, { passive: false })
    return () => el.removeEventListener('wheel', stop)
  }, [phase])
  const keys = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 30 : 8
    const by = (dx: number, dy: number) => { e.preventDefault(); setOff((o) => fit({ x: o.x + dx, y: o.y + dy })) }
    if (e.key === 'ArrowLeft') by(step, 0)
    else if (e.key === 'ArrowRight') by(-step, 0)
    else if (e.key === 'ArrowUp') by(0, step)
    else if (e.key === 'ArrowDown') by(0, -step)
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); const z = clamp(zoom * 1.15, 1, MAX_ZOOM); setZoom(z); setOff((o) => fit(o, z)) }
    else if (e.key === '-') { e.preventDefault(); const z = clamp(zoom / 1.15, 1, MAX_ZOOM); setZoom(z); setOff((o) => fit(o, z)) }
    else if (e.key === 'Enter') { e.preventDefault(); save() }
  }

  const dropProps = {
    onDragEnter: (e: React.DragEvent) => { e.preventDefault(); setOver(true) },
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(true) },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files?.[0]) },
  }
  const pick = <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { open(e.target.files?.[0]); e.target.value = '' }} />
  const pill = 'ba-press h-9 rounded-full px-4 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]'
  const ghost = size * 0.32 // how much of the photo shows faded around the circle

  return (
    <div className={`inline-flex flex-col items-center gap-4 ${className}`} style={{ color: c.ink, fontFamily: FONT }} {...dropProps}>
      <style>{CSS}</style>
      {pick}
      {phase === 'crop' && src ? (
        <>
          {/* the photo: faded all around, full inside the circle */}
          <div
            ref={stage}
            role="application" aria-label="Move and zoom your picture. Arrow keys move it, plus and minus zoom, Enter saves." tabIndex={0}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} onKeyDown={keys}
            className="relative cursor-grab touch-none select-none rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344] active:cursor-grabbing"
            style={{ width: size + ghost * 2, height: size + ghost * 2 }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-[28px]" style={{ background: c.soft }}>
              <img src={src} alt="" draggable={false} className="absolute left-1/2 top-1/2 max-w-none opacity-30" style={{ width: nat.w * scale, height: nat.h * scale, transform: `translate(calc(-50% + ${off.x}px), calc(-50% + ${off.y}px))` }} />
            </div>
            <div key={land} className="ba-land absolute overflow-hidden rounded-full" style={{ left: ghost, top: ghost, width: size, height: size, boxShadow: `0 0 0 3px ${c.card}, 0 12px 30px rgba(20,19,16,0.25)` }}>
              <img src={src} alt="Your picture" draggable={false} className="absolute left-1/2 top-1/2 max-w-none" style={{ width: nat.w * scale, height: nat.h * scale, transform: `translate(calc(-50% + ${off.x}px), calc(-50% + ${off.y}px))` }} />
            </div>
          </div>
          {/* zoom */}
          <label className="flex w-full max-w-[240px] items-center gap-3 text-[12px]" style={{ color: c.dim }}>
            <span aria-hidden>−</span>
            <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={zoom} aria-label="Zoom"
              onChange={(e) => { const z = +e.target.value; setZoom(z); setOff((o) => fit(o, z)) }}
              className="ba-range h-1 flex-1 cursor-pointer appearance-none rounded-full" style={{ background: `linear-gradient(to right, ${c.ink} ${((zoom - 1) / (MAX_ZOOM - 1)) * 100}%, ${c.line} 0)`, ['--knob' as string]: c.ink }} />
            <span aria-hidden>+</span>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className={pill} style={{ background: c.soft, color: c.ink }}>Change</button>
            <button type="button" onClick={save} className={pill} style={{ background: c.ink, color: c.card }}>Save</button>
          </div>
          <span className="sr-only" aria-live="polite">{`Zoom ${Math.round(zoom * 100)}%`}</span>
        </>
      ) : phase === 'done' && done ? (
        <>
          <div className="relative" style={{ width: size, height: size }}>
            <button type="button" onClick={reopen} aria-label="Edit your picture" className="ba-press block overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ width: size, height: size }}>
              <img key={land} src={done} alt="Your picture" className="ba-land h-full w-full object-cover" />
            </button>
            {/* the edit badge */}
            <button type="button" onClick={reopen} aria-label="Edit your picture" className="ba-press absolute grid place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]" style={{ right: size * 0.04, bottom: size * 0.04, width: 38, height: 38, background: c.ink, color: c.card, boxShadow: `0 0 0 3px ${c.card}` }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" /></svg>
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className={pill} style={{ background: c.soft, color: c.ink }}>Change</button>
            <button type="button" onClick={remove} className={pill} style={{ background: 'transparent', color: c.dim }}>Remove</button>
          </div>
        </>
      ) : (
        <>
          {/* empty: the Bot in a dashed circle; it swells when a file comes over it */}
          <button
            type="button" onClick={() => input.current?.click()} aria-label="Add a picture: choose a file, or drop one here"
            className="ba-press relative grid place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344]"
            style={{
              width: size, height: size, background: over ? c.soft : 'transparent',
              transform: over ? 'scale(1.08)' : 'scale(1)', transition: 'transform 520ms cubic-bezier(.34,1.8,.5,1), background-color 200ms',
            }}
          >
            <svg className="absolute inset-0" width={size} height={size} viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="48.5" fill="none" stroke={over ? c.ink : c.line} strokeWidth={over ? 1.6 : 1.2} strokeDasharray="4 4" style={{ transition: 'stroke 200ms' }} />
            </svg>
            <Bot size={size * 0.5} shape="circle" eyes="tall" color={c.ink} eyeColor={c.card} eyeScale={over ? 1.35 : 1} happy={over} follow={0.9} />
          </button>
          <div className="text-center">
            <p className="text-[15px] font-semibold">Add a photo</p>
            <p className="mt-0.5 text-[12.5px]" style={{ color: error ? '#B8463C' : c.dim }}>{error || 'Drop it here or click to choose'}</p>
          </div>
        </>
      )}
    </div>
  )
}

const CSS = `
.ba-press{transition:transform 420ms cubic-bezier(.34,1.8,.5,1),opacity 200ms}
.ba-press:active{transform:scale(.94,.9);transition-duration:90ms}
.ba-land{animation:ba-land 620ms cubic-bezier(.3,1.5,.5,1) both}
@keyframes ba-land{0%{transform:scale(.6);opacity:0}45%{transform:scale(1.1,.9);opacity:1}70%{transform:scale(.96,1.04)}100%{transform:scale(1)}}
.ba-range::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:999px;background:var(--knob);box-shadow:0 0 0 3px #fff,0 2px 6px rgba(0,0,0,.2)}
.ba-range::-moz-range-thumb{width:18px;height:18px;border:none;border-radius:999px;background:var(--knob)}
@media (prefers-reduced-motion:reduce){.ba-land{animation:none!important}}
`
