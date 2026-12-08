'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Fold · StackD Kit · editorial
 * A T-shirt that folds itself like a shop assistant does it: the left side with its sleeve goes behind, then the
 * right, then the bottom half up behind, and the folded shirt lies down on a pile. The next one comes in, in the
 * next colour. Tap the pile and the top shirt comes back and unfolds. `autoplay` folds a few and unfolds them
 * again, on a loop (for a shop window, or a video).
 *
 *   <Fold onFold={(n) => setInBag(n)} />
 *
 * React + Tailwind, no other libraries (CSS 3D). Respects reduced motion.
 */

export type FoldColor = { name: string; hex: string }

const DEFAULT_COLORS: FoldColor[] = [
  { name: 'Ecru', hex: '#F1EFEA' },
  { name: 'Black', hex: '#1E1E20' },
  { name: 'Sage', hex: '#A9B59A' },
  { name: 'Navy', hex: '#26344C' },
  { name: 'Rust', hex: '#B4553A' },
  { name: 'Sky', hex: '#BFD3E6' },
]

type Props = {
  /** The shirts, in the order they come in. */
  colors?: FoldColor[]
  /** Called with how many are on the pile, after each fold or unfold. */
  onFold?: (count: number) => void
  /** Fold and unfold on its own, on a loop. */
  autoplay?: boolean
  /** Most shirts on the pile (and, with autoplay, how many it folds before unfolding them). */
  max?: number
  /** The card's size. Everything scales to fit; 360 × 640 makes a 9:16 video frame. Leave both out to fill the parent. */
  width?: number
  height?: number
  theme?: 'light' | 'dark'
  /** Words, for another language. */
  labels?: { fold?: string; unfold?: string; folded?: string }
  className?: string
}

// The design box everything is drawn in, then scaled to the card
const BW = 400
const BH = 520
// The shirt, from its measurements (cm) at K px per cm, like Fit preview's
const K = 2.6
const M = { chest: 53, length: 70, sleeve: 21 }
const TOP = 6
const HALF = (M.chest * K) / 2
const SH_X = HALF + 9
const SH_Y = TOP + 14
const SL = M.sleeve * K
const AX = SH_X + SL * 0.78
const AY = SH_Y + SL * 0.62
const BX = AX - 19
const BY = AY + 26
const PIT = SH_Y + 58
const HEM = TOP + M.length * K
const NECK = 32
const SW = Math.ceil(AX * 2 + 6) // the shirt's box
const SHH = Math.ceil(HEM + 6)
const C = Math.round(HALF * 0.62) // half the folded width: the side folds are at ±C
const MID = Math.round(HEM * 0.53) // the bottom half folds up here
const PEEK = 9 // how much of each folded shirt shows under the one on top of it
const TALL_BW = 320 // the design box's width in a tall frame (9:16): the shirt fills more of it
const EASE = 'cubic-bezier(.65,0,.25,1)' // a hand's move: quick start, soft landing
const STEP_MS = 420
const LAND_MS = 640

