'use client'
// The hero's cards: StackD's components in a row, in real 3D on white.
// The card in the middle faces you, big; the others stand turned to either side, each tucked behind the next,
// narrowing toward the edges. It drifts slowly on its own; drag to move it, press the middle card to open its page,
// press a side card to bring it to the middle. Positions are written straight to the cards every frame.
import { useEffect, useRef } from 'react'

const CARDS: [string, string][] = [
  ['lava-lines', 'Lava lines'], ['bot', 'Bot'], ['hex-dashboard', 'Hex dashboard'], ['chrome-word', 'Chrome word'],
  ['snow-layer', 'Snow'], ['bot-paywall', 'Bot paywall'], ['dotted-globe', 'Dotted globe'], ['bot-cookies', 'Bot cookies'],
  ['radial-menu', 'Radial menu'], ['record-flow', 'Record flow'], ['bot-avatar', 'Bot avatar'], ['iron-filings', 'Iron filings'],
  ['jelly-folder', 'Jelly folder'], ['pixel-promo', 'Pixel promo'], ['bot-chat', 'Bot chat'], ['split-flap', 'Split flap'],
  ['rotary-dial', 'Rotary dial'], ['world-clock', 'World clock'],
]
// cards shown on each side: fewer on a phone, where the one in front takes most of the width

export function HeroFlow({ width }: { width: number }) {
  const row = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLAnchorElement | null)[]>([])
  const n = CARDS.length
  // the card in front: a little more than a quarter of the width, never huge; on a phone about half of it
  const narrow = width < 640
  const cw = Math.round(narrow ? Math.min(220, width * 0.5) : Math.max(150, Math.min(300, width * 0.26)))
  const SIDE = narrow ? 4 : 8
  const height = Math.round(cw * 1.12)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const st = { pos: 0, target: 0, drag: null as null | { x: number; pos: number; moved: boolean }, last: performance.now(), idle: 0, raf: 0, wake: 0, seen: true }
    const wrap = (d: number) => ((((d + n / 2) % n) + n) % n) - n / 2 // the shortest way round the ring

    const place = () => {
      for (let i = 0; i < n; i++) {
        const el = cards.current[i]
        if (!el) continue
        const d = wrap(i - st.pos), a = Math.abs(d)
        if (a > SIDE + 0.5) { el.style.visibility = 'hidden'; continue }
        el.style.visibility = 'visible'
        const near = Math.min(a, 1)
        // in front: flat and big; to the sides: turned, smaller, closer together the further out
        const x = Math.sign(d) * (near * cw * 0.62 + Math.max(0, a - 1) * cw * 0.2 * (1 - Math.min(1, (a - 1) / 14)))
        const rot = -Math.sign(d) * near * 58
        const scale = 1 - near * 0.2 - Math.max(0, a - 1) * 0.035
        el.style.transform = `translateX(${x}px) rotateY(${rot}deg) scale(${scale})`
        el.style.zIndex = String(100 - Math.round(a * 10))
        el.style.opacity = String(Math.max(0, Math.min(1, (SIDE + 0.5 - a) / 1.5)))
        el.style.filter = a < 0.5 ? 'none' : `brightness(${1 - Math.min(0.12, a * 0.02)})`
      }
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now
      if (!st.drag) {
        st.idle += dt
        st.pos += (st.target - st.pos) * (1 - Math.pow(0.0015, dt))
      }
      place()
      // settled and nobody dragging: sleep until the next step (no drawing every frame for nothing)
      const settled = !st.drag && Math.abs(st.target - st.pos) < 0.0015
      if (settled) { st.pos = st.target; place(); st.raf = 0; clearTimeout(st.wake); if (st.seen && !still) st.wake = window.setTimeout(wake, Math.max(0, 3200 - st.idle * 1000)); return }
      st.raf = st.seen ? requestAnimationFrame(frame) : 0
    }
    // the next card comes to the middle
    const wake = () => { st.idle = 0; st.target = Math.round(st.target) + 1; go() }
    const go = () => { clearTimeout(st.wake); if (!st.raf && st.seen) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) } }
    const io = new IntersectionObserver(([e]) => { st.seen = e.isIntersecting; if (st.seen) go(); else clearTimeout(st.wake) })
    if (row.current) io.observe(row.current)

    const el = row.current!
    const down = (e: PointerEvent) => { st.drag = { x: e.clientX, pos: st.pos, moved: false }; el.setPointerCapture(e.pointerId); go() }
    const move = (e: PointerEvent) => {
      const d = st.drag
      if (!d) return
      const dx = e.clientX - d.x
      if (Math.abs(dx) > 4) d.moved = true
      st.pos = d.pos - dx / (cw * 0.35)
    }
    const up = () => { if (!st.drag) return; st.target = Math.round(st.pos); st.idle = 0; setTimeout(() => { st.drag = null; go() }, 0) }
    // a click after a drag isn't a click
    const click = (e: MouseEvent) => {
      if (st.drag?.moved) { e.preventDefault(); return }
      const a = (e.target as HTMLElement).closest('a')
      const i = cards.current.indexOf(a as HTMLAnchorElement)
      if (i >= 0 && Math.abs(wrap(i - st.pos)) > 0.5) { e.preventDefault(); st.target = st.pos + wrap(i - st.pos); st.idle = 0; go() }
    }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', click, true)
    place(); go()
    return () => {
      cancelAnimationFrame(st.raf); clearTimeout(st.wake); io.disconnect()
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', click, true)
    }
  }, [cw, n, SIDE])

  return (
    <div ref={row} className="relative mx-auto cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ width, height, perspective: cw * 4.2 }}>
      {CARDS.map(([name, title], i) => (
        <a
          key={name}
          ref={(el) => { cards.current[i] = el }}
          href={`/components/${name}`}
          draggable={false}
          aria-label={title}
          className="absolute top-0 block overflow-hidden bg-card shadow-[0_18px_40px_rgba(20,19,16,0.14)] ring-1 ring-black/[.06] will-change-transform"
          style={{ left: (width - cw) / 2, width: cw, height, borderRadius: cw * 0.16 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/hero/${name}.webp`} alt="" draggable={false} className="h-full w-full object-cover" />
        </a>
      ))}
    </div>
  )
}
