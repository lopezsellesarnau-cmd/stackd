'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Bot, SHAPES, type BotShape } from '@/components/kit/bot'
import { Wallpaper } from './mac-wallpaper'

// the Bot in its 3D style (Bot Fury): three.js loads with it, only in the browser
const BotFury = dynamic(() => import('@/components/kit/bot-fury').then((m) => m.BotFury), { ssr: false })

// The StackD Bot app as it really looks: in the corner of a Mac, under the menu bar,
// with its chat card open below it and a chat that plays on a loop. Drawn at 960×600 and scaled to fit.
const W = 960
const H = 600
const INK = '#141310'
const SOFT = '#F3F2F0'
const MUTE = 'rgba(20,19,16,.45)'

// The app's two styles. 2D: the drawn Bot in a 52px glass circle, the app's six colours (body, eyes).
// 3D: Bot Fury straight on the desktop in its 68px window, no shadow (as the app draws it).
type Style = '3d' | '2d'
const COLOURS_2D: [string, string, string][] = [['Ink', INK, '#FFFFFF'], ['White', '#FFFFFF', INK], ['Wine', '#901919', '#FFFFFF'], ['Olive', '#6C8544', '#FFFFFF'], ['Ochre', '#BE9344', '#FFFFFF'], ['Lilac', '#C9B8FF', INK]]
const SHAPES_3D = ['sphere', 'dodeca', 'icosa', 'squircle', 'pill', 'arch', 'drop', 'triangle', 'cloud', 'clover'] as const
const COLOURS_3D: [string, string][] = [['Grey', '#A9AEB6'], ['Green', '#04CA73'], ['Blue', '#1183FF'], ['Orange', '#FE9903'], ['Teal', '#01BCA7'], ['Pink', '#FF329E']]

type Msg = { you?: boolean; text?: string; files?: [string, string][] }
type Mood = 'idle' | 'thinking' | 'typing'

const GREETING: Msg = { text: 'Hi! I live up here now. Ask me anything.' }
const SCRIPT: { ask: string; answer: Msg }[] = [
  { ask: 'watch stackd.codes', answer: { text: "On it. I'll check stackd.codes every 5 minutes and tell you if it goes down." } },
  { ask: 'find my invoice from november', answer: { files: [['Invoice-Nov-2026.pdf', 'Documents › Invoices'], ['stackd-invoice-11.pdf', 'Downloads']] } },
]

/** `controls`: style, shape and colour pickers under the desktop (the app's own page). Until one is used, the
 *  preview shows both styles: the 3D grey sphere, then the 2D ink hexagon, swapping at each round of the chat. */