const OUTLINE = [
  `M${-NECK} ${TOP}`,
  `Q0 ${TOP + 44} ${NECK} ${TOP}`,
  `L${SH_X} ${SH_Y}L${AX} ${AY}L${BX} ${BY}L${HALF} ${PIT}`,
  `Q${HALF + 3} ${(PIT + HEM) / 2} ${HALF} ${HEM}`,
  `Q0 ${HEM + 3} ${-HALF} ${HEM}`,
  `Q${-HALF - 3} ${(PIT + HEM) / 2} ${-HALF} ${PIT}`,
  `L${-BX} ${BY}L${-AX} ${AY}L${-SH_X} ${SH_Y}Z`,
].join('')

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** A colour a little darker (the inside of the cloth) */
function shade(hex: string, k = 0.86) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.round(v * k).toString(16).padStart(2, '0')
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`
}
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110
}

/** The shirt, drawn whole (each face shows a piece of it) */
function Shirt({ cloth, back }: { cloth: string; back?: boolean }) {
  const line = isDark(cloth) ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.32)'
  const stitch = isDark(cloth) ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'
  return (
    <svg width={SW} height={SHH} viewBox={`${-SW / 2} 0 ${SW} ${SHH}`} aria-hidden style={{ display: 'block' }}>
      <path d={OUTLINE} fill={back ? shade(cloth) : cloth} stroke={line} strokeWidth="1" />
      {back ? null : (
        <>
          {/* collar rib, hem and sleeve stitches, the neck label */}
          <path d={`M${-NECK + 3} ${TOP + 1}Q0 ${TOP + 38} ${NECK - 3} ${TOP + 1}`} fill="none" stroke={stitch} strokeWidth="1" />
          <path d={`M${-HALF + 2} ${HEM - 7}Q0 ${HEM - 4} ${HALF - 2} ${HEM - 7}`} fill="none" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
          <path d={`M${AX - 7} ${AY + 4}L${BX - 5} ${BY - 2}M${-AX + 7} ${AY + 4}L${-BX + 5} ${BY - 2}`} fill="none" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
          <rect x={-6} y={TOP + 4} width={12} height={7} fill={isDark(cloth) ? '#F2F0EC' : '#111111'} opacity=".75" />
        </>
      )}
    </svg>
  )
}

/** A folded shirt, as it lies on the pile: the top of the front, the back of the collar showing in the neck */
const shoulderY = (x: number) => TOP + ((Math.abs(x) - NECK) / (SH_X - NECK)) * (SH_Y - TOP)
function Folded({ cloth }: { cloth: string }) {
  const line = isDark(cloth) ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.32)'
  const stitch = isDark(cloth) ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'
  const yc = shoulderY(C)
  return (
    <svg width={2 * C} height={MID + 1} viewBox={`${-C} 0 ${2 * C} ${MID + 1}`} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      <path d={`M${-NECK} ${TOP}Q0 ${TOP + 12} ${NECK} ${TOP}Q0 ${TOP + 44} ${-NECK} ${TOP}Z`} fill={shade(cloth)} />
      <path d={`M${-C} ${yc}L${-NECK} ${TOP}Q0 ${TOP + 44} ${NECK} ${TOP}L${C} ${yc}L${C} ${MID}L${-C} ${MID}Z`} fill={cloth} stroke={line} strokeWidth="1" />
      <path d={`M${-NECK + 3} ${TOP + 1}Q0 ${TOP + 38} ${NECK - 3} ${TOP + 1}`} fill="none" stroke={stitch} strokeWidth="1" />
      <rect x={-6} y={TOP + 4} width={12} height={7} fill={isDark(cloth) ? '#F2F0EC' : '#111111'} opacity=".75" />
    </svg>
  )
}

/** One piece of the shirt, front and back, that can fold about a hinge */
function Panel({ x, y, w, h, ox, oy, origin, fold, folded, cloth, axis, ms }: {
  x: number; y: number; w: number; h: number // where it sits in its parent
  ox: number; oy: number // where it is in the shirt (to show the right piece)
  origin: string; fold: string; folded: boolean; cloth: string; axis: 'x' | 'y'; ms: number
}) {
  const face = (back: boolean) => (
    <div
      className="absolute overflow-hidden"
      style={{ inset: -0.6, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: back ? (axis === 'y' ? 'rotateY(180deg)' : 'rotateX(180deg)') : undefined }}
    >
      <div className="absolute inset-0" style={{ transform: back ? (axis === 'y' ? 'scaleX(-1)' : 'scaleY(-1)') : undefined }}>
        <div className="absolute" style={{ left: -ox + 0.6, top: -oy + 0.6 }}><Shirt cloth={cloth} back={back} /></div>
      </div>
    </div>
  )
  return (
    <div
      className="absolute"
      style={{
        left: x, top: y, width: w, height: h,
        transformStyle: 'preserve-3d', transformOrigin: origin,
        transform: folded ? fold : fold.replace(/-?180deg/, '0deg').replace(/translateZ\([\d.]+px\)/, 'translateZ(0px)'),
        transition: ms ? `transform ${ms}ms ${EASE}` : 'none',
      }}
    >
      {face(false)}
      {face(true)}
    </div>
  )
}

// 0 flat · 1 left in · 2 right in · 3 bottom up · 4 lying on the pile
type Step = 0 | 1 | 2 | 3 | 4

export function Fold({ colors = DEFAULT_COLORS, onFold, autoplay = false, max = 6, width: w0, height: h0, theme = 'light', labels, className = '' }: Props) {
  // No size given: fill the parent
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
  const dark = theme === 'dark'
  const ink = dark ? '#F2F0EC' : '#111111'
  const paper = dark ? '#0B0A09' : '#FFFFFF'
  const line = `color-mix(in srgb, ${ink} 16%, transparent)`
  const L = { fold: 'Fold', unfold: 'Unfold', folded: 'Folded', ...labels }
  const bw = height / width > 1.3 ? TALL_BW : BW
  const scale = Math.min(width / bw, height / BH)
  const bh = height / scale // the box takes the card's whole height; the spare room goes around the shirt and the pile
  const STAGE_TOP = 64 + (bh - BH) * 0.4
  const PILE_BASE = bh - 68

  const [pile, setPile] = useState<number[]>([]) // colour indexes, bottom first
  const [current, setCurrent] = useState(0) // the colour on the stage
  const [next, setNext] = useState(1) // the colour that comes in after a fold
  const [step, setStep] = useState<Step>(0)
  const [ms, setMs] = useState(STEP_MS) // 0 = jump there with no animation
  const [enter, setEnter] = useState(false) // the next shirt arriving
  const [landing, setLanding] = useState(false) // lowered onto the pile (a keyframed move)
  const [settle, setSettle] = useState(0) // the pile gives a little when one lands
  const busy = useRef(false)
  const timers = useRef<number[]>([])
  const live = useRef({ pile, current, next })
  live.current = { pile, current, next }
  const still = reduced()

  const later = (fn: () => void, t: number) => { timers.current.push(window.setTimeout(fn, still ? 0 : t)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const fold = () => {
    const { pile, current, next } = live.current
    if (busy.current || pile.length >= max) return false
    busy.current = true
    setMs(still ? 0 : STEP_MS)
    setStep(1)
    later(() => setStep(2), STEP_MS * 0.8)
    later(() => setStep(3), STEP_MS * 1.6)
    later(() => { setLanding(!still); setStep(4) }, STEP_MS * 2.9)
    later(() => {
      const p = [...pile, current]
      setPile(p); setLanding(false); setSettle((k) => k + 1)
      onFold?.(p.length)
      // the next shirt comes in flat, from just above
      setMs(0); setStep(0); setEnter(true); setCurrent(next); setNext((next + 1) % colors.length)
    }, STEP_MS * 2.9 + LAND_MS)
    later(() => { setEnter(false); busy.current = false }, STEP_MS * 2.9 + LAND_MS + 80)
    return true
  }

  const unfold = () => {
    const { pile, current } = live.current
    if (busy.current || !pile.length) return false
    busy.current = true
    const top = pile[pile.length - 1]
    // the shirt on the stage goes back in the queue; the top of the pile is lifted folded, then opens up
    setNext(current)
    setMs(0); setStep(4); setCurrent(top); setPile(pile.slice(0, -1))
    later(() => { setMs(still ? 0 : 480); setStep(3) }, 40)
    later(() => { setMs(still ? 0 : STEP_MS); setStep(2) }, 40 + 560)
    later(() => setStep(1), 40 + 560 + STEP_MS * 0.9)
    later(() => setStep(0), 40 + 560 + STEP_MS * 1.8)
    later(() => { busy.current = false; onFold?.(pile.length - 1) }, 40 + 560 + STEP_MS * 2.8)
    return true
  }

  // autoplay: fold up to max, then unfold them all, again and again
  useEffect(() => {
    if (!autoplay) return
    let dir = 1
    const id = window.setInterval(() => {
      if (busy.current) return
      const n = live.current.pile.length
      if (dir > 0 && n >= Math.min(max, 4)) dir = -1
      else if (dir < 0 && n === 0) dir = 1
      if (dir > 0) fold()
      else unfold()
    }, 2300)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, max])

  const cloth = colors[current % colors.length].hex
  // On the pile: the folded part (the top of the front) goes onto the stack, a little higher than the last one
  const pileTop = (i: number) => PILE_BASE - MID - i * PEEK
  const dy = pileTop(pile.length) - STAGE_TOP
  const stageT = step === 4 ? `translateY(${dy}px)` : enter ? 'translateY(-14px)' : 'none'

  const count = String(pile.length).padStart(2, '0')
  const n = pile.length

  return (
    <div
      ref={root}
      className={`relative select-none overflow-hidden ${className}`}
      style={{ width: fill ? '100%' : width, height: fill ? '100%' : height, background: paper, color: ink, fontFamily: '"IBM Plex Sans", system-ui, sans-serif' }}
    >
      <style>{`
        @keyframes fd-place{
          0%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}
          70%{transform:translateY(calc(var(--dy) - 10px)) rotate(-1.6deg);animation-timing-function:cubic-bezier(.3,0,.4,1)}
          88%{transform:translateY(calc(var(--dy) + 1.5px)) rotate(.3deg) scaleY(.985);animation-timing-function:ease-out}
          100%{transform:translateY(var(--dy))}
        }
        @keyframes fd-give{0%{transform:none}35%{transform:translateY(1.5px) scaleY(.99)}100%{transform:none}}
        @media (prefers-reduced-motion:reduce){.fd-a{transition:none!important;animation:none!important}}
      `}</style>
      <div className="absolute left-1/2 top-1/2" style={{ width: bw, height: bh, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {/* Top: what it is, and the colour on the stage */}
        <div className="absolute inset-x-7 top-6 flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
          <span>
            {L.fold} <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">Nº {String(n + 1).padStart(2, '0')}</span>
          </span>
          <span key={current} className="flex items-center gap-2">
            <span className="inline-block h-[7px] w-[7px]" style={{ background: cloth, boxShadow: `inset 0 0 0 1px ${line}` }} />
            {colors[current % colors.length].name}
          </span>
        </div>

        {/* The shirt: three pieces across the top half, three across the bottom half, folding about their hinges */}
        <button
          type="button"
          onClick={fold}
          disabled={n >= max}
          aria-label={`${L.fold}: ${colors[current % colors.length].name}`}
          className="absolute outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:[outline-color:var(--oc)]"
          style={{ left: (bw - SW) / 2, top: STAGE_TOP, width: SW, height: SHH, perspective: 900, zIndex: 2, ['--oc' as string]: ink, cursor: n >= max ? 'default' : 'pointer' }}
        >
          <div
            className="fd-a absolute inset-0"
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: `${SW / 2}px ${MID / 2}px`,
              transform: stageT,
              opacity: enter ? 0 : 1,
              transition: ms && !landing ? `transform ${ms}ms ${EASE}, opacity 300ms` : 'none',
              animation: landing ? `fd-place ${LAND_MS}ms both` : undefined,
              ['--dy' as string]: `${dy}px`,
            }}
          >
            {/* top half */}
            <Panel x={SW / 2 - C} y={0} w={2 * C} h={MID} ox={SW / 2 - C} oy={0} origin="center" fold="none" folded={false} cloth={cloth} axis="y" ms={ms} />
            <Panel x={0} y={0} w={SW / 2 - C} h={MID} ox={0} oy={0} origin="right center" fold="rotateY(-180deg) translateZ(1px)" folded={step >= 1} cloth={cloth} axis="y" ms={ms} />
            <Panel x={SW / 2 + C} y={0} w={SW / 2 - C} h={MID} ox={SW / 2 + C} oy={0} origin="left center" fold="rotateY(180deg) translateZ(1px)" folded={step >= 2} cloth={cloth} axis="y" ms={ms} />
            {/* bottom half: folds up behind, carrying its own folded sides */}
            <div
              className="fd-a absolute"
              style={{
                left: 0, top: MID, width: SW, height: SHH - MID,
                transformStyle: 'preserve-3d', transformOrigin: 'center top',
                transform: step >= 3 ? 'rotateX(-180deg) translateZ(3px)' : 'rotateX(0deg) translateZ(0px)',
                transition: ms ? `transform ${ms}ms ${EASE}` : 'none',
              }}
            >
              <Panel x={SW / 2 - C} y={0} w={2 * C} h={SHH - MID} ox={SW / 2 - C} oy={MID} origin="center" fold="none" folded={false} cloth={cloth} axis="x" ms={ms} />
              <Panel x={0} y={0} w={SW / 2 - C} h={SHH - MID} ox={0} oy={MID} origin="right center" fold="rotateY(-180deg) translateZ(1px)" folded={step >= 1} cloth={cloth} axis="y" ms={ms} />
              <Panel x={SW / 2 + C} y={0} w={SW / 2 - C} h={SHH - MID} ox={SW / 2 + C} oy={MID} origin="left center" fold="rotateY(180deg) translateZ(1px)" folded={step >= 2} cloth={cloth} axis="y" ms={ms} />
            </div>
          </div>
        </button>

        {/* The pile: folded shirts stacked, each one peeking out under the next; it gives a little when one lands */}
        <button
          type="button"
          onClick={unfold}
          disabled={!n}
          aria-label={`${L.unfold}: ${n} ${L.folded.toLowerCase()}`}
          className="absolute outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:[outline-color:var(--oc)]"
          style={{ left: bw / 2 - C, top: pileTop(max - 1), width: 2 * C, height: PILE_BASE - pileTop(max - 1), ['--oc' as string]: ink, cursor: n ? 'pointer' : 'default' }}
        >
          <span key={settle} className="fd-a absolute inset-0 origin-bottom" style={{ animation: settle ? 'fd-give 420ms cubic-bezier(.25,1,.5,1)' : undefined }}>
            {pile.map((ci, i) => (
              <span key={i} className="absolute left-0" style={{ top: pileTop(i) - pileTop(max - 1) }}>
                <Folded cloth={colors[ci % colors.length].hex} />
              </span>
            ))}
          </span>
        </button>
        {/* the shelf */}
        <span className="absolute h-px" style={{ left: 28, right: 28, top: PILE_BASE, background: ink }} />

        {/* Bottom: the count, and the buttons */}
        <div className="absolute inset-x-7 flex items-center justify-between" style={{ top: PILE_BASE + 18 }}>
          <span className="font-mono text-[10px] tracking-[0.02em]">
            <span className="tabular-nums">{count}</span> <span className="opacity-60">/ {String(max).padStart(2, '0')} {L.folded}</span>
          </span>
          <span className="flex items-center gap-4 text-[11px] uppercase tracking-[0.08em]">
            <button type="button" onClick={unfold} disabled={!n} className="underline underline-offset-4 outline-none transition-opacity disabled:opacity-25">{L.unfold}</button>
            <button type="button" onClick={fold} disabled={n >= max} className="h-8 px-4 outline-none transition-opacity disabled:opacity-25" style={{ background: ink, color: paper }}>{L.fold}</button>
          </span>
        </div>
      </div>
    </div>
  )
}
