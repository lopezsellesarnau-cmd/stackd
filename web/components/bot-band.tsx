'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SoundOrb } from './kit/sound-orb'
import { SOUND_INFO } from './kit/sound-card'
import type { SoundName } from './kit/sounds'
import { mountainKing } from './mountain-king'

/**
 * The hero of /sounds: the twelve Bots of the band on a black stage, playing "In the Hall of the Mountain King".
 * Each one waits in the dark until its first note, then jumps on every note it plays. Under them, the score itself is
 * the progress bar. The music (470 KB) only loads when someone presses play. Pressing a Bot plays its own sound.
 */

// how they stand: drums at the ends, the melody in the middle
const STAGE: SoundName[] = ['boots', 'kah', 'growl', 'drop', 'tok', 'pluck', 'bwah', 'choir', 'glass', 'whistle', 'tss', 'zap']
const DRUM_ROW: Partial<Record<SoundName, number>> = { boots: 26, kah: 28, tss: 30 } // drums have no note: they sit under the bass in the score
const LOW = 24, HIGH = 86
const mono = 'font-mono text-[10px] uppercase leading-[1.35] tracking-[0.02em]'

const Player = memo(function Player({ sound, size, hits, awake }: { sound: SoundName; size: number; hits: number; awake: boolean }) {
  const hop = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!hits || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    hop.current?.animate([{ transform: 'none' }, { transform: 'translateY(-11%)', offset: 0.3, easing: 'ease-in' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' })
  }, [hits])
  return (
    <div className="flex flex-col items-center gap-2 transition-opacity duration-200" style={{ opacity: awake ? 1 : 0.16 }}>
      <div ref={hop} className="grid aspect-square w-full place-items-center">{size ? <SoundOrb sound={sound} size={size} trigger={hits} silentTrigger /> : null}</div>
      <span className={`${mono} text-white/60`}>{SOUND_INFO[sound].label}</span>
    </div>
  )
})

export function BotBand({ title, intro, lang }: { title: string; intro: string; lang: 'en' | 'es' }) {
  const es = lang === 'es'
  const { notes, length } = useMemo(mountainKing, [])
  const audio = useRef<HTMLAudioElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const score = useRef<HTMLCanvasElement>(null)
  const seek = useRef<HTMLInputElement>(null)
  const next = useRef(0) // the next note to come
  const [size, setSize] = useState(0)
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle')
  const [hits, setHits] = useState<Partial<Record<SoundName, number>>>({})
  const [awake, setAwake] = useState<SoundName[] | null>(null) // null: nobody is waiting, all lit

  // the score: every note a bar, its height the pitch, its length how long it's held
  const draw = useCallback((time: number) => {
    const c = score.current
    if (!c) return
    const r = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight
    if (!w) return
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r) }
    const g = c.getContext('2d')!
    g.setTransform(r, 0, 0, r, 0, 0)
    g.clearRect(0, 0, w, h)
    g.fillStyle = '#fff'
    for (const n of notes) {
      const y = h - 4 - (((DRUM_ROW[n.v] ?? n.midi) - LOW) / (HIGH - LOW)) * (h - 8)
      const now = time >= n.t && time < n.t + Math.max(0.12, n.d)
      g.globalAlpha = now ? 1 : time >= n.t ? 0.62 : 0.24
      g.fillRect((n.t / length) * w, y - (now ? 1 : 0), Math.max(1.5, (n.d / length) * w - 1), now ? 4 : 2)
    }
    g.globalAlpha = 1
    if (time > 0) g.fillRect((time / length) * w, 0, 1, h)
  }, [notes, length])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => {
      const cell = el.firstElementChild?.clientWidth ?? 0
      setSize(Math.round(Math.min(124, cell * 0.94)))
      draw(audio.current?.currentTime ?? 0)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [draw])

  // jump to a moment: who has already come in, and which note is next
  const place = useCallback((time: number) => {
    let i = 0
    while (i < notes.length && notes[i].t < time) i++
    next.current = i
    setAwake(Array.from(new Set(notes.slice(0, i).map((n) => n.v))))
  }, [notes])

  useEffect(() => {
    if (state !== 'playing') return
    let raf = 0
    const tick = () => {
      const time = audio.current?.currentTime ?? 0
      const now = new Set<SoundName>()
      while (next.current < notes.length && notes[next.current].t <= time) now.add(notes[next.current++].v)
      if (now.size) {
        setHits((h) => { const n = { ...h }; now.forEach((v) => { n[v] = (n[v] ?? 0) + 1 }); return n })
        setAwake((a) => (a && Array.from(now).some((v) => !a.includes(v)) ? Array.from(new Set(a.concat(Array.from(now)))) : a))
      }
      if (seek.current) seek.current.value = String(time)
      draw(time)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [state, notes, draw])

  const toggle = () => {
    const a = audio.current
    if (!a) return
    if (state === 'playing' || state === 'loading') { a.pause(); setState('paused'); return }
    if (state !== 'paused') place(a.currentTime)
    if (state === 'error') a.load()
    setState('loading')
    a.play().catch((e: DOMException) => { if (e.name === 'AbortError') return; setState('error'); setAwake(null) })
  }
  const go = (time: number) => {
    const a = audio.current
    if (!a) return
    a.currentTime = time
    place(time)
    draw(time)
    if (state === 'idle') setState('paused')
  }
  const end = () => { setState('idle'); setAwake(null); next.current = 0; if (audio.current) audio.current.currentTime = 0; if (seek.current) seek.current.value = '0'; draw(0) }

  const on = state === 'playing' || state === 'loading'
  return (
    <section aria-label={es ? 'La banda de Bots' : 'The Bot band'} className="overflow-hidden bg-[#0B0B0A] px-3 pb-6 pt-8 text-white sm:px-4">
      <audio ref={audio} src="/sounds/mountain-king.m4a" preload="none" onPlaying={() => setState('playing')} onWaiting={() => setState((s) => (s === 'playing' ? 'loading' : s))} onPause={() => setState((s) => (s === 'playing' ? 'paused' : s))} onEnded={end} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-[clamp(44px,7vw,104px)] font-normal leading-[0.95] tracking-[-0.04em]">{title}</h1>
        <p className="max-w-[46ch] text-white/70">{intro}</p>
      </div>

      <div ref={stage} className="mt-12 grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-6 lg:mb-24 lg:mt-14 lg:grid-cols-12">
        {STAGE.map((n, i) => (
          <div key={n} className="lg:translate-y-[var(--y)]" style={{ '--y': `${Math.round(72 * Math.sin((Math.PI * (i + 0.5)) / STAGE.length))}px` } as React.CSSProperties}>
            <Player sound={n} size={size} hits={hits[n] ?? 0} awake={!awake || awake.includes(n)} />
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <button type="button" onClick={toggle} className="flex h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-white pl-5 pr-6 text-[14px] font-medium text-[#0B0B0A] outline-none transition-transform focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0A] active:scale-95 sm:w-[190px]">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>{on ? <path d="M1.5 0h3v12h-3zM7.5 0h3v12h-3z" /> : <path d="M1.5 0v12L12 6z" />}</svg>
          {on ? (es ? 'Pausa' : 'Pause') : state === 'paused' ? (es ? 'Seguir' : 'Keep playing') : es ? 'Que toquen' : 'Let them play'}
        </button>
        <div className="relative h-[72px] min-w-0 shrink-0 sm:flex-1 rounded-sm focus-within:outline focus-within:outline-1 focus-within:outline-offset-4 focus-within:outline-white/50">
          <canvas ref={score} aria-hidden className="absolute inset-0 h-full w-full" />
          <input ref={seek} type="range" min={0} max={Math.floor(length)} step={0.1} defaultValue={0} onChange={(e) => go(Number(e.target.value))} aria-label={es ? 'Momento de la música' : 'Place in the music'} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </div>
      </div>
      <div className={`mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1 text-white/60 ${mono}`}>
        <span role="status">{state === 'error' ? (es ? 'No se pudo cargar la música. Prueba otra vez.' : 'The music didn’t load. Try again.') : es ? 'En la gruta del rey de la montaña · Grieg, 1875' : 'In the Hall of the Mountain King · Grieg, 1875'}</span>
        <span>{es ? 'Cada nota es uno de estos 12 sonidos' : 'Every note is one of these 12 sounds'}</span>
      </div>
    </section>
  )
}
