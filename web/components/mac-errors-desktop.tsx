'use client'

import { useEffect, useRef, useState } from 'react'
import { PulsePill, type PulseEvent } from './kit/pulse-pill'
import { Wallpaper } from './mac-wallpaper'

// A loop of 26 s: calm beats, a new TypeError at 1.5 s, a spike on POST /api/orders at 10 s, all clear at 19 s
// (the line goes steady and green), then calm again. The Pulse pill's tile and the StackD Errors preview play it.
const LOOP = 26
const STEPS: { at: number; until: number; event: PulseEvent }[] = [
  { at: 1.5, until: 7, event: { kind: 'new', count: 1, title: 'TypeError', detail: 'checkout.tsx in CartTotal', project: 'web' } },
  { at: 10, until: 15.5, event: { kind: 'spike', rate: 48, times: 16, title: 'PrismaClientKnownRequestError', detail: 'orders/route.ts in POST', project: 'api' } },
  { at: 19, until: 24.5, event: { kind: 'clear', today: 1 } },
]

export function useErrorsDemo() {
  const [t0] = useState(() => Date.now())
  const [now, setNow] = useState(t0)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const s = ((now - t0) / 1000) % LOOP
  const lap = Math.floor((now - t0) / 1000 / LOOP)
  let i = -1
  STEPS.forEach((st, n) => { if (s >= st.at) i = n })
  const step = i >= 0 ? STEPS[i] : undefined
  return {
    event: step?.event,
    eventKey: step ? `${lap}-${i}` : undefined,
    open: !!step && s < step.until,
    mood: (i === 2 ? 'clear' : 'beating') as 'clear' | 'beating',
  }
}

export function ErrorsDemo() {
  const d = useErrorsDemo()
  return <PulsePill rate={1} event={d.event} eventKey={d.eventKey} open={d.open} mood={d.mood} />
}

// The StackD Errors app as it looks: the pill in the menu bar, opening over it. 960×600, scaled.
const W = 960
const H = 600

export function MacErrorsDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const d = useErrorsDemo()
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
          <Wallpaper app="errors" />
          <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-[18px] bg-black/20 px-4 text-[13px] backdrop-blur-xl">
            <b>Code</b><span>File</span><span>Edit</span><span>View</span>
            <span className="ml-auto flex items-center gap-3.5"><span className="w-[60px]" /><span>Sun 13 Dec 9:41</span></span>
          </div>

          {/* an editor, behind, on the line that threw */}
          <div className="absolute left-[90px] top-[110px] h-[400px] w-[560px] overflow-hidden rounded-[11px] bg-[#1e1e1e] shadow-[0_24px_60px_-12px_rgba(0,0,0,.6)]">
            <div className="flex h-[30px] items-center gap-[7px] bg-[#2a2a2a] px-3 text-[11px] text-white/50">
              <i className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" /><i className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" /><i className="h-[11px] w-[11px] rounded-full bg-[#28c840]" /><span className="mx-auto">checkout.tsx — shop</span>
            </div>
            <pre className="p-4 font-mono text-[12px] leading-[1.7] text-[#9a9a9a]">
              <span className="text-[#c792ea]">export function</span> <span className="text-[#82aaff]">CartTotal</span>({'{ cart }'}) {'{\n'}
              {'  '}<span className="text-[#c792ea]">const</span> coupon = cart.coupon{'\n'}
              <span className="underline decoration-[#ff453a] decoration-wavy underline-offset-4">{'  const id = coupon.id'}</span>{'\n'}
              {'  '}<span className="text-[#c792ea]">return</span> {'<Total value={cart.total} coupon={id} />\n}'}
            </pre>
          </div>

          {/* the pill sits in the menu bar, left of the clock, and opens from its top right corner */}
          <div className="absolute right-[124px] top-[7px] z-20">
            <PulsePill rate={1} event={d.event} eventKey={d.eventKey} open={d.open} mood={d.mood} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
