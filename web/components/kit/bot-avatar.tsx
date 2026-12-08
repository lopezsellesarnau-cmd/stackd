'use client'

import { useEffect, useRef, useState } from 'react'
import { Bot } from './bot'

/**
 * Bot avatar · StackD Kit · editorial
 * A profile picture uploader set like a portrait in a magazine. Empty, it's the Bot standing in for you inside a
 * frame with crop marks at the corners, watching your cursor. Drag a photo over it and the marks close in and the
 * Bot's eyes widen. Drop it (or choose one) and the photo is uncovered top to bottom. Drag to move it, scroll or
 * pinch to zoom, with thirds on the frame while you move it; the rest of the photo shows faded around the frame,
 * so you see what's cut. Save gives you the cropped image, square (a Blob and a URL; JPEG by default), and the
 * caption under it reads its size.
 *
 * React + Tailwind, needs the Bot. Mouse, touch (one finger moves, two pinch) and keyboard (arrows move, + and −
 * zoom, Enter saves). Respects reduced motion.
 */

export type AvatarResult = { blob: Blob; url: string }

type Props = {
  /** The frame's size, px. Default 180. */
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
  /** Show the picture in a circle instead of the square frame (the file you get is square either way). */
  round?: boolean
  theme?: 'light' | 'dark'
  className?: string
}

const THEMES = {
  light: { paper: '#FFFFFF', ink: '#111111', field: '#F1F0EE' },
  dark: { paper: '#0B0A09', ink: '#F2F0EC', field: '#1A1917' },
}
const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const MAX_ZOOM = 4
const cap = 'text-[11px] uppercase tracking-[0.08em]'
const mono = 'font-mono text-[10px] tracking-[0.02em]'

