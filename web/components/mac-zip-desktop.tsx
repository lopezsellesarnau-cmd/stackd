'use client'

import { useEffect, useRef, useState } from 'react'
import { NotchPocket, type PocketFile } from './kit/notch-pocket'
import { Wallpaper } from './mac-wallpaper'

// A loop of 15 s: a folder is dragged up to the notch (the pocket opens at 0.7 s), dropped at 1.6 s, checked,
// a live Stripe key in src/config.js jams the zipper, "Leave config.js out", zipped, −2.6 MB, back into the notch.
// The Notch pocket's tile and the StackD Zip preview play it.
export const ZIP_FILES: PocketFile[] = [
  { name: '.DS_Store', size: 6148, out: 'mac' },
  { name: '.env', size: 44, out: '.env' },
  { name: '.git/', size: 286720, dir: true, out: '.git' },
  { name: '.gitignore', size: 25 },
  { name: 'dist/', size: 215040, dir: true, out: 'gitignore' },
  { name: 'node_modules/', size: 2148000, dir: true, out: 'deps' },
  { name: 'package.json', size: 46 },
  { name: 'public/', size: 28037, dir: true },
  { name: 'README.md', size: 14 },
  { name: 'src/', size: 195, dir: true },
  { name: 'src/config.js', size: 118, key: { kind: 'Stripe', line: 12, code: "export const stripe = new Stripe('sk_live_51…q9')", masked: 'sk_live_51…q9' } },
]
const LOOP = 15

export function useZipDemo() {
  const [t0] = useState(() => Date.now())
  const [now, setNow] = useState(t0)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [])
  const s = ((now - t0) / 1000) % LOOP
  const lap = Math.floor((now - t0) / 1000 / LOOP)
  return { s, hover: s > 0.7 && s < 1.6, run: s >= 1.6 ? lap + 1 : lap, dragging: s > 0.15 && s < 1.6 }
}

export function ZipDemo() {
  const d = useZipDemo()
  return <NotchPocket folder="client-site" files={ZIP_FILES} hover={d.hover} run={d.run} decide="leave" zip={{ name: 'client-site.zip', size: 914 }} />
}

// The StackD Zip app as it looks: a folder dragged from Finder up to the notch, and the pocket at work. 960×600, scaled.
const W = 960
const H = 600

export function MacZipDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const d = useZipDemo()
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      {k ? (
        <div className="absolute left-0 top-0 origin-top-left select-none text-white" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          <Wallpaper app="zip" />
          <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-[18px] bg-black/20 px-4 text-[13px] backdrop-blur-xl">
            <b>Finder</b><span>File</span><span>Edit</span><span>View</span>
            <span className="ml-auto flex items-center gap-3.5"><span>Mon 14 Dec 12:40</span></span>
          </div>

          {/* a Finder window with the folder */}
          <div className="absolute left-[40px] top-[340px] h-[220px] w-[380px] overflow-hidden rounded-[11px] bg-[#1e1e1e]/95 shadow-[0_24px_60px_-12px_rgba(0,0,0,.6)]">
            <div className="flex h-[30px] items-center gap-[7px] bg-[#2a2a2a] px-3 text-[11px] text-white/50">
              <i className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" /><i className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" /><i className="h-[11px] w-[11px] rounded-full bg-[#28c840]" /><span className="mx-auto">Projects</span>
            </div>
            <div className="flex gap-8 p-6 text-[11.5px] text-white/80">
              {['client-site', 'landing', 'api'].map((n, i) => (
                <div key={n} className="flex w-[76px] flex-col items-center gap-2" style={{ opacity: i === 0 && d.dragging ? 0.45 : 1 }}>
                  <Folder />
                  <span>{n}</span>
                </div>
              ))}
            </div>
          </div>

          {/* the folder on its way to the notch */}
          <div
            className="absolute left-0 top-0 z-30"
            style={{
              transform: d.dragging ? 'translate(452px, 40px) scale(.8)' : 'translate(68px, 394px)',
              transition: d.dragging ? 'transform 1.25s cubic-bezier(.5,0,.25,1)' : 'none',
              opacity: d.dragging ? 0.9 : 0,
            }}
          >
            <Folder />
          </div>

          {/* the pocket hangs from the notch */}
          <div className="absolute top-0 z-20" style={{ left: (W - 580) / 2, width: 580, transform: 'scale(.74)', transformOrigin: '50% 0' }}>
            <NotchPocket folder="client-site" files={ZIP_FILES} hover={d.hover} run={d.run} decide="leave" zip={{ name: 'client-site.zip', size: 914 }} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Folder() {
  return (
    <svg width="56" height="44" viewBox="0 0 56 44" aria-hidden>
      <rect x="0" y="0" width="24" height="10" rx="3" fill="#6fb0f6" />
      <rect x="0" y="5" width="56" height="39" rx="6" fill="#7fb9f8" />
    </svg>
  )
}
