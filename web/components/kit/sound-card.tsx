'use client'

import { useState } from 'react'
import { SoundOrb } from './sound-orb'
import { sounds, type SoundName } from './sounds'

/**
 * Sound card · StackD Kit
 * A sound as a card: its swirl, its name, a Free or Pro badge and a line about where it fits. Press the card and you
 * hear it; the swirl turns with it.
 *
 * React + Tailwind, needs SoundOrb and sounds.ts.
 */

export const SOUND_INFO: Record<SoundName, { label: string; about: string }> = {
  tap: { label: 'Tap', about: 'A soft click for buttons and taps' },
  tick: { label: 'Tick', about: 'The tiniest tick for wheels and sliders' },
  type: { label: 'Type', about: 'A little thock for every key' },
  pop: { label: 'Pop', about: 'A bubble popping, for likes and chips' },
  toggleOn: { label: 'Toggle on', about: 'Two notes going up, for a switch' },
  toggleOff: { label: 'Toggle off', about: 'Two notes going down, for a switch' },
  jelly: { label: 'Jelly', about: 'A low wobble for springy things' },
  swoosh: { label: 'Swoosh', about: 'Air moving past, to dismiss or slide' },
  send: { label: 'Send', about: 'A rising whoosh for a message sent' },
  thud: { label: 'Thud', about: 'Something landing softly, like a file' },
  paper: { label: 'Paper', about: 'Quick rustles for pages and cards' },
  success: { label: 'Success', about: 'Two bright notes when it’s done' },
  error: { label: 'Error', about: 'Two soft low notes, never harsh' },
  notify: { label: 'Notify', about: 'A small bell, struck twice' },
  rainbow: { label: 'Rainbow', about: 'Notes climbing into a glow, for paid and done' },
}

/** The five that come free; the rest are Pro. */
export const FREE_SOUNDS: SoundName[] = ['tap', 'tick', 'pop', 'toggleOn', 'toggleOff']

const FONT = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif'

export function SoundCard({ sound, theme = 'light', badge, className = '' }: { sound: SoundName; theme?: 'light' | 'dark'; badge?: 'free' | 'pro' | null; className?: string }) {
  const [go, setGo] = useState(0)
  const info = SOUND_INFO[sound]
  const dark = theme === 'dark'
  const tag = badge === undefined ? (FREE_SOUNDS.includes(sound) ? 'free' : 'pro') : badge
  return (
    <button
      type="button"
      onClick={() => { sounds.play(sound, { force: true }); setGo((n) => n + 1) }}
      aria-label={`Play ${info.label}: ${info.about}`}
      className={`flex items-center gap-4 rounded-[28px] py-3 pl-3 pr-6 text-left outline-none transition-transform duration-300 hover:scale-[1.015] active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-[#BE9344] ${className}`}
      style={{ background: dark ? '#141310' : '#FFFFFF', color: dark ? '#F2F0EC' : '#141310', fontFamily: FONT, boxShadow: dark ? '0 0 0 1px rgba(242,240,236,0.08)' : '0 12px 32px -18px rgba(20,19,16,0.25), 0 0 0 1px rgba(20,19,16,0.04)' }}
    >
      <SoundOrb sound={sound} size={64} playable={false} trigger={go} silentTrigger />
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-[17px] font-semibold tracking-[-0.01em]">{info.label}</span>
          {tag ? (
            <span className="rounded-full px-2 py-[1px] text-[10.5px] font-bold tracking-[0.04em]" style={tag === 'pro' ? { background: '#F3D86B', color: '#3D3108' } : { background: dark ? 'rgba(242,240,236,0.1)' : '#EFEEEA', color: dark ? 'rgba(242,240,236,0.7)' : 'rgba(20,19,16,0.6)' }}>
              {tag === 'pro' ? 'PRO' : 'FREE'}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block text-[13.5px] leading-snug" style={{ color: dark ? 'rgba(242,240,236,0.55)' : 'rgba(20,19,16,0.55)' }}>{info.about}</span>
      </span>
    </button>
  )
}