export function BotAvatar({ size = 180, defaultSrc, editOnStart = false, onChange, output = 512, type = 'image/jpeg', maxMB = 10, round = false, theme = 'light', className = '' }: Props) {
  const c = THEMES[theme]
  const line = `color-mix(in srgb, ${c.ink} 16%, transparent)`
  const [phase, setPhase] = useState<'empty' | 'crop' | 'done'>(defaultSrc ? 'done' : 'empty')
  const [src, setSrc] = useState<string | null>(null) // the photo being cropped
  const [done, setDone] = useState<string | null>(defaultSrc ?? null) // the saved avatar
  const [kb, setKb] = useState(0)
  const [nat, setNat] = useState({ w: 1, h: 1 })
  const [zoom, setZoom] = useState(1)
  const [off, setOff] = useState({ x: 0, y: 0 }) // the photo's centre, from the frame's centre, px
  const [over, setOver] = useState(false)
  const [moving, setMoving] = useState(false)
  const [land, setLand] = useState(0) // a new uncovering
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const img = useRef<HTMLImageElement | null>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const pinch = useRef<{ d: number; z: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  // the photo at zoom 1 just covers the frame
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
    setKb(Math.max(1, Math.round(blob.size / 1024)))
    setDone(url); setPhase('done'); setLand((n) => n + 1)
    onChange?.({ blob, url })
  }
  const remove = () => { setDone(null); setSrc(null); setPhase('empty'); onChange?.(null) }

  // moving and pinching: one pointer moves, two pinch
  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setMoving(true)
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
  const up = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (!pointers.current.size) { drag.current = null; setMoving(false) }
  }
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
  const link = `${cap} underline underline-offset-4 outline-none transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-4`
  const ghost = Math.round(size * 0.3) // how much of the photo shows faded around the frame
  const radius = round ? '50%' : 0

  // Crop marks: four L's just outside the frame's corners; `inset` pulls them in (a file over it)
  const marks = (inset: number) => (
    <svg aria-hidden className="pointer-events-none absolute" style={{ left: -10, top: -10, width: size + 20, height: size + 20, overflow: 'visible' }}>
      {[[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]].map(([fx, fy, dx, dy], i) => {
        const x = fx * (size + 20), y = fy * (size + 20)
        return (
          <path key={i} d={`M${x} ${y + dy * 12}V${y}H${x + dx * 12}`} fill="none" stroke={c.ink} strokeWidth="1"
            style={{ transform: `translate(${dx * inset}px, ${dy * inset}px)`, transition: `transform 420ms ${EASE}` }} />
        )
      })}
    </svg>
  )
  const photo = (faded: boolean) => (
    <img src={src ?? ''} alt={faded ? '' : 'Your picture'} draggable={false}
      className={`absolute left-1/2 top-1/2 max-w-none ${faded ? 'opacity-25' : ''}`}
      style={{ width: nat.w * scale, height: nat.h * scale, transform: `translate(calc(-50% + ${off.x}px), calc(-50% + ${off.y}px))` }} />
  )

  return (
    <div className={`inline-flex flex-col items-center ${className}`} style={{ color: c.ink }} {...dropProps}>
      <style>{CSS}</style>
      {pick}
      {phase === 'crop' && src ? (
        <>
          {/* the photo: faded all around, full inside the frame */}
          <div
            ref={stage}
            role="application" aria-label="Move and zoom your picture. Arrow keys move it, plus and minus zoom, Enter saves." tabIndex={0}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} onKeyDown={keys}
            className="relative cursor-grab touch-none select-none outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] active:cursor-grabbing"
            style={{ width: size + ghost * 2, height: size + ghost * 2, ["--oc" as string]: c.ink }}
          >
            <div className="absolute inset-0 overflow-hidden" style={{ background: c.field }}>{photo(true)}</div>
            <div key={land} className="ba-a ba-land absolute overflow-hidden" style={{ left: ghost, top: ghost, width: size, height: size, borderRadius: radius }}>
              {photo(false)}
              {/* thirds, while you move it */}
              <svg aria-hidden className="pointer-events-none absolute inset-0" width={size} height={size} style={{ opacity: moving ? 0.9 : 0, transition: `opacity 260ms ${EASE}` }}>
                {[1, 2].map((k) => (
                  <g key={k} stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="1" shapeRendering="crispEdges">
                    <line x1={(size * k) / 3} y1="0" x2={(size * k) / 3} y2={size} />
                    <line x1="0" y1={(size * k) / 3} x2={size} y2={(size * k) / 3} />
                  </g>
                ))}
              </svg>
            </div>
            <div className="pointer-events-none absolute" style={{ left: ghost, top: ghost, width: size, height: size }}>{marks(0)}</div>
          </div>

          {/* zoom: a ruled slider with its reading */}
          <label className="mt-5 flex w-full items-center gap-3" style={{ maxWidth: size + ghost * 2 }}>
            <span className={cap}>Zoom</span>
            <span className="relative flex h-5 flex-1 items-center">
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-px" style={{ background: line }} />
              <span aria-hidden className="absolute left-0 top-1/2 h-px" style={{ width: `${((zoom - 1) / (MAX_ZOOM - 1)) * 100}%`, background: c.ink }} />
              {[0, 1, 2, 3].map((t) => (
                <span key={t} aria-hidden className="absolute top-[6px] h-2 w-px" style={{ left: `${(t / 3) * 100}%`, background: line }} />
              ))}
              <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={zoom} aria-label="Zoom"
                onChange={(e) => { const z = +e.target.value; setZoom(z); setOff((o) => fit(o, z)) }}
                className="ba-range relative h-5 w-full cursor-pointer appearance-none bg-transparent" style={{ ['--knob' as string]: c.ink, ['--paper' as string]: c.paper }} />
            </span>
            <span className={`${mono} w-10 text-right tabular-nums`}>{zoom.toFixed(2)}×</span>
          </label>
          <div className="mt-4 flex w-full items-center justify-between" style={{ maxWidth: size + ghost * 2 }}>
            <button type="button" onClick={() => input.current?.click()} className={link}>Change</button>
            <button type="button" onClick={save} className={`${cap} h-9 px-5 outline-none transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2 active:opacity-70`} style={{ background: c.ink, color: c.paper, ["--oc" as string]: c.ink }}>Save</button>
          </div>
          <span className="sr-only" aria-live="polite">{`Zoom ${Math.round(zoom * 100)}%`}</span>
        </>
      ) : phase === 'done' && done ? (
        <>
          <div className="relative" style={{ width: size, height: size, margin: 10 }}>
            <button type="button" onClick={reopen} aria-label="Edit your picture" className="block overflow-hidden outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-4" style={{ width: size, height: size, borderRadius: radius, ["--oc" as string]: c.ink }}>
              <img key={land} src={done} alt="Your picture" className="ba-a ba-land h-full w-full object-cover" />
            </button>
            {marks(0)}
          </div>
          {/* the caption, like under a portrait */}
          <div className="mt-4 flex w-full items-baseline justify-between gap-4 whitespace-nowrap" style={{ maxWidth: size + 20 }}>
            <span className={cap}>Portrait</span>
            <span className={`${mono} opacity-60`}>{output} × {output}{kb ? ` · ${kb} KB` : ''}</span>
          </div>
          <div className="mt-3 flex w-full items-center justify-between gap-4 whitespace-nowrap" style={{ maxWidth: size + 20 }}>
            <button type="button" onClick={reopen} className={link}>Edit</button>
            <span className="flex gap-4">
              <button type="button" onClick={() => input.current?.click()} className={link}>Change</button>
              <button type="button" onClick={remove} className={`${link} opacity-50`}>Remove</button>
            </span>
          </div>
        </>
      ) : (
        <>
          {/* empty: the Bot stands in for you; the crop marks close in when a file comes over it */}
          <div className="relative" style={{ width: size, height: size, margin: 10 }}>
            <button
              type="button" onClick={() => input.current?.click()} aria-label="Add a picture: choose a file, or drop one here"
              className="relative grid place-items-center overflow-hidden outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-4"
              style={{ width: size, height: size, borderRadius: radius, background: over ? `color-mix(in srgb, ${c.ink} 9%, ${c.field})` : c.field, ["--oc" as string]: c.ink, transition: `background-color 260ms ${EASE}` }}
            >
              {/* the Bot sits low in the frame, like a head and shoulders */}
              <span className="absolute left-1/2" style={{ bottom: -size * 0.12, transform: `translateX(-50%) translateY(${over ? -size * 0.04 : 0}px)`, transition: `transform 420ms ${EASE}` }}>
                <Bot size={size * 0.62} shape="arch" eyes="tall" color={c.ink} eyeColor={c.paper} eyeScale={over ? 1.35 : 1} happy={over} follow={0.9} poke={false} />
              </span>
            </button>
            {marks(over ? 8 : 0)}
          </div>
          <div className="mt-4 flex w-full items-baseline justify-between gap-4 whitespace-nowrap" style={{ maxWidth: size + 20 }}>
            <span className={cap}>{over ? 'Drop it' : 'Add a photo'}</span>
            <span className={`${mono} opacity-60`}>JPG · PNG</span>
          </div>
          <div className="mt-3 flex w-full items-center justify-between gap-4 whitespace-nowrap" style={{ maxWidth: size + 20 }}>
            <button type="button" onClick={() => input.current?.click()} className={link}>Choose a file</button>
            <span className={`${cap} opacity-50`}>or drop it</span>
          </div>
          <p aria-live="polite" className={`${cap} mt-3 h-4 w-full`} style={{ maxWidth: size + 20, color: error ? '#A3261B' : undefined }}>{error}</p>
        </>
      )}
    </div>
  )
}

const CSS = `
.ba-land{animation:ba-land 720ms cubic-bezier(.25,1,.5,1) both}
@keyframes ba-land{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
.ba-range::-webkit-slider-runnable-track{height:20px;background:transparent}
.ba-range::-webkit-slider-thumb{appearance:none;width:9px;height:20px;background:var(--knob);border:none;border-radius:0;box-shadow:0 0 0 3px var(--paper)}
.ba-range::-moz-range-thumb{width:9px;height:20px;border:none;border-radius:0;background:var(--knob)}
@media (prefers-reduced-motion:reduce){.ba-a{animation:none!important}}
`