export function MacBotDesktop({ controls = false }: { controls?: boolean }) {
  const [style, setStyle] = useState<Style>('3d')
  const [shape2, setShape2] = useState<BotShape>('hexagon')
  const [col2, setCol2] = useState(0)
  const [shape3, setShape3] = useState<(typeof SHAPES_3D)[number]>('sphere')
  const [col3, setCol3] = useState(0)
  const auto = useRef(true)
  const pick = (f: () => void) => { auto.current = false; f() }
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const [msgs, setMsgs] = useState<Msg[]>([GREETING])
  const [draft, setDraft] = useState('')
  const [mood, setMood] = useState<Mood>('idle')
  const [mouth, setMouth] = useState(0)
  const [glad, setGlad] = useState(0)

  useEffect(() => {
    const d = box.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(d)
    return () => ro.disconnect()
  }, [])

  // The chat, on a loop: type a question, the Bot thinks, then answers
  useEffect(() => {
    let alive = true
    // every wait stops the loop once the card is gone
    const sleep = async (ms: number) => { await new Promise((r) => setTimeout(r, ms)); if (!alive) throw 0 }
    const run = async () => {
      for (let round = 0; alive; round++) {
        if (round && auto.current) setStyle((s) => (s === '3d' ? '2d' : '3d'))
        setMsgs([GREETING])
        await sleep(1400)
        for (const { ask, answer } of SCRIPT) {
          for (let i = 1; i <= ask.length ; i++) { setDraft(ask.slice(0, i)); await sleep(55) }
          await sleep(350)
          setDraft('')
          setMsgs((m) => [...m, { you: true, text: ask }])
          setMood('thinking')
          await sleep(1300)
          if (answer.text) {
            setMood('typing')
            setMsgs((m) => [...m, { text: '' }])
            const words = answer.text.split(' ')
            for (let i = 1; i <= words.length ; i++) {
              setMsgs((m) => [...m.slice(0, -1), { text: words.slice(0, i).join(' ') }])
              setMouth(i % 2 ? 0.45 : 0.1)
              await sleep(90)
            }
          } else setMsgs((m) => [...m, answer])
          setMouth(0)
          setMood('idle')
          setGlad(0.7)
          await sleep(900)
          setGlad(0)
          await sleep(1500)
        }
        await sleep(2200)
      }
    }
    run().catch(() => {})
    return () => { alive = false }
  }, [])

  const status = mood === 'thinking' ? 'thinking…' : mood === 'typing' ? 'typing…' : 'ask me anything'

  const pill = (on: boolean) => `rounded-full px-2.5 py-1 text-[12px] capitalize transition-colors ${on ? 'bg-white text-black' : 'text-white/70 hover:bg-white/10'}`
  const swatch = (on: boolean) => ({ outline: on ? '1.5px solid #fff' : 'none', outlineOffset: 2 })
  const picker = controls ? (
    <div className="mt-3 flex flex-col gap-2 text-white">
      <div className="flex flex-wrap items-center gap-1">
        <span className="w-14 text-[11px] uppercase tracking-[0.06em] text-white/40">Style</span>
        {(['3d', '2d'] as Style[]).map((s) => <button key={s} type="button" className={pill(style === s)} onClick={() => pick(() => setStyle(s))}>{s.toUpperCase()}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <span className="w-14 text-[11px] uppercase tracking-[0.06em] text-white/40">Shape</span>
        {style === '3d'
          ? SHAPES_3D.map((s) => <button key={s} type="button" className={pill(shape3 === s)} onClick={() => pick(() => setShape3(s))}>{s}</button>)
          : (Object.keys(SHAPES) as BotShape[]).map((s) => <button key={s} type="button" className={pill(shape2 === s)} onClick={() => pick(() => setShape2(s))}>{s}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-14 text-[11px] uppercase tracking-[0.06em] text-white/40">Colour</span>
        {style === '3d'
          ? COLOURS_3D.map(([n, c], i) => <button key={n} type="button" aria-label={n} className="h-5 w-5 rounded-full" style={{ background: c, ...swatch(col3 === i) }} onClick={() => pick(() => setCol3(i))} />)
          : COLOURS_2D.map(([n, c], i) => <button key={n} type="button" aria-label={n} className="h-5 w-5 rounded-full border border-white/20" style={{ background: c, ...swatch(col2 === i) }} onClick={() => pick(() => setCol2(i))} />)}
      </div>
    </div>
  ) : null

  return (
    <>
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      {k ? (
        <div className="mac-desk absolute left-0 top-0 origin-top-left select-none" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          {/* wallpaper */}
          <Wallpaper app="bot" />

          {/* menu bar */}
          <div className="absolute inset-x-0 top-0 flex h-6 items-center justify-between bg-black/20 px-4 text-[13px] text-white backdrop-blur-md">
            <span className="flex items-center gap-5">
              <svg width="13" height="15" viewBox="0 0 14 17" fill="currentColor" aria-hidden><path d="M11.6 9c0-2 1.7-3 1.8-3.1-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.8-2.7-.7C3.2 4.4 2 5.2 1.3 6.4c-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.1 2.6 2.1s1.4-.7 2.7-.7 1.6.7 2.7.7 1.8-1 2.5-2.1c.8-1.2 1.1-2.3 1.1-2.4 0 0-2.3-.8-2.3-3.5ZM9.5 3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z" /></svg>
              <b className="font-semibold">Finder</b>
              {['File', 'Edit', 'View', 'Go', 'Window', 'Help'].map((m) => <span key={m}>{m}</span>)}
            </span>
            <span className="flex items-center gap-4">
              <svg width="15" height="15" viewBox="0 0 100 100" aria-label="StackD Bot"><path fill="currentColor" d="M85.9 70.4L70.4 85.9Q61.9 94.4 50.3 91.3L29.1 85.6Q17.5 82.5 14.4 70.9L8.7 49.7Q5.6 38.1 14.1 29.6L29.6 14.1Q38.1 5.6 49.7 8.7L70.9 14.4Q82.5 17.5 85.6 29.1L91.3 50.3Q94.4 61.9 85.9 70.4Z" /></svg>
              <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4C5.2.4 2.7 1.5.8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4c-1.8 0-3.5.7-4.7 1.8l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3Zm0 3.6c-.6 0-1 .2-1.4.5L8 11.4l1.4-1.5c-.4-.3-.8-.5-1.4-.5Z" /></svg>
              <span>Fri 11 Dec 9:41</span>
            </span>
          </div>

          {/* a browser window behind, on the site the Bot watches */}
          <div className="absolute left-[380px] top-[78px] h-[430px] w-[520px] overflow-hidden rounded-[11px] bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,.45)]">
            <div className="flex h-9 items-center gap-2 border-b border-black/10 bg-[#F6F5F4] px-3">
              <i className="h-3 w-3 rounded-full bg-[#FF5F57]" /><i className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><i className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="mx-auto rounded-md bg-black/5 px-16 py-1 text-[11px] text-black/55">stackd.codes</span>
            </div>
            <div className="flex h-full flex-col items-center bg-[#0B0B0A] pt-24 text-white">
              <span className="text-[56px] leading-none" style={{ fontFamily: '"Iowan Old Style", Georgia, serif' }}>StackD<sup className="text-[.45em]">®</sup></span>
              <span className="mt-3 text-[12px] text-white/60">Live React components and Mac apps</span>
              <div className="mt-10 grid grid-cols-4 gap-2 px-6">
                {Array.from({ length: 4 }, (_, i) => <i key={i} className="h-24 w-[106px] rounded bg-white/10" />)}
              </div>
            </div>
          </div>

          {/* a Finder window */}
          <div className="absolute left-[330px] top-[400px] h-[150px] w-[300px] overflow-hidden rounded-[11px] bg-white/95 shadow-[0_20px_50px_-12px_rgba(0,0,0,.4)]">
            <div className="flex h-8 items-center gap-2 border-b border-black/10 px-3 text-[12px] font-semibold text-black/70">
              <i className="h-3 w-3 rounded-full bg-[#FF5F57]" /><i className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><i className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="ml-3">Invoices</span>
            </div>
            <div className="flex gap-6 p-4">
              {['Oct', 'Nov', 'Dec'].map((m) => (
                <span key={m} className="flex flex-col items-center gap-1 text-[10px] text-black/60">
                  <i className="h-12 w-10 rounded-[3px] border border-black/10 bg-[linear-gradient(#fff,#eee)]" />Invoice-{m}
                </span>
              ))}
            </div>
          </div>

          {style === '3d' ? (
            // the 3D style: Bot Fury straight on the desktop in its 68px window, no glass circle and no shadow
            <div className="absolute left-3 top-8 h-[68px] w-[68px]">
              <BotFury shape={shape3} color={COLOURS_3D[col3][1]} shadow={false} hopOnClick={false} />
            </div>
          ) : (
            // the 2D style: a 52px glass circle (the HUD material) with the 36px Bot inside, 20px from the corner
            <div className="absolute left-5 top-10 grid h-[52px] w-[52px] place-items-center rounded-full border-[0.5px] border-white/25 bg-[rgba(38,38,40,.55)] shadow-[0_4px_14px_rgba(0,0,0,.3)] backdrop-blur-xl backdrop-saturate-150">
              <Bot size={36} shape={shape2} eyes="tall" color={COLOURS_2D[col2][1]} eyeColor={COLOURS_2D[col2][2]} within=".mac-desk" mood={glad} mouth={mouth}
                look={mood === 'thinking' ? { x: 0.6, y: -0.7 } : undefined} />
            </div>
          )}

          {/* its chat card, open below it */}
          <div className="absolute left-5 top-[98px] flex h-[380px] w-[300px] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_24px_50px_-14px_rgba(0,0,0,.45)]" style={{ color: INK }}>
            <div className="flex items-center gap-2 border-b border-black/[.08] px-4 py-3">
              <b className="text-[13px] font-semibold">Bot</b>
              <span className="text-[12px]" style={{ color: MUTE }}>{status}</span>
              <span className="ml-auto grid h-[22px] w-[22px] place-items-center rounded-full text-[11px]" style={{ background: SOFT, color: MUTE }}>✕</span>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3.5">
              {msgs.map((m, i) => m.files ? (
                <div key={i} className="flex flex-col gap-1 rounded-[14px] p-1.5" style={{ background: SOFT }}>
                  {m.files.map(([n, w]) => (
                    <div key={n} className="flex items-center gap-2.5 rounded-[10px] bg-white px-2.5 py-2">
                      <i className="h-7 w-6 rounded-[3px] border border-black/10 bg-[linear-gradient(#fff,#eee)]" />
                      <span className="min-w-0"><b className="block truncate text-[12px] font-medium">{n}</b><span className="text-[11px]" style={{ color: MUTE }}>{w}</span></span>
                    </div>
                  ))}
                </div>
              ) : (
                <div key={i} className={`flex ${m.you ? 'justify-end pl-10' : 'pr-10'}`}>
                  <span className="rounded-[14px] px-3 py-2 text-[13px] leading-[1.35]" style={m.you ? { background: INK, color: '#fff' } : { background: SOFT }}>{m.text || ' '}</span>
                </div>
              ))}
              {mood === 'thinking' ? (
                <div className="flex gap-1 px-1 py-2">{[0, 1, 2].map((i) => <i key={i} className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: MUTE, animationDelay: `${i * 120}ms` }} />)}</div>
              ) : null}
            </div>
            <div className="m-2.5 flex items-center gap-2 rounded-[17px] py-1.5 pl-3.5 pr-1.5" style={{ background: SOFT }}>
              <span className="flex-1 truncate text-[13px]" style={{ color: draft ? INK : MUTE }}>{draft || 'Ask the Bot…'}{draft ? <i className="ml-px inline-block h-3.5 w-px animate-pulse bg-current align-middle" /> : null}</span>
              <span className="grid h-5 w-5 place-items-center rounded-full text-[12px] text-white" style={{ background: draft ? INK : 'rgba(20,19,16,.2)' }}>↑</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
    {picker}
    </>
  )
}
