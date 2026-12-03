'use client'

import { useEffect, useId, useRef } from 'react'

/**
 * Bot · StackD Kit 01
 * A bot whose eyes follow the cursor around the page, and blink now and then.
 * With `mood` its eyelids show how it feels: droopy when sad, smiling eyes when glad.
 * With `mouth` it opens its mouth (0 closed, 1 wide open); it sits on the sphere like the eyes.
 * Click or tap it and it squashes down, bounces back and smiles for a moment (`poke`, on by default).
 * Nine bodies, four kinds of eyes, any colour.
 *
 * The eyes are points on a sphere: when the bot turns, an eye heading for the
 * edge moves less and gets narrower, so a flat shape reads as round.
 * Drawn straight to the SVG every frame; a pointer move is not a React render.
 * React + Tailwind, no other dependencies.
 */

/* The bodies, in a 100-unit box. cx/cy is where the face rests, rx/ry how far the eyes can travel. */
export const SHAPES = {
  circle: { d: 'M50 0a50 50 0 1 1 0 100a50 50 0 1 1 0-100Z', cx: 50, cy: 50, rx: 50, ry: 50 },
  squircle: { d: 'M36 4h28c18 0 32 14 32 32v28c0 18-14 32-32 32H36C18 96 4 82 4 64V36C4 18 18 4 36 4Z', cx: 50, cy: 50, rx: 46, ry: 46 },
  pill: { d: 'M36 18h28a32 32 0 0 1 0 64H36a32 32 0 0 1 0-64Z', cx: 50, cy: 50, rx: 46, ry: 32 },
  arch: { d: 'M50 6c22 0 40 18 40 40v40c0 5.5-4.5 10-10 10H20c-5.5 0-10-4.5-10-10V46C10 24 28 6 50 6Z', cx: 50, cy: 52, rx: 40, ry: 44 },
  drop: { d: 'M44 8c3-4 9-4 12 0C66 20 86 42 86 62a36 36 0 0 1-72 0C14 42 34 20 44 8Z', cx: 50, cy: 62, rx: 34, ry: 30 },
  triangle: { d: 'M62 25.1L86 70.9Q98 94 72 94H28Q2 94 14 70.9L38 25.1Q50 2 62 25.1Z', cx: 50, cy: 66, rx: 30, ry: 22 },
  /* Cloud and clover are overlapping circles, all drawn the same way round, so they fill as one shape. */
  cloud: { d: 'M6 58a24 24 0 1 0 48 0a24 24 0 1 0-48 0ZM24 40a28 28 0 1 0 56 0a28 28 0 1 0-56 0ZM52 56a22 22 0 1 0 44 0a22 22 0 1 0-44 0ZM24 70a22 22 0 1 0 44 0a22 22 0 1 0-44 0ZM52 72a18 18 0 1 0 36 0a18 18 0 1 0-36 0Z', cx: 50, cy: 58, rx: 40, ry: 30 },
  clover: { d: 'M8 32a24 24 0 1 0 48 0a24 24 0 1 0-48 0ZM44 32a24 24 0 1 0 48 0a24 24 0 1 0-48 0ZM8 68a24 24 0 1 0 48 0a24 24 0 1 0-48 0ZM44 68a24 24 0 1 0 48 0a24 24 0 1 0-48 0ZM16 50a34 34 0 1 0 68 0a34 34 0 1 0-68 0Z', cx: 50, cy: 50, rx: 40, ry: 40 },
  hexagon: { d: 'M85.9 70.4L70.4 85.9Q61.9 94.4 50.3 91.3L29.1 85.6Q17.5 82.5 14.4 70.9L8.7 49.7Q5.6 38.1 14.1 29.6L29.6 14.1Q38.1 5.6 49.7 8.7L70.9 14.4Q82.5 17.5 85.6 29.1L91.3 50.3Q94.4 61.9 85.9 70.4Z', cx: 50, cy: 50, rx: 40, ry: 40 },
} as const

/* The eyes: width, height and corner, in the same units. */
export const EYES = {
  round: { w: 17, h: 17, r: 8.5 },
  tall: { w: 11, h: 21, r: 5.5 },
  square: { w: 16, h: 16, r: 3.5 },
  wide: { w: 22, h: 9, r: 4.5 },
} as const

export type BotShape = keyof typeof SHAPES
export type BotEyes = keyof typeof EYES

