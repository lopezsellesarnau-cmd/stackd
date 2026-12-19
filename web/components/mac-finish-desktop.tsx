'use client'

import { useEffect, useRef, useState } from 'react'
import { Wallpaper } from './mac-wallpaper'

// The StackD Finish app as it looks: everything happens in the Mac's notch. On a loop, a build runs (the notch
// stretches, the Bot left, the time right, a rainbow light along its edge), ends (it drops open green), then
// Claude Code asks to run a command and Allow is pressed. Drawn at 960×600, scaled to fit.
const W = 960
const H = 600
const NW = 184 // the notch
const NH = 32
const LOOP = 16
const GREEN = '#3ddc6a'
const HEX = 'M85.9 70.4L70.4 85.9Q61.9 94.4 50.3 91.3L29.1 85.6Q17.5 82.5 14.4 70.9L8.7 49.7Q5.6 38.1 14.1 29.6L29.6 14.1Q38.1 5.6 49.7 8.7L70.9 14.4Q82.5 17.5 85.6 29.1L91.3 50.3Q94.4 61.9 85.9 70.4Z'

function Bot({ size, look = [0, 0] }: { size: number; look?: [number, number] }) {
  const ex = 50 + look[0] * 9, ey = 50 + look[1] * 8
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      <path d={HEX} fill="#fff" />
      {[-13, 13].map((d) => <rect key={d} x={ex + d - 5.5} y={ey - 10.5} width={11} height={21} rx={5.5} fill="#000" />)}
    </svg>
  )
}

// a thin light along the outline: strongest at the bottom, gone by the top
function Edge({ bg, r, glow }: { bg: string; r: number; glow: string }) {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ maskImage: 'linear-gradient(to bottom,transparent 30%,#000 80%)', WebkitMaskImage: 'linear-gradient(to bottom,transparent 30%,#000 80%)' }}>
      <div className="absolute inset-0" style={{
        borderRadius: `0 0 ${r}px ${r}px`, padding: 1.5, background: bg, backgroundSize: '200% 100%', animation: 'finish-slide 3s linear infinite', filter: `drop-shadow(0 0 3px ${glow})`,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude',
      }} />
    </div>
  )
}

