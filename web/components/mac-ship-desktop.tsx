'use client'

import { useEffect, useRef, useState } from 'react'
import { RollingStatus, type RollingState } from './kit/rolling-status'

// A deploy that goes live, then a CI run that fails at Test, on a loop: the Rolling status card's tile and
// the StackD Ship app's preview both play it.
type Beat = { at: number; status: string; state?: RollingState; step?: string; open?: boolean }
const RUNS: { title: string; source: string; note: string; href: string; beats: Beat[] }[] = [
  { title: 'stackd.codes', source: 'Vercel', note: 'Add StackD Ship', href: 'https://www.stackd.codes', beats: [
    { at: 0, status: 'INSTALL', step: '1/3' }, { at: 3, status: 'BUILD', step: '2/3' }, { at: 7, status: 'DEPLOY', step: '3/3' },
    { at: 10, status: 'LIVE', state: 'success' }, { at: 14, status: 'LIVE', state: 'success', open: false }] },
  { title: 'stackd · CI', source: 'GitHub Actions', note: 'Update pricing', href: 'https://github.com', beats: [
    { at: 0, status: 'INSTALL', step: '1/4' }, { at: 3, status: 'LINT', step: '2/4' }, { at: 6, status: 'TEST', step: '3/4' },
    { at: 10, status: 'FAILED', state: 'failed' }, { at: 14, status: 'FAILED', state: 'failed', open: false }] },
]
const RUN = 15.5 // seconds per run, the fold-up and a short pause included

export function useStatusDemo() {
  const [t0] = useState(() => Date.now())
  const [now, setNow] = useState(t0)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const s = (now - t0) / 1000
  const n = Math.floor(s / RUN)
  const run = RUNS[n % RUNS.length]
  const beat = [...run.beats].reverse().find((b) => b.at <= s - n * RUN) ?? run.beats[0]
  return { key: n, run, beat, startedAt: t0 + n * RUN * 1000 }
}

export function StatusDemo({ theme = 'dark' }: { theme?: 'light' | 'dark' }) {
  const d = useStatusDemo()
  return (
    <RollingStatus key={`${d.key}-${theme}`} theme={theme} title={d.run.title} source={d.run.source} note={d.run.note} href={d.run.href}
      status={d.beat.status} state={d.beat.state} step={d.beat.step} open={d.beat.open ?? true} startedAt={d.startedAt} />
  )
}

// The StackD Ship app as it looks: an arrow in the menu bar with a dot (amber while it runs, then green or red),
// and the card hanging under it. Drawn at 960×600, scaled to fit.
const W = 960
const H = 600

export function MacShipDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const d = useStatusDemo()
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const open = d.beat.open ?? true
  const dot = !open ? null : d.beat.state === 'success' ? '#3DDC6A' : d.beat.state === 'failed' ? '#FF4A3D' : '#FFC56B'

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      {k ? (
        <div className="absolute left-0 top-0 origin-top-left select-none text-white" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_15%_100%,#9fc7a0_0%,#5d8a86_35%,#2f4f68_65%,#1b2638_100%)]" />
          <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-[18px] bg-black/20 px-4 text-[13px] backdrop-blur-xl">
            <b>Code</b><span>File</span><span>Edit</span><span>View</span>
            <span className="ml-auto flex items-center gap-3.5">
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path d="M9 15V4M5 8l4-4 4 4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                {dot ? <circle cx="15" cy="14" r="3" fill={dot} /> : null}
              </svg>
              <span>Sat 12 Dec 9:41</span>
            </span>
          </div>

          {/* an editor, behind */}
          <div className="absolute left-[90px] top-[110px] h-[400px] w-[560px] overflow-hidden rounded-[11px] bg-[#1e1e1e] shadow-[0_24px_60px_-12px_rgba(0,0,0,.6)]">
            <div className="flex h-[30px] items-center gap-[7px] bg-[#2a2a2a] px-3 text-[11px] text-white/50">
              <i className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" /><i className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" /><i className="h-[11px] w-[11px] rounded-full bg-[#28c840]" /><span className="mx-auto">pricing.tsx — stackd</span>
            </div>
            <pre className="p-4 font-mono text-[12px] leading-[1.7] text-[#9a9a9a]">
              <span className="text-[#c792ea]">export function</span> <span className="text-[#82aaff]">Pricing</span>() {'{\n'}
              {'  '}<span className="text-[#c792ea]">return</span> ({'\n'}
              {'    <section className="grid gap-6">\n'}
              {'      <Plan name="Pro" price={59} />\n'}
              {'      <Plan name="Free" />\n'}
              {'    </section>\n'}
              {'  )\n}'}
            </pre>
          </div>

          {/* the card, hanging under the arrow */}
          <div className="absolute right-[104px] top-[40px] z-20">
            <RollingStatus key={d.key} title={d.run.title} source={d.run.source} note={d.run.note}
              status={d.beat.status} state={d.beat.state} step={d.beat.step} open={open} startedAt={d.startedAt} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
