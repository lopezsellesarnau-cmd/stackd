'use client'

import { useEffect, useRef } from 'react'
import { SHAPES, type BotShape } from './bot'
import { sounds, type SoundName } from './sounds'
import { PALETTES, table, box, type ChromeMaterial } from './chrome-word'

/**
 * A sound as a little Bot: one of the Bot's bodies, painted like the Chrome word, in hard bands from its rim to its
 * core (chrome, or a colour map), with two long eyes that follow the cursor around the page. Point at it and the
 * paint melts into rings under the pointer. Press it to hear it: the rings open from the middle as loud as the sound
 * is, and the body squashes and springs like jelly.
 *
 * A canvas for the body (drawn again only while something moves) and an SVG for the eyes.
 * React + Tailwind, needs the Bot (for its shapes), ChromeWord (for the paints) and sounds.ts. Respects reduced motion.
 */

type Look = { shape: BotShape; paint: ChromeMaterial }

// each sound's body and paint
export const SOUND_LOOK: Record<SoundName, Look> = {
  boop: { shape: 'circle', paint: 'metal' },
  blink: { shape: 'triangle', paint: 'sea' },
  babble: { shape: 'squircle', paint: 'fire' },
  blob: { shape: 'cloud', paint: 'neon' },
  yep: { shape: 'pill', paint: 'sea' },
  nope: { shape: 'pill', paint: 'metal' },
  jelly: { shape: 'drop', paint: 'pop' },
  whee: { shape: 'circle', paint: 'neon' },
  fly: { shape: 'hexagon', paint: 'metal' },
  oof: { shape: 'squircle', paint: 'metal' },
  page: { shape: 'arch', paint: 'metal' },
  yay: { shape: 'clover', paint: 'sea' },
  hmm: { shape: 'triangle', paint: 'fire' },
  psst: { shape: 'hexagon', paint: 'neon' },
  rainbow: { shape: 'arch', paint: 'neon' },
  // the band
  pluck: { shape: 'triangle', paint: 'neon' },
  choir: { shape: 'cloud', paint: 'sea' },
  bwah: { shape: 'arch', paint: 'fire' },
  growl: { shape: 'squircle', paint: 'neon' },
  glass: { shape: 'hexagon', paint: 'sea' },
  tok: { shape: 'circle', paint: 'fire' },
  whistle: { shape: 'pill', paint: 'pop' },
  drop: { shape: 'drop', paint: 'sea' },
  boots: { shape: 'squircle', paint: 'pop' },
  kah: { shape: 'clover', paint: 'fire' },
  tss: { shape: 'triangle', paint: 'pop' },
  zap: { shape: 'hexagon', paint: 'fire' },
}

const LUTS = new Map<string, Uint8ClampedArray>()
const lutFor = (p: ChromeMaterial) => {
  let t = LUTS.get(p)
  if (!t) { t = table(PALETTES[p], p !== 'metal'); LUTS.set(p, t) }
  return t
}

// how loud each sound is over time (100 steps a second), measured once from the sound itself
const ENVELOPES = new Map<SoundName, Float32Array>()
const envelope = async (name: SoundName) => {
  if (ENVELOPES.has(name)) return ENVELOPES.get(name)!
  const buf = await sounds.render(name, { sampleRate: 22050 })
  const d = buf.getChannelData(0), step = Math.round(buf.sampleRate / 100), n = Math.ceil(d.length / step)
  const env = new Float32Array(n)
  let top = 0
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * step; j < Math.min(d.length, (i + 1) * step); j++) s += d[j] * d[j]; env[i] = Math.sqrt(s / step); top = Math.max(top, env[i]) }
  for (let i = 0; i < n; i++) env[i] = Math.min(1, env[i] / (top || 1))
  ENVELOPES.set(name, env)
  return env
}

type Props = {
  sound: SoundName
  /** Width and height, px. */
  size?: number
  /** Press it to play (with `force`: the press asked for it, so it plays even while sounds are off). */
  playable?: boolean
  /** Play it now: change the number to play again (for a play button elsewhere). */
  trigger?: number
  /** With `trigger`, only animate: the caller plays the sound itself, inside its click (Safari only allows audio
   *  that starts right in the click, not a moment later). */
  silentTrigger?: boolean
  /** Called when it starts playing. */
  onPlay?: () => void
  className?: string
}

const VB = 108 // the drawing box: the Bot's 100 units and a little room around them
const EYE_W = 10, EYE_H = 27 // long, upright eyes

