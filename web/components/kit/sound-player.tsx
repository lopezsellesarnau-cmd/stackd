'use client'

import { useEffect, useRef, useState } from 'react'
import { SoundOrb } from './sound-orb'
import { PLAYS_NOTES } from './sound-card'
import { sounds, type SoundName } from './sounds'

const FLOOR = 36 // dB shown below the loudest moment: like an audio editor, so quiet tails and second notes show

/**
 * Sound player · StackD Kit
 * One sound, laid out like the Voice memo: its Bot as the face, its name and where it fits, a timer and a play button,
 * and its waveform, real bars with dots where it's quiet, lighting up as it plays. Below, the line of code that plays it,
 * ready to copy, and whether it's free or Pro.
 *
 * React + Tailwind, needs SoundOrb and sounds.ts. Respects reduced motion.
 */

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif'
const BARS = 48

// each sound's bars, worked out once
const SHAPE = new Map<SoundName, { bars: number[]; dur: number }>()
const shapeOf = async (n: SoundName) => {
  if (SHAPE.has(n)) return SHAPE.get(n)!
  const buf = await sounds.render(n, { sampleRate: 22050 })
  // only the part you can hear: the silent tail would squeeze the bars to the left
  const all = buf.getChannelData(0)
  let peak = 0; for (let i = 0; i < all.length; i++) peak = Math.max(peak, Math.abs(all[i]))
  const quiet = peak * Math.pow(10, -FLOOR / 20)
  let end = all.length - 1; while (end > 0 && Math.abs(all[end]) < quiet) end--
  const d = all.subarray(0, Math.min(all.length, end + Math.round(buf.sampleRate * 0.01))), step = Math.max(1, Math.floor(d.length / BARS)), bars: number[] = []
  for (let i = 0; i < BARS; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step; j++) m = Math.max(m, Math.abs(d[j])); bars.push(m) }
  const top = Math.max(...bars) || 1
  // in decibels: 0 at the loudest, nothing below the floor
  const db = (v: number) => Math.max(0, 1 + (20 * Math.log10(Math.max(v, 1e-6) / top)) / FLOOR)
  const out = { bars: bars.map(db), dur: d.length / buf.sampleRate }
  SHAPE.set(n, out)
  return out
}

type Props = {
  sound: SoundName
  /** The name shown. */
  name: string
  /** Where it fits, under the name. */
  about?: string
  /** 'Free', '€3', 'Pro'…, in the corner. */
  badge?: string
  theme?: 'light' | 'dark'
  width?: number | string
  className?: string
}

export function SoundPlayer({ sound, name, about, badge, theme = 'dark', width = 460, className = '' }: Props) {
  const dark = theme === 'dark'
  const ink = dark ? '#F2F0EC' : '#141310', card = dark ? '#141310' : '#FFFFFF', soft = dark ? '#24231F' : '#F3F2F0'
  const [shape, setShape] = useState<{ bars: number[]; dur: number } | null>(SHAPE.get(sound) ?? null)
  const [go, setGo] = useState(0)
  const [copied, setCopied] = useState(false)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const clock = useRef<HTMLSpanElement>(null)
  const raf = useRef(0)

  useEffect(() => { let live = true; shapeOf(sound).then((s) => { if (live) setShape(s) }); return () => { live = false } }, [sound])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const fmt = (s: number) => `0:${s.toFixed(2).padStart(5, '0')}`
  const play = () => {
    sounds.play(sound, { force: true }) // right in the click: Safari only allows audio that starts here
    setGo((n) => n + 1) // and the Bot squashes with it
    if (!shape || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    cancelAnimationFrame(raf.current)
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1000 / shape.dur)
      // the bars light up as the sound goes past them
      bars.current.forEach((b, i) => { if (b) b.style.opacity = i / BARS <= p ? '1' : '0.28' })
      if (clock.current) clock.current.textContent = fmt(p * shape.dur)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setTimeout(() => { bars.current.forEach((b) => { if (b) b.style.opacity = '0.28' }); if (clock.current) clock.current.textContent = fmt(0) }, 500)
    }
    raf.current = requestAnimationFrame(tick)
  }
  const code = PLAYS_NOTES.includes(sound) ? `sounds.play('${sound}', { note: 'A3' })` : `sounds.play('${sound}')`

  return (
    <div className={`rounded-[32px] p-5 ${className}`} style={{ width, background: card, color: ink, fontFamily: FONT, boxShadow: dark ? '0 24px 48px -20px rgba(0,0,0,.45)' : '0 24px 48px -24px rgba(20,19,16,.25), 0 0 0 1px rgba(20,19,16,.05)' }}>
      {/* the Bot, the name, the timer and play */}
      <div className="flex items-center gap-4">
        <SoundOrb sound={sound} size={58} playable={false} trigger={go} silentTrigger />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.01em]">
            {name}
            {badge ? <span className="rounded-full px-2 py-[1px] text-[10.5px] font-bold tracking-[0.04em]" style={badge.toLowerCase() === 'free' ? { background: soft, color: dark ? 'rgba(242,240,236,.7)' : 'rgba(20,19,16,.6)' } : { background: '#F3D86B', color: '#3D3108' }}>{badge.toUpperCase()}</span> : null}
          </p>
          {about ? <p className="truncate text-[13.5px]" style={{ opacity: 0.55 }}>{about}</p> : null}
        </div>
        {/* no room for the timer next to the name on a phone */}
        <span ref={clock} className="hidden shrink-0 text-[22px] tabular-nums sm:inline" style={{ opacity: 0.5 }}>{fmt(0)}</span>
        <button type="button" onClick={play} aria-label={`Play ${name}`} className="grid h-14 w-14 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 active:scale-90" style={{ background: ink, color: card }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5.2c0-1 1.1-1.6 1.9-1.1l10 6.3c.8.5.8 1.7 0 2.2l-10 6.3c-.8.5-1.9-.1-1.9-1.1V5.2Z" /></svg>
        </button>
      </div>

      {/* the waveform: real bars, dots where it's quiet */}
      <div className="mt-5 flex h-[72px] items-center justify-between gap-[3px] rounded-[20px] px-4" style={{ background: soft }}>
        {(shape?.bars ?? Array.from({ length: BARS }, () => 0)).map((v, i) => (
          <span key={i} ref={(el) => { bars.current[i] = el }} className="min-w-[2px] max-w-[4px] flex-1 rounded-full transition-opacity duration-150"
            style={{ height: v < 0.05 ? 4 : `${Math.max(10, v * 72)}%`, background: ink, opacity: 0.28 }} />
        ))}
      </div>

      {/* the line that plays it */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <code className="truncate rounded-full px-3 py-1.5 text-[12.5px]" style={{ background: soft, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{code}</code>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400) }}
          className="rounded-full px-4 py-2 text-[13px] font-medium transition-transform active:scale-95" style={{ background: soft }}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  )
}
