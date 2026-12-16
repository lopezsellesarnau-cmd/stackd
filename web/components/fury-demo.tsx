'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

// Bot Fury, live inside a blog post: pick a body and a colour. three.js loads with it, only in the browser.
const BotFury = dynamic(() => import('@/components/kit/bot-fury').then((m) => m.BotFury), { ssr: false })

const SHAPES = ['sphere', 'dodeca', 'icosa', 'squircle', 'pill', 'arch', 'drop', 'triangle', 'cloud', 'clover'] as const
const COLORS = ['#A9AEB6', '#04CA73', '#1183FF', '#FE9903', '#01BCA7', '#FF329E']

export function FuryDemo() {
  const [shape, setShape] = useState<(typeof SHAPES)[number]>('sphere')
  const [color, setColor] = useState(0)
  return (
    <div className="mt-6 rounded-[22px] bg-[#F5F5F7] px-4 pb-5 pt-2 text-[#0D0D0E]">
      <div className="mx-auto aspect-square w-full max-w-[360px]">
        <BotFury shape={shape} color={COLORS[color]} />
      </div>
      <div className="flex flex-wrap justify-center gap-1">
        {SHAPES.map((s) => (
          <button key={s} type="button" onClick={() => setShape(s)}
            className={`rounded-full px-3 py-1.5 text-[13px] capitalize ${s === shape ? 'bg-[#0D0D0E] text-white' : 'hover:bg-black/5'}`}>{s}</button>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {COLORS.map((c, i) => (
          <button key={c} type="button" onClick={() => setColor(i)} aria-label={`Colour ${c}`} className="h-6 w-6 rounded-full"
            style={{ background: c, outline: i === color ? '2px solid #0D0D0E' : 'none', outlineOffset: 2 }} />
        ))}
      </div>
    </div>
  )
}
