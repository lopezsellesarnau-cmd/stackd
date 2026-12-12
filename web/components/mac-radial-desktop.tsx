'use client'

import { useEffect, useRef, useState } from 'react'
import { RadialMenu, type RadialItem } from '@/components/kit/radial-menu'

// The StackD Radial app as it looks (the store's Radial menu, recoloured here to the app's frosted glass): ⌃⌥Space opens a small frosted Radial menu at the cursor, over your work.
// It points at one segment after another on a loop; its name shows in the pill under it. Drawn at 960×600, scaled to fit.
const W = 960
const H = 600
const INK = '#141310'

const I = {
  claude: 'M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4',
  figma: 'M9 3h3v6H9a3 3 0 0 1 0-6zM12 3h3a3 3 0 0 1 0 6h-3zM9 9h3v6H9a3 3 0 0 1 0-6zM15 12a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM9 15h3v3a3 3 0 1 1-3-3z',
  shot: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  pick: 'M16 3l5 5-3 1-7 7-3 1 1-3 7-7zM3 21l3-3',
  jpg: 'M5 3h10l4 4v14H5zM8 17l3-4 2.5 2.5L15 14l2 3',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  stop: 'M7 7h10v10H7z',
}
const PORT = (p: string): RadialItem => ({ id: p, label: p, children: [
  { id: `${p}-open`, label: 'Open', icon: I.open }, { id: `${p}-copy`, label: 'Copy URL', icon: I.copy }, { id: `${p}-stop`, label: 'Stop', icon: I.stop },
] })
const ITEMS: RadialItem[] = [
  { id: 'local', label: '', count: 3, children: [PORT('3000'), PORT('5173'), PORT('8000')] },
  { id: 'claude', label: '', icon: I.claude },
  { id: 'figma', label: '', icon: I.figma },
  { id: 'shot', label: '', icon: I.shot },
  { id: 'pick', label: '', icon: I.pick },
  { id: 'jpg', label: '', icon: I.jpg },
]
const NAMES: Record<string, string> = { local: 'Localhost · 3 running', claude: 'Claude', figma: 'Figma', shot: 'Screenshot', pick: 'Pick colour', jpg: 'Save as JPG' }

export function MacRadialDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const [at, setAt] = useState(0)

  useEffect(() => {
    const d = box.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(d)
    return () => ro.disconnect()
  }, [])

  // point at one segment after another
  useEffect(() => {
    const id = setInterval(() => setAt((i) => (i + 1) % ITEMS.length), 1300)
    return () => clearInterval(id)
  }, [])

  const on = ITEMS[at].id

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      {k ? (
        <div className="absolute left-0 top-0 origin-top-left select-none" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_100%,#f0a77d_0%,#b0789f_32%,#5262a0_62%,#23304f_100%)]" />

          {/* menu bar, with Radial's icon */}
          <div className="absolute inset-x-0 top-0 flex h-6 items-center justify-between bg-black/20 px-4 text-[13px] text-white backdrop-blur-md">
            <span className="flex items-center gap-5"><b className="font-semibold">Finder</b>{['File', 'Edit', 'View', 'Go', 'Window', 'Help'].map((m) => <span key={m}>{m}</span>)}</span>
            <span className="flex items-center gap-4">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-label="StackD Radial"><circle cx="8" cy="8" r="6.5" /><circle cx="8" cy="8" r="2.5" /></svg>
              <span>Fri 11 Dec 9:41</span>
            </span>
          </div>

          {/* work behind it: a dev server in the browser and the terminal running it */}
          <div className="absolute left-[60px] top-[60px] h-[360px] w-[500px] overflow-hidden rounded-[11px] bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,.45)]" style={{ color: INK }}>
            <div className="flex h-8 items-center gap-2 border-b border-black/10 bg-[#F6F5F4] px-3">
              <i className="h-3 w-3 rounded-full bg-[#FF5F57]" /><i className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><i className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="mx-auto rounded-md bg-black/5 px-16 py-1 text-[11px] text-black/55">localhost:3000</span>
            </div>
            <div className="p-10">
              <div className="text-[34px] font-semibold leading-tight">Hello, Next.js</div>
              <div className="mt-3 text-[13px] text-black/50">Edit app/page.tsx and save to reload.</div>
              <div className="mt-8 grid grid-cols-3 gap-2.5"><i className="h-24 rounded-lg bg-[#eee]" /><i className="h-24 rounded-lg bg-[#e9e2ff]" /><i className="h-24 rounded-lg bg-[#ffe3d6]" /></div>
            </div>
          </div>
          <div className="absolute left-[560px] top-[250px] h-[270px] w-[350px] overflow-hidden rounded-[11px] bg-[#1e1e1e] shadow-[0_24px_60px_-12px_rgba(0,0,0,.45)]">
            <div className="flex h-8 items-center gap-2 bg-[#2a2a2a] px-3 text-[11px] text-white/50">
              <i className="h-3 w-3 rounded-full bg-[#FF5F57]" /><i className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><i className="h-3 w-3 rounded-full bg-[#28C840]" /><span className="mx-auto">Terminal</span>
            </div>
            <pre className="p-3 font-mono text-[11px] leading-[1.6] text-[#cfc]">{'~/app $ npm run dev\n  ▲ Next.js 15 - Local: http://localhost:3000\n  ✓ Ready in 1.2s\n~/kit $ npm run dev\n  VITE ready ➜ http://localhost:5173\n~/api $ python -m http.server 8000'}</pre>
          </div>

          {/* the menu: frosted glass under the light Radial menu, at the cursor */}
          <style>{'.radial-glass [role=menuitem]>path:nth-of-type(1){fill:rgba(255,255,255,.38);stroke:rgba(0,0,0,.18);stroke-width:1}.radial-glass [role=menuitem]>path:nth-of-type(2){fill:rgba(255,255,255,.92)}.radial-glass [role=menuitem]>g{color:#141310!important}'}</style>
          <div className="radial-glass absolute left-[380px] top-[230px] h-[200px] w-[200px]">
            <div className="absolute inset-[8px] rounded-full bg-white/25 shadow-[0_20px_40px_-12px_rgba(0,0,0,.35)] backdrop-blur-xl backdrop-saturate-150" />
            <RadialMenu items={ITEMS} theme="light" size={200} highlight={on} />
            <div className="absolute left-1/2 top-[214px] -translate-x-1/2 whitespace-nowrap rounded-full border border-black/10 bg-white/60 px-3 py-1 text-[12px] font-medium backdrop-blur-xl" style={{ color: INK }}>{NAMES[on]}</div>
          </div>

          <div className="absolute bottom-5 right-5 rounded-xl bg-white/25 px-3.5 py-2 text-[14px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.6)] backdrop-blur-xl">⌃⌥ Space</div>
        </div>
      ) : null}
    </div>
  )
}
