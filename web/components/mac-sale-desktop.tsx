'use client'

import { useEffect, useRef, useState } from 'react'
import { SaleCard } from './kit/sale-card'

// A €59 sale, then a €7 one, on a loop: the Sale card's tile and the StackD Sale app's preview both play it.
const SALES = [
  { amount: 59, product: 'StackD Pro · Polar', from: 'from Spain', today: 184, hour: 9 },
  { amount: 7, product: 'Focus timer · Stripe', from: 'from the US', today: 191, hour: 9 },
]
const HOURS = [0, 0, 0, 0, 0, 0, 59, 0, 66, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
const STEP = 8 // seconds per sale: about 6 on screen, then it folds up

export function useSaleDemo() {
  const [t0] = useState(() => Date.now())
  const [now, setNow] = useState(t0)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const s = (now - t0) / 1000
  const n = Math.floor(s / STEP)
  const sale = SALES[n % SALES.length]
  const hours = HOURS.map((v, i) => (i === sale.hour ? v + (n % SALES.length === 0 ? 59 : 66) : v))
  return { key: n, sale, hours, open: s - n * STEP < 6.2 }
}

export function SaleDemo({ tilt = true }: { tilt?: boolean }) {
  const d = useSaleDemo()
  return <SaleCard key={d.key} business="StackD" amount={d.sale.amount} product={d.sale.product} from={d.sale.from} today={d.sale.today} hours={d.hours} hour={d.sale.hour} open={d.open} tilt={tilt} />
}

// The StackD Sale app as it looks: today's total in the menu bar, the card hanging under it. 960×600, scaled.
const W = 960
const H = 600

export function MacSaleDesktop() {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const d = useSaleDemo()
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // the menu bar's total moves on once the card has gone back up
  const total = d.open ? d.sale.today - d.sale.amount : d.sale.today

  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: `${W} / ${H}` }}>
      {k ? (
        <div className="absolute left-0 top-0 origin-top-left select-none text-white" style={{ width: W, height: H, transform: `scale(${k})`, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_100%,#9fb7c9_0%,#5d6f8a_40%,#2a3450_75%,#1a2036_100%)]" />
          <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-[18px] bg-black/20 px-4 text-[13px] backdrop-blur-xl">
            <b>Safari</b><span>File</span><span>Edit</span><span>View</span>
            <span className="ml-auto flex items-center gap-3.5"><b className="tabular-nums">€{total}</b><span>Sat 12 Dec 9:41</span></span>
          </div>
          <div className="absolute left-[90px] top-[110px] h-[400px] w-[560px] overflow-hidden rounded-[11px] bg-[#f4f4f2] shadow-[0_24px_60px_-12px_rgba(0,0,0,.6)]">
            <div className="flex h-[30px] items-center gap-[7px] bg-[#e6e6e3] px-3 text-[11px] text-black/50">
              <i className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" /><i className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" /><i className="h-[11px] w-[11px] rounded-full bg-[#28c840]" /><span className="mx-auto">stackd.codes</span>
            </div>
            <div className="p-8 text-[#141310]"><div className="text-[40px] font-medium tracking-[-0.03em]">StackD Pro</div><div className="mt-2 text-[15px] text-black/50">Every component and every Mac app. €59 / year.</div></div>
          </div>
          <div className="absolute right-[150px] top-[44px] z-20">
            <SaleCard key={d.key} business="StackD" amount={d.sale.amount} product={d.sale.product} from={d.sale.from} today={d.sale.today} hours={d.hours} hour={d.sale.hour} open={d.open} tilt={false} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