export function SoundOrb({ sound, size = 160, playable = true, trigger, silentTrigger = false, onPlay, className = '' }: Props) {
  const look = SOUND_LOOK[sound]
  const body = SHAPES[look.shape]
  const wrap = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const squash = useRef<HTMLSpanElement>(null)
  const eyes = useRef<(SVGRectElement | null)[]>([])
  const api = useRef<{ play: (withSound?: boolean) => void } | null>(null)
  const played = useRef(onPlay); played.current = onPlay

  useEffect(() => {
    const c = canvas.current, el = wrap.current
    if (!c || !el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const r = Math.min(2, window.devicePixelRatio || 1)
    const w = Math.round(size * r), h = w
    c.width = w; c.height = h
    const k = w / VB
    // the field: the body, blurred, so the paint has a rim and a core
    const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h
    const g = tmp.getContext('2d', { willReadFrequently: true })!
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h)
    g.setTransform(k, 0, 0, k, 4 * k, 4 * k)
    g.fillStyle = '#fff'; g.fill(new Path2D(body.d))
    const px = g.getImageData(0, 0, w, h).data
    // two blurs of the body: a small one for a clean outline (mask), a big one for the paint, so the bands run
    // from the rim all the way to the core across the whole body (normalised: the deepest point is the core)
    const f = new Float32Array(w * h), mask = new Float32Array(w * h), buf = new Float32Array(w * h)
    for (let i = 0; i < w * h; i++) f[i] = mask[i] = px[i * 4] / 255
    const small = Math.max(1, Math.round(w * 0.008)), big = Math.max(3, Math.round(w * 0.07))
    for (let n = 0; n < 2; n++) { box(mask, buf, w, h, small, 1, w); box(buf, mask, h, w, small, w, 1) }
    for (let n = 0; n < 3; n++) { box(f, buf, w, h, big, 1, w); box(buf, f, h, w, big, w, 1) }
    let top = 0
    for (let i = 0; i < w * h; i++) if (mask[i] > 0.5) top = Math.max(top, f[i])
    // inside the outline: from the floor at the rim to 1 at the core
    const lo = 34 / 255
    for (let i = 0; i < w * h; i++) f[i] = mask[i] > 0.02 ? lo + (1 - lo) * Math.min(1, Math.max(0, f[i] / (top || 1) - 0.08) / 0.92) : 0

    const out = c.getContext('2d')!
    const img = out.createImageData(w, h)
    const lut = lutFor(look.paint)
    let env: Float32Array | null = null
    envelope(sound).then((e) => { env = e })
    const st = { amp: 0, s: 0, v: 0, start: -1, raf: 0, last: performance.now(), hx: 0.5, hy: 0.5, hover: 0, want: 0, lx: 0, ly: 0, tlx: 0, tly: 0 }
    const FLOOR = 34

    const paint = () => {
      const d = img.data
      const hx = st.hx * w, hy = st.hy * h, Rc = w * 0.42, Rc2 = Rc * Rc
      const cool = st.hover * 0.6
      const ring = st.amp * 0.75 // the sound opens rings from the middle
      const cx = w / 2, cy = h / 2, Rs = w * 0.5, Rs2 = Rs * Rs
      for (let y = 0, i = 0; y < h; y++) {
        for (let x = 0; x < w; x++, i++) {
          let v = f[i]
          const o = i * 4
          if (mask[i] < 0.02) { d[o + 3] = 0; continue }
          if (cool > 0.002) {
            const q = ((x - hx) * (x - hx) + (y - hy) * (y - hy)) / Rc2
            if (q < 1) { const rr = Math.sqrt(q); v *= 1 - cool * (rr < 0.45 ? 1 - 0.4 * (rr / 0.45) : 0.6 * (1 - (rr - 0.45) / 0.55)) }
          }
          if (ring > 0.002) {
            const q = ((x - cx) * (x - cx) + (y - cy) * (y - cy)) / Rs2
            if (q < 1) v *= 1 - ring * (1 - q)
          }
          const li = Math.max(0, Math.min(255, Math.round(v * 255))) * 4
          // the outline stays: pixels the cooling pushed under the floor keep the rim colour
          const rim = li < FLOOR * 4
          d[o] = lut[rim ? FLOOR * 4 : li]; d[o + 1] = lut[(rim ? FLOOR * 4 : li) + 1]; d[o + 2] = lut[(rim ? FLOOR * 4 : li) + 2]
          d[o + 3] = Math.min(255, mask[i] * 2 * 255)
        }
      }
      out.putImageData(img, 0, 0)
      // the body squashes and stretches on a spring (wider and lower as it's struck)
      if (squash.current) squash.current.style.transform = `scale(${1 + st.s * 0.08}, ${1 - st.s * 0.1})`
      // the eyes: looking toward the cursor, a little narrower on the loudest moments
      eyes.current.forEach((e, i) => {
        if (!e) return
        const eh = EYE_H * (1 - st.amp * 0.4)
        e.setAttribute('x', (body.cx + (i ? 1 : -1) * 13 - EYE_W / 2 + st.lx * 7).toFixed(2))
        e.setAttribute('y', (body.cy - eh / 2 + st.ly * 6).toFixed(2))
        e.setAttribute('height', eh.toFixed(2))
      })
    }

    const frame = (now: number) => {
      st.raf = 0
      const dt = Math.min(48, now - st.last) / 1000
      st.last = now
      let target = 0
      if (st.start >= 0 && env) {
        const i = Math.max(0, Math.floor((now - st.start) / 10))
        if (i < env.length) target = env[i]
        else st.start = -1
      }
      st.amp += (target - st.amp) * Math.min(1, dt * (target > st.amp ? 30 : 7))
      st.hover += (st.want - st.hover) * Math.min(1, dt * 8)
      st.lx += (st.tlx - st.lx) * Math.min(1, dt * 10); st.ly += (st.tly - st.ly) * Math.min(1, dt * 10)
      st.v += ((st.amp - st.s) * 260 - st.v * 13) * dt
      st.s += st.v * dt
      paint()
      const moving = st.start >= 0 || st.amp > 0.003 || Math.abs(st.s) > 0.002 || Math.abs(st.v) > 0.01 || Math.abs(st.want - st.hover) > 0.003 || Math.abs(st.tlx - st.lx) > 0.002 || Math.abs(st.tly - st.ly) > 0.002
      if (moving) st.raf = requestAnimationFrame(frame)
    }
    const run = () => { if (!st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) } }

    api.current = {
      play: (withSound = true) => {
        if (withSound) sounds.play(sound, { force: true })
        played.current?.()
        if (still) return
        st.start = performance.now()
        st.v += 2.2 // the press itself gives it a little knock
        run()
      },
    }
    // the eyes follow the cursor anywhere on the page; the paint melts only while it's over the Bot
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height
      const dx = x - 0.5, dy = y - 0.5, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d * 1.6)
      st.tlx = (dx / d) * reach; st.tly = (dy / d) * reach
      const over = x >= 0 && x <= 1 && y >= 0 && y <= 1
      st.want = over && !still ? 1 : 0
      if (over) { st.hx = x; st.hy = y }
      run()
    }
    window.addEventListener('pointermove', move, { passive: true })
    paint()
    return () => { cancelAnimationFrame(st.raf); window.removeEventListener('pointermove', move); api.current = null }
  }, [sound, size, body, look.paint])

  // played from outside (a play button)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (trigger != null) api.current?.play(!silentTrigger)
  }, [trigger, silentTrigger])

  const label = sound.replace(/([A-Z])/g, ' $1').toLowerCase()
  const art = (
    <span ref={wrap} className="relative block" style={{ width: size, height: size }} role={playable ? undefined : 'img'} aria-label={playable ? undefined : `The ${label} sound`}>
      {/* squashes toward its base */}
      <span ref={squash} className="absolute inset-0 block" style={{ transformOrigin: `50% ${((body.cy + 44) / VB) * 100}%` }}>
        <canvas ref={canvas} aria-hidden className="absolute inset-0 block" style={{ width: size, height: size }} />
        <svg viewBox={`-4 -4 ${VB} ${VB}`} width={size} height={size} aria-hidden className="absolute inset-0 block overflow-visible">
          {[-1, 1].map((s, i) => (
            <rect key={s} ref={(el) => { eyes.current[i] = el }} x={body.cx + s * 13 - EYE_W / 2} y={body.cy - EYE_H / 2} width={EYE_W} height={EYE_H} rx={EYE_W / 2} fill="#FFFFFF" />
          ))}
        </svg>
      </span>
    </span>
  )
  return playable ? (
    <button type="button" onClick={() => api.current?.play()} aria-label={`Play the ${label} sound`} className={`block rounded-[40%] outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344] ${className}`} style={{ width: size, height: size }}>
      {art}
    </button>
  ) : (
    <span className={`block ${className}`} style={{ width: size, height: size }}>{art}</span>
  )
}
