'use client'

import { useEffect, useId, useRef } from 'react'
import { SHAPES, type BotShape } from './bot'
import { sounds, type SoundName } from './sounds'

/**
 * Sound orb · StackD Kit
 * A sound as a little Bot: one of the Bot's bodies, filled with a soft mesh of colour (four patches that melt into each
 * other, each sound in its own colours), with its eyes. Press it to hear it: it squashes and springs like jelly as much
 * as the sound is loud at that moment (its real loudness, measured from the sound itself), the colours drift a little,
 * and it settles. Point at it and a soft light follows your cursor. At rest it's still, so a page full of them costs
 * nothing.
 *
 * SVG. React + Tailwind, needs the Bot (for its shapes) and sounds.ts. Respects reduced motion.
 */

type Mesh = { shape: BotShape; base: string; blobs: [string, string, string, string] }

// each sound's body and colours: a light base, and four patches (deep, bright, and two that lean to a neighbour hue)
export const SOUND_LOOK: Record<SoundName, Mesh> = {
  tap: { shape: 'circle', base: '#EEE8FF', blobs: ['#6D4DF2', '#C084FC', '#60A5FA', '#F0ABFC'] },
  tick: { shape: 'triangle', base: '#E6FBF4', blobs: ['#0D9488', '#5EEAD4', '#34D399', '#A7F3D0'] },
  type: { shape: 'squircle', base: '#FBF3DF', blobs: ['#B45309', '#F59E0B', '#FCD34D', '#D6A85C'] },
  pop: { shape: 'cloud', base: '#FFE7F1', blobs: ['#DB2777', '#F472B6', '#FB7185', '#F9A8D4'] },
  toggleOn: { shape: 'pill', base: '#F0F9E1', blobs: ['#4D7C0F', '#84CC16', '#22C55E', '#BEF264'] },
  toggleOff: { shape: 'pill', base: '#EEF1F5', blobs: ['#475569', '#94A3B8', '#64748B', '#CBD5E1'] },
  jelly: { shape: 'drop', base: '#FCE8FD', blobs: ['#A21CAF', '#E879F9', '#8B5CF6', '#F0ABFC'] },
  swoosh: { shape: 'arch', base: '#E6F3FF', blobs: ['#1D4ED8', '#38BDF8', '#0891B2', '#93C5FD'] },
  send: { shape: 'hexagon', base: '#FFF2DC', blobs: ['#EA580C', '#FB923C', '#F59E0B', '#FDBA74'] },
  thud: { shape: 'squircle', base: '#F6DEE1', blobs: ['#7F1D1D', '#BE123C', '#9F1239', '#FDA4AF'] },
  paper: { shape: 'arch', base: '#FFFBF2', blobs: ['#A8916A', '#E7D8B8', '#C9AE7E', '#F5EBD7'] },
  success: { shape: 'clover', base: '#E3F8E9', blobs: ['#15803D', '#4ADE80', '#10B981', '#BBF7D0'] },
  error: { shape: 'triangle', base: '#FFE7DF', blobs: ['#DC2626', '#F87171', '#EA580C', '#FDBA74'] },
  notify: { shape: 'hexagon', base: '#FFF6D6', blobs: ['#CA8A04', '#FACC15', '#F97316', '#FDE68A'] },
}

// where the four patches sit (in the Bot's 100-unit box) and how far they reach
const PATCHES = [[20, 32, 52], [74, 22, 48], [56, 86, 58], [92, 66, 44]] as const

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