type Props = {
  /** Size in px. */
  size?: number
  shape?: BotShape
  eyes?: BotEyes
  /** Body colour, any CSS colour. */
  color?: string
  /** Eye colour, any CSS colour. */
  eyeColor?: string
  /** How far it turns towards the cursor, 0 to 1. */
  follow?: number
  /** Fixed direction to look at instead of the cursor, -1 to 1 on each axis. */
  look?: { x: number; y: number }
  /** Happy eyes. */
  happy?: boolean
  /** How it feels, -1 (sad: the lids droop) to 1 (glad: the eyes smile). 0 = neutral. */
  mood?: number
  /** How open its mouth is, 0 (closed, hidden) to 1 (wide open). */
  mouth?: number
  /** Turn it around its vertical axis, in degrees: 180 shows its back, 360 its face again. Overrides where it looks sideways. */
  turn?: number
  /** Only watch the cursor inside the nearest ancestor matching this selector (a card, say). Unset: the whole page. */
  within?: string
  /** Make the eyes bigger (or smaller): 1 is the normal size, 1.3 is a third bigger. */
  eyeScale?: number
  /** Click or tap it: it squashes, bounces back and smiles for a moment. Default true. */
  poke?: boolean
  /** Called when it's clicked or tapped. */
  onPoke?: () => void
  className?: string
}

