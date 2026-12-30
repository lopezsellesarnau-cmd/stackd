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
  boop: { label: 'Boop', about: 'A tiny “oo” from the Bot, for buttons' },
  blink: { label: 'Blink', about: 'The smallest “i”, for wheels and sliders' },
  babble: { label: 'Babble', about: 'A different little syllable on every key' },
  blob: { label: 'Blob', about: 'An ink blob landing, for likes and chips' },
  yep: { label: 'Yep', about: '“Mm-hm”, for a switch turned on' },
  nope: { label: 'Nope', about: '“Mm-mm”, for a switch turned off' },
  jelly: { label: 'Jelly', about: 'A low wobble for springy things' },
  whee: { label: 'Whee', about: 'The Bot sliding away, to dismiss or slide' },
  fly: { label: 'Fly', about: '“Oo-ee” going up, for a message sent' },
  oof: { label: 'Oof', about: 'Something heavy landing, like a file' },
  page: { label: 'Page', about: 'One page flicked over, for pages and cards' },
  yay: { label: 'Yay', about: '“Ya-ay!” when it worked' },
  hmm: { label: 'Hmm', about: 'A puzzled “hmm”, never cross' },
  psst: { label: 'Psst', about: '“Psst, hey”: something new' },
  rainbow: { label: 'Rainbow', about: 'Notes climbing into a glow, for paid and done' },
  pluck: { label: 'Pluck', about: 'A string pulled by a tiny hand; plays any note' },
  choir: { label: 'Choir', about: 'A room full of Bots singing “aah”; plays any note' },
  bwah: { label: 'Bwah', about: 'Brass with its mouth opening; plays any note' },
  growl: { label: 'Growl', about: 'A bass that chews on its notes; plays any note' },
  glass: { label: 'Glass', about: 'A Bot made of glass, touched once; plays any note' },
  tok: { label: 'Tok', about: 'A knock on a wooden head; plays any note' },
  whistle: { label: 'Whistle', about: 'A whistle, with lips it doesn’t have; plays any note' },
  drop: { label: 'Drop', about: 'One drop of water, and a small one after; plays any note' },
  boots: { label: 'Boots', about: 'The kick: “boots”, from beatboxing' },
  kah: { label: 'Kah', about: 'The snare: a “kah” with a lot of air' },
  tss: { label: 'Tss', about: 'The hi-hat, through the teeth' },
  zap: { label: 'Zap', about: '“Pew”, for when something disappears' },
}

/** The band: twelve Bots that play music. */
export const BAND: SoundName[] = ['pluck', 'choir', 'bwah', 'growl', 'glass', 'tok', 'whistle', 'drop', 'boots', 'kah', 'tss', 'zap']
/** Of those, the ones that play any note. */
export const PLAYS_NOTES: SoundName[] = ['pluck', 'choir', 'bwah', 'growl', 'glass', 'tok', 'whistle', 'drop', 'zap']

/** The five that come free; the rest are Pro. */
export const FREE_SOUNDS: SoundName[] = ['boop', 'blink', 'blob', 'yep', 'nope']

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
