'use client'
// The big Snow preview: snow falling in full on a Mac desktop (windows and a Dock you can drag) or on StackD components
// you can drag. Every window, the Dock and each component is a data-snow surface: the snow settles on it, goes with it
// when you drag it, and slides off when you shake it.
import { useRef, useState } from 'react'
import { SnowLayer } from './kit/snow-layer'
import { Bot } from './kit/bot'
import { StatCard } from './kit/stat-card'

export type SnowMode = 'mac' | 'web'

// placed at a share of the box (fx, fy from 0 to 1, so it spreads out whatever size the box has when it opens);
// once dragged it moves in px
// ax: which point of it sits at fx (0 its left edge, 0.5 its middle, 1 its right edge)
function Drag({ fx, fy, ax = 0, children, z = 1 }: { fx: number; fy: number; ax?: number; children: React.ReactNode; z?: number }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const d = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  return (
    <div
      data-snow
      className="absolute cursor-grab touch-none select-none active:cursor-grabbing"
      style={{ left: pos ? pos.x : `${fx * 100}%`, top: pos ? pos.y : `${fy * 100}%`, transform: pos ? undefined : `translateX(${-ax * 100}%)`, zIndex: z }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, input, a')) return
        const el = e.currentTarget
        const b = el.getBoundingClientRect(), o = el.parentElement!.getBoundingClientRect()
        d.current = { px: e.clientX, py: e.clientY, x: b.left - o.left, y: b.top - o.top }
        el.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => { const s = d.current; if (s) setPos({ x: s.x + e.clientX - s.px, y: s.y + e.clientY - s.py }) }}
      onPointerUp={() => { d.current = null }}
    >
      {children}
    </div>
  )
}

// a Mac-like window: traffic lights, a title, some content
function Win({ title, w, dark = false, children }: { title: string; w: number; dark?: boolean; children: React.ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-[10px] shadow-[0_18px_40px_rgba(0,0,0,.35)] ring-1 ${dark ? 'bg-[#1E1D1B] ring-white/10' : 'bg-white ring-black/10'}`} style={{ width: w }}>
      <div className={`flex h-7 items-center gap-1.5 px-2.5 ${dark ? 'bg-[#2A2926]' : 'bg-[#F2F1EF]'}`}>
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className={`ml-2 text-[11px] font-medium ${dark ? 'text-white/60' : 'text-black/50'}`}>{title}</span>
      </div>
      {children}
    </div>
  )
}

const WEEK = [12, 18, 15, 24, 21, 30, 27].map((value, i) => ({ label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], value }))
const line = (w: string, dark = false) => <div className={`h-2 rounded-full ${dark ? 'bg-white/10' : 'bg-black/[.07]'}`} style={{ width: w }} />

function Desktop() {
  return (
    <>
      {/* the menu bar */}
      <div className="absolute inset-x-0 top-0 z-[5] flex h-6 items-center justify-between bg-black/25 px-3 text-[11px] text-white/90 backdrop-blur">
        <div className="flex items-center gap-3"><span className="font-semibold">Finder</span><span>File</span><span>Edit</span><span>View</span></div>
        <div className="flex items-center gap-3"><span aria-hidden>❄</span><span>Fri 18:24</span></div>
      </div>
      <Drag fx={0.05} fy={0.13} z={2}>
        <Win title="Notes" w={230}>
          <div className="space-y-2 p-3">
            <p className="text-[12px] font-semibold text-black/80">Christmas list</p>
            {line('80%')}{line('62%')}{line('70%')}{line('45%')}
          </div>
        </Win>
      </Drag>
      <Drag fx={0.95} ax={1} fy={0.17} z={3}>
        <Win title="Photos" w={250}>
          <div className="grid grid-cols-3 gap-1.5 p-2.5">
            {['#C9B8FF', '#BE9344', '#6C8544', '#901919', '#E9E8E5', '#141310'].map((c) => <div key={c} className="aspect-square rounded-[6px]" style={{ background: c }} />)}
          </div>
        </Win>
      </Drag>
      <Drag fx={0.38} ax={0.5} fy={0.52} z={4}>
        <Win title="Music" w={200} dark>
          <div className="flex items-center gap-3 p-3">
            <div className="h-10 w-10 rounded-[6px] bg-gradient-to-br from-[#901919] to-[#BE9344]" />
            <div className="space-y-1.5">{line('90px', true)}{line('60px', true)}</div>
          </div>
        </Win>
      </Drag>
      {/* the Dock */}
      <Drag fx={0.5} ax={0.5} fy={0.85} z={6}>
        <div className="flex gap-2 rounded-[16px] bg-white/25 p-2 ring-1 ring-white/30 backdrop-blur">
          {['#141310', '#FFFFFF', '#C9B8FF', '#BE9344', '#6C8544', '#901919'].map((c) => <div key={c} className="h-8 w-8 rounded-[9px] shadow-sm" style={{ background: c }} />)}
        </div>
      </Drag>
    </>
  )
}

function Components() {
  return (
    <>
      <Drag fx={0.07} fy={0.12} z={2}>
        <div className="grid h-[150px] w-[150px] place-items-center rounded-[28px] bg-white shadow-[0_20px_50px_rgba(0,0,0,.35)]"><Bot size={90} shape="hexagon" eyes="tall" /></div>
      </Drag>
      <Drag fx={0.93} ax={1} fy={0.15} z={3}>
        <div className="w-[240px] rounded-[24px] bg-white shadow-[0_20px_50px_rgba(0,0,0,.35)]"><StatCard label="Visitors" data={WEEK} /></div>
      </Drag>
      <Drag fx={0.08} fy={0.64} z={4}>
        <div className="flex items-center gap-3 rounded-[16px] bg-white px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,.35)]">
          <Bot size={30} shape="hexagon" eyes="tall" />
          <div><p className="text-[13px] font-semibold text-ink">Let it snow</p><p className="text-[11px] text-fg-muted">Drag me, then shake me</p></div>
        </div>
      </Drag>
      <Drag fx={0.92} ax={1} fy={0.7} z={5}>
        <span className="block rounded-full bg-white px-4 py-2 text-[12.5px] font-medium text-ink shadow-[0_10px_30px_rgba(0,0,0,.3)]">Merry everything</span>
      </Drag>
    </>
  )
}

export function SnowPreview({ mode, falling, clear }: { mode: SnowMode; falling: boolean; clear: number }) {
  return (
    <div
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-[18px]"
      style={{ background: mode === 'mac' ? 'linear-gradient(165deg, #222A3A 0%, #4B5468 55%, #8E8A8C 100%)' : '#1B1A17' }}
    >
      {mode === "mac" ? <Desktop /> : <Components />}
      <SnowLayer key={`snow-${mode}`} contained amount={170} depth={14} build={2} falling={falling} clear={clear} />
      <p className="pointer-events-none absolute bottom-2 left-3 z-[61] text-[11px] text-white/50">Drag {mode === 'mac' ? 'the windows' : 'the cards'}. Shake one to throw its snow off.</p>
    </div>
  )
}