const SPACING = 13 // from the centre to each eye, in units
const POKE_SQUASH = 650 // ms the squash wobbles for
const POKE_SMILE = 850 // ms it smiles for
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function Bot({
  size = 112,
  shape = 'circle',
  eyes: eyeStyle = 'round',
  color = '#111111',
  eyeColor = '#FFFFFF',
  follow = 0.8,
  look,
  happy = false,
  mood = 0,
  mouth = 0,
  turn,
  within,
  poke = true,
  onPoke,
  eyeScale = 1,
  className = '',
}: Props) {
  const ball = useRef<SVGSVGElement>(null)
  const eyes = useRef<(SVGRectElement | null)[]>([])
  const groups = useRef<(SVGGElement | null)[]>([])
  const tops = useRef<(SVGRectElement | null)[]>([])
  const bottoms = useRef<(SVGEllipseElement | null)[]>([])
  const mouthEl = useRef<SVGRectElement>(null)
  const squash = useRef<SVGGElement>(null)
  // When it was last poked (performance.now()), and the loop's way in
  const pokedAt = useRef(-1e9)
  const clip = `bot-${useId().replace(/:/g, '')}`
  // Where the face should point; the loop springs towards it
  const aim = useRef({ x: 0, y: 0, m: 0, o: 0 })
  const kick = useRef<() => void>(() => {})
  const props = useRef({ follow, look, happy, mood, shape, eyeStyle, turn, eyeScale })
  props.current = { follow, look, happy, mood, shape, eyeStyle, turn, eyeScale }

  // A fixed look, a new shape or new eyes: redraw
  useEffect(() => {
    if (look) aim.current = { ...aim.current, x: look.x, y: look.y }
    aim.current.m = clamp(mood, -1, 1)
    aim.current.o = clamp(mouth, 0, 1)
    kick.current()
  }, [look?.x, look?.y, happy, mood, mouth, shape, eyeStyle, turn])

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = { x: 0, y: 0, vx: 0, vy: 0, m: 0, vm: 0, o: 0, vo: 0 }
    let raf = 0
    let prev = 0
    let blinkAt = -1e9
    let blinkTimer = 0

    const draw = (now: number) => {
      const body = SHAPES[props.current.shape]
      // Poked: it squashes onto its base and wobbles back (a damped spring), the base stays put
      const sq = squash.current
      if (sq) {
        const k = (now - pokedAt.current) / POKE_SQUASH
        // Presses down over the first ~100 ms, springs up past round, settles
        const s = still || k >= 1 ? 0 : 0.2 * Math.exp(-3.5 * k) * Math.sin(k * Math.PI * 3.2)
        sq.setAttribute('transform', s ? `translate(50 98) scale(${(1 + s).toFixed(4)} ${(1 - s).toFixed(4)}) translate(-50 -98)` : '')
      }
      const es = props.current.eyeScale
      const e0 = EYES[props.current.eyeStyle]
      const eye = { w: e0.w * es, h: e0.h * es, r: e0.r * es }
      const since = now - blinkAt
      const lid = since < 160 ? 1 - 0.9 * Math.sin((since / 160) * Math.PI) : 1
      const spin = props.current.turn
      const yaw = spin === undefined ? Math.asin(clamp(t.x, -0.92, 0.92)) : (spin * Math.PI) / 180
      const pitch = -Math.asin(clamp(t.y, -0.92, 0.92))
      const tilt = 60 * t.x * t.y // a diagonal look leans the pair
      const g = (SPACING * (1 + (es - 1) * 0.6)) / body.rx
      ;[-g, g].forEach((x0, i) => {
        const el = eyes.current[i]
        const grp = groups.current[i]
        if (!el || !grp) return
        // The eye as a point on the unit sphere, turned with the bot
        const z0 = Math.sqrt(1 - x0 * x0)
        const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw)
        const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
        const y2 = -z1 * Math.sin(pitch)
        const z2 = z1 * Math.cos(pitch)
        // Nearer the edge: smaller, and narrower across the turn
        const near = clamp(z2, 0, 1)
        const k = 0.45 + 0.55 * near
        let w = eye.w * k * (0.7 + 0.3 * near)
        let h = Math.max(0.8, eye.h * k * lid)
        if (props.current.happy || now - pokedAt.current < POKE_SMILE) {
          w = Math.max(w, 17 * es * k) * 1.1
          h = 5
        }
        el.setAttribute('x', (-w / 2).toFixed(2))
        el.setAttribute('y', (-h / 2).toFixed(2))
        el.setAttribute('width', w.toFixed(2))
        el.setAttribute('height', h.toFixed(2))
        el.setAttribute('rx', Math.min(eye.r, w / 2, h / 2).toFixed(2))
        grp.setAttribute(
          'transform',
          `translate(${(body.cx + x1 * body.rx).toFixed(2)} ${(body.cy + y2 * body.ry).toFixed(2)}) rotate(${tilt.toFixed(2)})`,
        )
        grp.style.opacity = z2 < 0.05 ? '0' : '1'
        // The lids, in the body's colour. Sad: a top lid that droops to the outside. Glad: a round
        // lower lid that pushes up, so the eye smiles. Hidden at 0 and on happy eyes.
        const top = tops.current[i]
        const bottom = bottoms.current[i]
        const m = props.current.happy || now - pokedAt.current < POKE_SMILE ? 0 : t.m
        const H = eye.h * k // the open height, so a blink doesn't move the lids
        if (top) {
          const cut = Math.max(0, -m) * 0.42 * H
          const a = Math.max(0, -m) * 30 * (i === 0 ? -1 : 1)
          top.setAttribute('x', (-w * 1.4).toFixed(2))
          top.setAttribute('y', (-H / 2 - H * 1.5 + cut).toFixed(2))
          top.setAttribute('width', (w * 2.8).toFixed(2))
          top.setAttribute('height', (H * 1.5).toFixed(2))
          top.setAttribute('transform', `rotate(${a.toFixed(2)} 0 ${(-H / 2 + cut).toFixed(2)})`)
          top.style.display = cut > 0.05 ? '' : 'none'
        }
        if (bottom) {
          const push = Math.max(0, m) * 0.62 * H
          const ry = H * 0.5
          bottom.setAttribute('rx', (w * 1.1).toFixed(2))
          bottom.setAttribute('ry', ry.toFixed(2))
          bottom.setAttribute('cy', (H / 2 + ry - push).toFixed(2))
          bottom.style.display = push > 0.05 ? '' : 'none'
        }
      })

      // The mouth: a point on the sphere below the eyes, turned with the head like they are
      const mo = mouthEl.current
      if (mo) {
        const open = clamp(t.o, 0, 1)
        if (open < 0.02) mo.style.display = 'none'
        else {
          const y0 = 0.56
          const z0 = Math.sqrt(1 - y0 * y0)
          const x1 = z0 * Math.sin(yaw)
          const z1 = z0 * Math.cos(yaw)
          const y2 = y0 * Math.cos(pitch) - z1 * Math.sin(pitch)
          const z2 = y0 * Math.sin(pitch) + z1 * Math.cos(pitch)
          const near = clamp(z2, 0, 1)
          const k = 0.45 + 0.55 * near
          const w = (12 + 8 * open) * k * (0.7 + 0.3 * near)
          const h = (2.5 + 9 * open) * k
          const cx = body.cx + x1 * body.rx
          const cy = body.cy + y2 * body.ry
          mo.setAttribute('x', (cx - w / 2).toFixed(2))
          mo.setAttribute('y', (cy - h / 2).toFixed(2))
          mo.setAttribute('width', w.toFixed(2))
          mo.setAttribute('height', h.toFixed(2))
          mo.setAttribute('rx', Math.min(w / 2, h / 2).toFixed(2))
          mo.style.display = z2 < 0.05 ? 'none' : ''
        }
      }
    }

    const tick = (now: number) => {
      const dt = prev ? Math.min(2.5, (now - prev) / 16.67) : 1
      prev = now
      const { x: tx, y: ty, m: tm, o: to } = aim.current
      if (still) {
        t.x = tx
        t.y = ty
        t.m = tm
        t.o = to
      } else {
        // One spring for both axes; the damping is raised to dt so a dropped frame behaves the same
        const damp = Math.pow(0.74, dt)
        t.vx = (t.vx + (tx - t.x) * 0.07 * dt) * damp
        t.vy = (t.vy + (ty - t.y) * 0.07 * dt) * damp
        t.x += t.vx * dt
        t.y += t.vy * dt
        t.vm = (t.vm + (tm - t.m) * 0.09 * dt) * Math.pow(0.7, dt)
        t.m += t.vm * dt
        // The mouth is quicker, so a chew reads as a chew
        t.vo = (t.vo + (to - t.o) * 0.2 * dt) * Math.pow(0.6, dt)
        t.o += t.vo * dt
      }
      draw(now)
      const settled =
        Math.abs(tx - t.x) + Math.abs(ty - t.y) + Math.abs(t.vx) + Math.abs(t.vy) + Math.abs(tm - t.m) + Math.abs(t.vm) + Math.abs(to - t.o) + Math.abs(t.vo) < 0.002
      if (settled && now - blinkAt > 160 && now - pokedAt.current > POKE_SMILE) {
        raf = 0
        prev = 0
        return
      }
      raf = requestAnimationFrame(tick)
    }
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Blink every few seconds
    const blink = () => {
      blinkTimer = window.setTimeout(() => {
        blinkAt = performance.now()
        kick.current()
        blink()
      }, 2500 + Math.random() * 3000)
    }
    if (!still) blink()

    // In a card, it only watches the cursor while the cursor is inside that card
    const frame = within ? ball.current?.closest<HTMLElement>(within) : null

    // Follow the cursor, unless it has been told where to look
    const move = (e: PointerEvent) => {
      if (props.current.look) return
      const r = ball.current?.getBoundingClientRect()
      if (!r) return
      let reach = 220
      if (frame) {
        const f = frame.getBoundingClientRect()
        if (e.clientX < f.left || e.clientX > f.right || e.clientY < f.top || e.clientY > f.bottom) return rest()
        // Measured against the card, so the eyes reach the edge as the cursor does
        reach = Math.max(60, Math.min(f.width, f.height) * 0.3)
      }
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const far = Math.min(0.85, Math.tanh(d / reach) * clamp(props.current.follow, 0, 1))
      aim.current = { ...aim.current, x: (dx / d) * far, y: (dy / d) * far }
      kick.current()
    }
    const rest = () => {
      if (props.current.look) return
      aim.current = { ...aim.current, x: 0, y: 0 }
      kick.current()
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', rest)
    kick.current()
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(blinkTimer)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', rest)
    }
  }, [within])

  const body = SHAPES[shape]
  return (
    <svg
      ref={ball}
      aria-hidden
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={poke ? { cursor: 'pointer', touchAction: 'manipulation' } : undefined}
      onPointerDown={
        poke
          ? () => {
              pokedAt.current = performance.now()
              kick.current()
              onPoke?.()
            }
          : undefined
      }
    >
      <defs>
        <clipPath id={clip}>
          <path d={body.d} />
        </clipPath>
      </defs>
      {/* Everything squashes together when it's poked */}
      <g ref={squash}>
      <path d={body.d} fill={color} />
      <g clipPath={`url(#${clip})`} fill={eyeColor}>
        {[0, 1].map((i) => (
          <g
            key={i}
            ref={(el) => {
              groups.current[i] = el
            }}
          >
            <rect
              ref={(el) => {
                eyes.current[i] = el
              }}
            />
            <rect
              fill={color}
              style={{ display: 'none' }}
              ref={(el) => {
                tops.current[i] = el
              }}
            />
            <ellipse
              cx={0}
              fill={color}
              style={{ display: 'none' }}
              ref={(el) => {
                bottoms.current[i] = el
              }}
            />
          </g>
        ))}
        <rect ref={mouthEl} style={{ display: 'none' }} />
      </g>
      </g>
    </svg>
  )
}