export function SoundOrb({ sound, size = 160, playable = true, trigger, silentTrigger = false, onPlay, className = '' }: Props) {
  const id = useId().replace(/:/g, '')
  const look = SOUND_LOOK[sound]
  const body = SHAPES[look.shape]
  const root = useRef<SVGSVGElement>(null)
  const squash = useRef<SVGGElement>(null)
  const patches = useRef<(SVGCircleElement | null)[]>([])
  const sheen = useRef<SVGCircleElement>(null)
  const eyes = useRef<(SVGRectElement | null)[]>([])
  const api = useRef<{ play: (withSound?: boolean) => void } | null>(null)
  const played = useRef(onPlay); played.current = onPlay

  useEffect(() => {
    const svg = root.current
    if (!svg) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let env: Float32Array | null = null
    envelope(sound).then((e) => { env = e })
    const st = { amp: 0, s: 0, v: 0, start: -1, t: 0, raf: 0, last: performance.now() }
    const foot = body.cy + 40 // it squashes towards its base

    const paint = () => {
      // the body squashes and stretches on a spring (wider and lower as it's struck)
      squash.current?.setAttribute('transform', `translate(50 ${foot}) scale(${1 + st.s * 0.08} ${1 - st.s * 0.1}) translate(-50 ${-foot})`)
      // the colour drifts with the sound
      patches.current.forEach((c, i) => {
        if (!c) return
        const [x, y] = PATCHES[i]
        c.setAttribute('cx', (x + Math.sin(st.t * 3 + i * 1.7) * st.amp * 9).toFixed(2))
        c.setAttribute('cy', (y + Math.cos(st.t * 2.6 + i * 2.1) * st.amp * 9).toFixed(2))
      })
      // the eyes narrow a little on the loudest moments
      eyes.current.forEach((e) => {
        if (!e) return
        const h = 14 * (1 - st.amp * 0.45)
        e.setAttribute('height', h.toFixed(2)); e.setAttribute('y', (body.cy - h / 2).toFixed(2))
      })
    }
    const frame = (now: number) => {
      st.raf = 0
      const dt = Math.min(48, now - st.last) / 1000
      st.last = now
      let target = 0
      if (st.start >= 0 && env) {
        // the first frame can be stamped a moment before the press: never look before the start
        const i = Math.max(0, Math.floor((now - st.start) / 10))
        if (i < env.length) target = env[i]
        else st.start = -1
      }
      st.amp += (target - st.amp) * Math.min(1, dt * (target > st.amp ? 30 : 7))
      st.t += dt
      // the squash: pushed by the sound, a spring brings it back with a wobble
      st.v += ((st.amp - st.s) * 260 - st.v * 13) * dt
      st.s += st.v * dt
      paint()
      if (st.start >= 0 || st.amp > 0.003 || Math.abs(st.s) > 0.002 || Math.abs(st.v) > 0.01) st.raf = requestAnimationFrame(frame)
    }
    api.current = {
      play: (withSound = true) => {
        if (withSound) sounds.play(sound, { force: true })
        played.current?.()
        if (still) return
        st.start = performance.now()
        st.v += 2.2 // the press itself gives it a little knock
        if (!st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) }
      },
    }
    // a soft light that follows the cursor
    const move = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect()
      sheen.current?.setAttribute('cx', (((e.clientX - r.left) / r.width) * 108 - 4).toFixed(1))
      sheen.current?.setAttribute('cy', (((e.clientY - r.top) / r.height) * 108 - 4).toFixed(1))
      sheen.current?.setAttribute('opacity', '1')
    }
    const leave = () => sheen.current?.setAttribute('opacity', '0')
    svg.addEventListener('pointermove', move)
    svg.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(st.raf); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerleave', leave); api.current = null }
  }, [sound, body.cy])

  // played from outside (a play button)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (trigger != null) api.current?.play(!silentTrigger)
  }, [trigger, silentTrigger])

  const label = sound.replace(/([A-Z])/g, ' $1').toLowerCase()
  const art = (
    <svg ref={root} viewBox="-4 -4 108 108" width={size} height={size} role={playable ? undefined : 'img'} aria-label={playable ? undefined : `The ${label} sound`} className="block overflow-visible">
      <defs>
        <clipPath id={`${id}-body`}><path d={body.d} /></clipPath>
        {look.blobs.map((c, i) => (
          <radialGradient key={i} id={`${id}-p${i}`}>
            {/* no hard centre: the patch is even in the middle and melts out slowly */}
            <stop offset="0%" stopColor={c} stopOpacity="0.85" />
            <stop offset="35%" stopColor={c} stopOpacity="0.7" />
            <stop offset="70%" stopColor={c} stopOpacity="0.25" />
            <stop offset="100%" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id={`${id}-sheen`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g ref={squash}>
        <g clipPath={`url(#${id}-body)`}>
          <rect x="-5" y="-5" width="110" height="110" fill={look.base} />
          {PATCHES.map(([x, y, r], i) => (
            <circle key={i} ref={(el) => { patches.current[i] = el }} cx={x} cy={y} r={r} fill={`url(#${id}-p${i})`} />
          ))}
          <circle ref={sheen} cx="50" cy="50" r="42" fill={`url(#${id}-sheen)`} opacity="0" style={{ mixBlendMode: 'overlay', transition: 'opacity .3s' }} />
        </g>
        {/* the eyes, like the Bot's */}
        {[-1, 1].map((s, i) => (
          <rect key={s} ref={(el) => { eyes.current[i] = el }} x={body.cx + s * 13 - 7} y={body.cy - 7} width="14" height="14" rx="7" fill="#FFFFFF" />
        ))}
      </g>
    </svg>
  )
  return playable ? (
    <button type="button" onClick={() => api.current?.play()} aria-label={`Play the ${label} sound`} className={`block rounded-[40%] outline-none focus-visible:ring-2 focus-visible:ring-[#BE9344] ${className}`} style={{ width: size, height: size }}>
      {art}
    </button>
  ) : (
    <span className={`block ${className}`} style={{ width: size, height: size }}>{art}</span>
  )
}