const RAINBOW = 'linear-gradient(90deg,#5ee7ff,#a78bfa,#ff7ab6,#ffc56b,#5ee7ff,#a78bfa,#ff7ab6,#ffc56b,#5ee7ff)'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function MacFinishDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)

  useEffect(() => {
    const d = box.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(d)
    return () => ro.disconnect()
  }, [])

  // the demo's clock, only while it is on screen (it re-renders the whole desktop each frame)
  useEffect(() => {
    const d = box.current
    let raf = 0, start = performance.now(), paused = 0
    const tick = (now: number) => { setT(((now - start) / 1000) % LOOP); raf = requestAnimationFrame(tick) }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) { if (paused) start += performance.now() - paused; paused = 0; raf = requestAnimationFrame(tick) }
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; paused = performance.now() }
    })
    if (d) io.observe(d)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  const mode = t < 1.2 ? 'closed' : t < 5.6 ? 'run' : t < 9.4 ? 'done' : t < 10.4 ? 'closed' : t < 14.4 ? 'ask' : 'closed'
  const [w, h, r] = mode === 'run' ? [NW + 210, NH + 8, 10] : mode === 'done' ? [380, NH + 80, 26] : mode === 'ask' ? [430, NH + 114, 26] : [NW, NH, 10]
  const pressed = t > 13.6 && t < 14.4
  const typed = 'npm run build'.slice(0, Math.max(0, Math.floor((t - 0.2) * 16)))
  const glow = mode === 'done' ? 'rgba(61,220,106,.55)' : mode === 'closed' ? 'transparent' : 'rgba(167,139,250,.5)'

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      <style>{'@keyframes finish-slide{from{background-position:0 0}to{background-position:-200% 0}}'}</style>
      {k ? (
        <div className="absolute left-0 top-0 origin-top-left select-none text-white" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          <Wallpaper app="finish" />
          <div className="absolute inset-x-0 top-0 flex h-8 items-center gap-[18px] bg-black/20 px-4 text-[13px] backdrop-blur-xl">
            <b>Terminal</b><span>Shell</span><span>Edit</span><span>View</span>
            <span className="ml-auto flex items-center gap-3.5"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 1v12M2 2h9l-2 3 2 3H2" fill="none" stroke="#fff" strokeWidth="1.4" /></svg><span>Fri 11 Dec 9:41</span></span>
          </div>

          <div className="absolute left-[150px] top-[120px] h-[360px] w-[620px] overflow-hidden rounded-[11px] bg-[#1e1e1e] shadow-[0_24px_60px_-12px_rgba(0,0,0,.6)]">
            <div className="flex h-[30px] items-center gap-[7px] bg-[#2a2a2a] px-3 text-[11px] text-white/50">
              <i className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" /><i className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" /><i className="h-[11px] w-[11px] rounded-full bg-[#28c840]" /><span className="mx-auto">~/stackd — zsh</span>
            </div>
            <pre className="whitespace-pre-wrap p-3.5 font-mono text-[12px] leading-[1.65] text-[#d8d8d8]">
              <span className="text-[#6ee787]">~/stackd</span> $ {typed}{'\n'}
              {t > 1.2 ? <>{'> next build\n  Creating an optimized production build…\n'}</> : null}
              {t > 3 ? <span className="text-[#6ee787]">{'  ✓ Compiled successfully\n'}</span> : null}
              {t > 5.6 ? <span className="text-[#6ee787]">{'  ✓ Done in 1m 12s\n'}</span> : null}
              {t > 5.6 ? <><span className="text-[#6ee787]">~/stackd</span> $ claude{'\n'}</> : null}
              {t > 9.6 ? <span className="text-white/60">{'  ⏺ Bash(rm -rf dist && npm run build)\n'}</span> : null}
            </pre>
          </div>

          {/* the notch */}
          <div className="absolute top-0 z-10 overflow-hidden bg-black" style={{
            left: W / 2 - w / 2, width: w, height: h, borderRadius: `0 0 ${r}px ${r}px`,
            transition: 'all .5s cubic-bezier(.3,1.35,.5,1)', boxShadow: `0 14px 30px -12px ${glow}${mode === 'done' ? ', inset 0 -18px 26px -18px rgba(61,220,106,.7)' : ''}`,
          }}>
            <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: mode === 'run' ? 1 : 0 }}>
              <div className="absolute left-4 top-0 flex h-10 items-center"><Bot size={20} look={[0.9, 0.2]} /></div>
              <div className="absolute right-4 top-0 flex h-10 items-center font-mono text-[13px] font-semibold tabular-nums">{fmt(28 + Math.max(0, t - 1.2) * 10)}</div>
              <Edge bg={RAINBOW} r={10} glow="#a78bfa" />
            </div>
            <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: mode === 'done' ? 1 : 0, transitionDelay: mode === 'done' ? '.15s' : '0s' }}>
              <div className="absolute inset-x-6 flex items-center gap-3.5" style={{ top: NH + 16 }}>
                <Bot size={40} />
                <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold">npm run build</div><div className="text-[12px]" style={{ color: GREEN }}>Done in 1m 12s</div></div>
                <span className="grid h-[18px] w-[18px] place-items-center rounded-full" style={{ background: GREEN }}><svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </div>
              <Edge bg={GREEN} r={26} glow={GREEN} />
            </div>
            <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: mode === 'ask' ? 1 : 0, transitionDelay: mode === 'ask' ? '.15s' : '0s' }}>
              <div className="absolute inset-x-[22px] flex gap-3.5" style={{ top: NH + 20 }}>
                <Bot size={34} look={[Math.sin(t * 1.6) * 0.5, 0.2]} />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold">Claude wants to use Bash</div>
                  <div className="truncate font-mono text-[11.5px] text-white/60">rm -rf dist && npm run build</div>
                </div>
              </div>
              <div className="absolute inset-x-[22px] flex items-center gap-2" style={{ top: NH + 72 }}>
                <span className="pl-12 text-[12px] font-medium text-white/50">Answer in terminal</span>
                <span className="ml-auto rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-semibold">Deny</span>
                <span className="rounded-full bg-white px-5 py-1.5 text-[13px] font-semibold text-black transition-transform duration-150" style={{ transform: pressed ? 'scale(.92)' : 'none' }}>Allow</span>
              </div>
              <Edge bg={RAINBOW} r={26} glow="#a78bfa" />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
