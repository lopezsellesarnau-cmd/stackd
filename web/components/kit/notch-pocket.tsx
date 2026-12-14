'use client'

import { useEffect, useRef } from 'react'

// Notch pocket: a black pocket that hangs from the top of the screen like the notch. Drag a folder close and it
// opens with an open zipper ("Drop to zip …"); pack it and it grows into a card: the zipper closes across under
// the notch with rainbow teeth and a pull tab that swings, a bar shows what the folder weighs and what goes in,
// the files going in as rows and what's left out as chips. A live key jams the zipper (red, pulsing) until you
// choose. Then the saving, and it closes back into the notch with the result on both sides.
// It's the pocket of StackD Zip, the Mac app that zips a folder from the notch.
//
//   <NotchPocket folder="client-site" files={files} run={drop} zip={{ name: 'client-site.zip', size: 914 }} />

export type PocketFile = {
  name: string
  size: number // bytes
  dir?: boolean
  out?: string // why it stays out: 'deps', '.git', 'mac', '.env', 'gitignore'…
  key?: { kind: string; line: number; code: string; masked: string } // a live key in it: code is the line, with masked in it
}

export type NotchPocketProps = {
  folder: string
  files: PocketFile[]
  run?: number | string // change it to pack the folder (again)
  hover?: boolean // a folder is being dragged close: the pocket opens to take it
  decide?: 'leave' | 'anyway' // choose for the user after a moment (for demos)
  zip?: { name: string; size: number }
  onDecide?: (leave: boolean) => void
  onDone?: () => void
  className?: string
}

const NOTCH = { w: 186, h: 32 }
const PW = 500, PAD = 28, GAP = 24, ROW = 22, MAXROWS = 8
const CW = 580 // canvas width: the pocket and room for its glow
const RB = ['#5ee7ff', '#a78bfa', '#ff7ab6', '#ffc56b'] // the StackD rainbow
const OLIVE = '#b9d98c', RED = '#ff453a'
const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif'
const MONO = '"SF Mono", ui-monospace, Menlo, monospace'
const F = (s: number, w = 400) => `${w} ${s}px ${SANS}`
const M = (s: number, w = 400) => `${w} ${s}px ${MONO}`
const wa = (a: number) => `rgba(255,255,255,${a})`
const cl = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - (1 - cl(x)) ** 3
const pop = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x))
const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const fmt = (b: number) => (b < 1e3 ? `${b} B` : b < 1e6 ? `${(b / 1e3).toFixed(b < 1e4 ? 1 : 0)} KB` : b < 1e9 ? `${(b / 1e6).toFixed(1)} MB` : `${(b / 1e9).toFixed(1)} GB`)
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
function rainbowAt(u: number) {
  u = (((u % 1) + 1) % 1) * RB.length
  const i = Math.floor(u), f = u - i, a = hex(RB[i]), b = hex(RB[(i + 1) % RB.length])
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`
}

type Phase = 'closed' | 'scan' | 'wait' | 'zip' | 'done' | 'wings'
type Spring = { x: number; v: number }
const step = (s: Spring, to: number, dt: number) => {
  let left = dt
  while (left > 0) { const h = Math.min(left, 1 / 240); s.v += (-380 * (s.x - to) - 30 * s.v) * h; s.x += s.v * h; left -= h }
}

export function NotchPocket({ folder, files, run, hover = false, decide, zip, onDecide, onDone, className }: NotchPocketProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const props = useRef({ folder, files, hover, decide, zip, onDecide, onDone })
  props.current = { folder, files, hover, decide, zip, onDecide, onDone }
  const S = useRef({
    phase: 'closed' as Phase, t: 0, clock: 0, rev: 0, z: 0, teeth: 0, sz: 0, leave: null as boolean | null, decidedAt: 0,
    tab: { a: 0, w: 0 }, shPrev: 0, w: { x: NOTCH.w, v: 0 }, h: { x: NOTCH.h, v: 0 }, btn: [] as [number[], () => void][], kick: () => {},
  })
  const firstRun = useRef(true)

  // the layout: the same gaps everywhere, and the pocket as tall as what's in it
  const kept = files.filter((f) => !f.out)
  const keyAt = files.findIndex((f) => f.key)
  const shownIn = (() => { let budget = Math.max(0, MAXROWS - kept.filter((f) => f.key).length); return kept.filter((f) => f.key || budget-- > 0) })()
  const moreIn = kept.length - shownIn.length
  const yHead = NOTCH.h + 12, yZip = yHead + 22 + GAP + 8, yBar = yZip + 8 + 22 + GAP - 6, yIn = yBar + 30 + GAP
  const yOut = yIn + 18 + Math.max(1, shownIn.length + (moreIn ? 1 : 0)) * ROW + GAP - 4
  const CH = yOut + 18 + 2 * 30 + GAP + 86 + PAD + 40 // tallest it gets, with its glow

  useEffect(() => {
    if (run === undefined) return
    if (firstRun.current && run === 0) { firstRun.current = false; return }
    firstRun.current = false
    Object.assign(S.current, { phase: 'scan', t: 0, rev: 0, z: 0, teeth: 0, leave: null, sz: files.reduce((s, f) => s + f.size, 0) })
    S.current.kick()
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { S.current.kick() }, [hover])

  useEffect(() => {
    const cv = ref.current!, g = cv.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = CW * dpr; cv.height = CH * dpr
    const ec = document.createElement('canvas'); ec.width = cv.width; ec.height = cv.height
    const eg = ec.getContext('2d')!
    const s = S.current
    let raf = 0, last = performance.now(), visible = true

    const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
    const T = (t: string, x: number, y: number, font: string, col: string, align: CanvasTextAlign = 'left') => {
      g.font = font; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'top'; g.fillText(t, x, y); return g.measureText(t).width
    }
    const width = (t: string, font: string) => { g.font = font; return g.measureText(t).width }
    const label = (t: string, x: number, y: number) => { g.letterSpacing = '0.9px'; T(t, x, y, F(9.5, 700), '#6f6f6b'); g.letterSpacing = '0px' }

    const total = () => props.current.files.reduce((a, f) => a + f.size, 0)
    const zipOf = () => {
      const p = props.current, keep = p.files.filter((f) => !f.out && !(f.key && s.leave)).reduce((a, f) => a + f.size, 0)
      return p.zip ?? { name: `${p.folder}.zip`, size: Math.round(keep * 0.35) }
    }
    const busy = () => s.phase === 'scan' || s.phase === 'wait' || s.phase === 'zip'
    const shake = () => (s.phase === 'wait' && s.t < 0.5 && !still() ? Math.sin(s.t * 50) * 5 * (1 - s.t / 0.5) : 0)

    function chips(L: number, R: number, y: number) {
      const p = props.current
      const items = p.files.map((f, i) => ({ f, i })).filter(({ f }) => f.out).map(({ f, i }) => ({ name: f.name, size: fmt(f.size), order: i, red: false }))
      if (s.leave) p.files.forEach((f) => { if (f.key) items.push({ name: f.name.split('/').pop()!, size: fmt(f.size), order: -1, red: true }) })
      const out: { name: string; size: string; order: number; red: boolean; x: number; y: number; w: number }[] = []
      let x = L, line = 0
      for (let k = 0; k < items.length; k++) {
        const it = items[k], w = width(it.name, M(11)) + width(it.size, M(10)) + 30
        if (x + w > R) { x = L; line++ }
        if (line === 2) { out.push({ name: `+${items.length - k} more`, size: '', order: it.order, red: false, x: out.at(-1) ? out.at(-1)!.x : L, y: y + 30, w: width(`+${items.length - k} more`, M(11)) + 22 }); out.splice(-2, 1); break }
        out.push({ ...it, x, y: y + line * 30, w }); x += w + 8
      }
      return out
    }

    function zipper(x0: number, x1: number, y: number, f: number, jam: boolean) {
      const stepX = 7, n = Math.floor((x1 - x0) / stepX), sx = x0 + f * (x1 - x0)
      const gap = (x: number) => { const d = x - sx; return d > 0 ? Math.min(5, d * 0.04) : 0 }
      for (const sd of [-1, 1]) {
        g.beginPath(); for (let x = x0; x <= x1; x += 4) g.lineTo(x, y + sd * (4 + gap(x)))
        g.strokeStyle = '#242424'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke()
      }
      for (let i = 0; i < n; i++) {
        const x = x0 + i * stepX + 1, d = x - sx
        g.fillStyle = jam && Math.abs(d) < 18 ? RED : d < 0 ? (s.phase === 'done' || s.phase === 'wings' ? OLIVE : rainbowAt((i / n) * 0.8 - s.clock * 0.25)) : 'rgba(150,150,145,.75)'
        rr(g, x - 0.5, i % 2 === 0 ? y - 5.5 - gap(x) : y - 0.5 + gap(x), 6, 6, 1.6); g.fill()
      }
      g.save(); g.translate(sx, y)
      const body = g.createLinearGradient(0, -8, 0, 8)
      body.addColorStop(0, jam ? '#ff9b93' : '#ffffff'); body.addColorStop(1, jam ? '#d8392e' : '#cdcdc8')
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 2
      rr(g, -12, -7.5, 24, 15, 7.5); g.fillStyle = body; g.fill(); g.shadowColor = 'transparent'
      rr(g, -6, -1, 12, 2, 1); g.fillStyle = 'rgba(0,0,0,.14)'; g.fill()
      g.translate(0, 6.5); g.rotate(s.tab.a)
      g.beginPath(); g.arc(0, 1.5, 2.2, 0, Math.PI * 2); g.strokeStyle = jam ? '#ff9b93' : '#e6e6e1'; g.lineWidth = 1.4; g.stroke()
      const pull = g.createLinearGradient(-5, 0, 5, 0)
      pull.addColorStop(0, jam ? '#ff9b93' : '#ffffff'); pull.addColorStop(1, jam ? '#d8392e' : '#c4c4bf')
      rr(g, -4.5, 3.5, 9, 17, 4.5); g.fillStyle = pull; g.fill()
      rr(g, -1.4, 13, 2.8, 4.6, 1.4); g.fillStyle = '#121212'; g.fill()
      g.restore()
    }

    // the light along the outline: strongest at the bottom, gone by the top
    function edge(x: number, w: number, h: number, r: number, col: string | null, a: number) {
      if (a <= 0.01) return
      eg.setTransform(dpr, 0, 0, dpr, 0, 0); eg.globalCompositeOperation = 'source-over'; eg.clearRect(0, 0, CW, CH)
      const p = new Path2D(); p.roundRect(x + 0.9, -10, w - 1.8, h + 9.1, [0, 0, r, r])
      let st: string | CanvasGradient = col ?? ''
      if (!col) { const cg = eg.createConicGradient(s.clock * 0.9, x + w / 2, h * 0.45); [...RB, RB[0]].forEach((c, i) => cg.addColorStop(i / RB.length, c)); st = cg }
      eg.strokeStyle = st; eg.lineWidth = 1.8; eg.stroke(p)
      eg.globalCompositeOperation = 'destination-in'
      const lg = eg.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.3, 'rgba(0,0,0,.45)'); lg.addColorStop(1, '#000')
      eg.fillStyle = lg; eg.fillRect(0, 0, CW, h + 20)
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(ec, 0, 0); g.restore()
    }

    function target(): [number, number] {
      const p = props.current
      if (!busy() && s.phase !== 'done' && p.hover) return [420, NOTCH.h + 94]
      if (s.phase === 'closed') return [NOTCH.w, NOTCH.h]
      if (s.phase === 'wings') return [NOTCH.w + 330, NOTCH.h + 6]
      const bottom = (() => { const c = chips(0, PW - 2 * PAD, yOut + 18); return c.length ? Math.max(...c.map((k) => k.y)) + 22 : yOut + 40 })()
      const yPanel = bottom + GAP
      return [PW, s.phase === 'wait' ? yPanel + 86 + PAD - 4 : s.phase === 'done' ? yPanel + 56 + PAD : bottom + PAD]
    }

    function update(real: number) {
      const p = props.current, n = p.files.length, dt = Math.min(real, 0.05)
      s.clock += real; s.t += real
      if (s.phase === 'scan') {
        const lim = s.leave === null && keyAt >= 0 ? keyAt + 1 : n
        s.rev = Math.min(lim, s.rev + dt * Math.max(6, n / 2.2) * (still() ? 4 : 1))
        if (s.rev >= lim) { if (s.leave === null && keyAt >= 0) { s.phase = 'wait'; s.t = 0 } else { s.phase = 'zip'; s.t = 0 } }
      } else if (s.phase === 'wait' && p.decide && s.t > 1.8) choose(p.decide === 'leave')
      else if (s.phase === 'zip' && s.t > 1.2) { s.phase = 'done'; s.t = 0; p.onDone?.() }
      else if (s.phase === 'done' && s.t > 3.4) { s.phase = 'wings'; s.t = 0 }
      else if (s.phase === 'wings' && s.t > 3.2) { s.phase = 'closed'; s.t = 0 }
      const zt = s.phase === 'zip' ? 0.75 + 0.25 * ease(s.t / 1.1) : s.phase === 'done' || s.phase === 'wings' ? 1 : s.phase === 'closed' ? 0 : (0.75 * s.rev) / Math.max(1, n)
      s.z += (zt - s.z) * Math.min(1, dt * 9)
      const k = Math.floor(s.z * 34)
      if (k > s.teeth) { s.teeth = k; s.tab.w += (Math.random() - 0.5) * 2.5 } else if (k < s.teeth) s.teeth = k
      const sh = shake(); s.tab.w += ((sh - s.shPrev) / Math.max(dt, 0.001)) * 0.02; s.shPrev = sh
      s.tab.w += (-90 * s.tab.a - 5 * s.tab.w) * dt; s.tab.a += s.tab.w * dt
      let out = 0
      p.files.forEach((f, i) => { if ((f.out && s.rev > i + 0.5) || (f.key && s.leave)) out += f.size })
      s.sz += (total() - out - s.sz) * Math.min(1, dt * 8)
      const [tw, th] = target()
      if (still()) { s.w.x = tw; s.h.x = th } else { step(s.w, tw, real); step(s.h, th, real) }
    }

    function choose(leave: boolean) { s.leave = leave; s.decidedAt = s.clock; s.phase = 'scan'; s.t = 0; props.current.onDecide?.(leave) }

    function draw() {
      const p = props.current
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, CW, CH); s.btn = []
      const W = s.w.x, H = Math.max(NOTCH.h, s.h.x), x = CW / 2 - W / 2 + shake(), r = Math.min(28, H / 2.4)
      const mode = s.phase === 'wait' ? RED : s.phase === 'done' || s.phase === 'wings' ? OLIVE : null
      const live = p.hover || s.phase !== 'closed'
      const pulse = s.phase === 'wait' && s.t < 3 && !still() ? 0.65 + 0.35 * Math.sin(s.t * 6) : 1
      g.save()
      if (live && H > 40) {
        g.shadowColor = mode === RED ? `rgba(255,69,58,${0.4 * pulse})` : mode === OLIVE ? 'rgba(185,217,140,.35)' : 'rgba(167,139,250,.3)'
        g.shadowBlur = 36; g.shadowOffsetY = 18
      }
      rr(g, x, -10, W, H + 10, [0, 0, r, r]); g.fillStyle = '#000'; g.fill()
      g.restore()
      g.fillStyle = '#000'
      for (const sd of [-1, 1]) { const ex = sd < 0 ? x : x + W; g.beginPath(); g.moveTo(ex, 0); g.lineTo(ex + sd * 10, 0); g.quadraticCurveTo(ex, 0, ex, 10); g.closePath(); g.fill() }
      if (live && H > NOTCH.h + 2) edge(x, W, H, r, mode, pulse * cl((H - 20) / 30))
      g.save(); g.beginPath(); g.rect(x, 0, W, H); g.clip()

      const hov = !busy() && s.phase !== 'done' && p.hover ? cl((H - 50) / 50) * (1 - cl((H - 150) / 60)) : 0
      if (hov > 0.02) {
        g.globalAlpha = hov
        zipper(CW / 2 - 160, CW / 2 + 160, NOTCH.h + 22, 0, false)
        T(`Drop to zip ${p.folder}`, CW / 2, NOTCH.h + 46, F(13.5, 600), wa(0.92), 'center')
        T('leaves out node_modules, .git and .env · checks for keys', CW / 2, NOTCH.h + 65, F(11), '#8a8a86', 'center')
        g.globalAlpha = 1
      }
      const big = busy() || s.phase === 'done' ? cl((H - 260) / 140) : 0
      if (big > 0.02) { g.globalAlpha = big; card(x, W); g.globalAlpha = 1 }
      if (s.phase === 'wings' && !p.hover) {
        const z = zipOf(), saved = total() - z.size
        g.globalAlpha = cl((s.t - 0.25) / 0.35) * (1 - cl((s.t - 2.9) / 0.3))
        T(z.name, x + 18, 9, F(12, 600), wa(0.92))
        T(`${saved >= 1e6 ? `−${fmt(saved)}` : fmt(z.size)} · copied`, x + W - 18, 9, F(12, 700), OLIVE, 'right')
        g.globalAlpha = 1
      }
      g.restore()
    }

    function card(x: number, W: number) {
      const p = props.current, L = x + PAD, R = x + W - PAD, bw = R - L, n = p.files.length, base = g.globalAlpha
      rr(g, L, yHead + 1, 9, 5, 2); g.fillStyle = '#6fb0f6'; g.fill()
      rr(g, L, yHead + 4, 19, 14, 3); g.fillStyle = '#7fb9f8'; g.fill()
      const keys = p.files.filter((f) => f.key).length
      const [st, bg, fg] = s.phase === 'wait' ? [keys === 1 ? '1 key found' : `${keys} keys found`, 'rgba(255,69,58,.18)', '#ff8a80']
        : s.phase === 'zip' ? ['zipping…', wa(0.08), wa(0.7)] : s.phase === 'done' ? ['copied', 'rgba(185,217,140,.16)', OLIVE]
        : [`checking ${Math.min(n, Math.ceil(s.rev))}/${n}`, wa(0.08), wa(0.7)]
      const pw = width(st, F(11, 600)) + 18
      rr(g, R - pw, yHead, pw, 21, 10.5); g.fillStyle = bg; g.fill(); T(st, R - 9, yHead + 4.5, F(11, 600), fg, 'right')
      T(p.folder, L + 28, yHead + 1, F(15, 600), '#fff')
      zipper(L + 12, R - 12, yZip, s.z, s.phase === 'wait')
      const tot = total()
      rr(g, L, yBar, bw, 4, 2); g.fillStyle = wa(0.08); g.fill()
      const fill = g.createLinearGradient(L, 0, L + bw, 0); RB.forEach((c, i) => fill.addColorStop(i / (RB.length - 1), c))
      rr(g, L, yBar, Math.max(4, (bw * s.sz) / Math.max(1, tot)), 4, 2); g.fillStyle = s.phase === 'done' ? OLIVE : fill; g.fill()
      T(`${fmt(tot)} folder`, L, yBar + 12, F(11), '#8a8a86')
      T(`${fmt(Math.round(s.sz))} goes in the zip`, R, yBar + 12, F(11, 600), wa(0.9), 'right')

      label('GOING IN', L, yIn)
      shownIn.forEach((f, k) => {
        const order = p.files.indexOf(f), a = cl(s.rev - order); if (a <= 0) return
        const y = yIn + 18 + k * ROW - (1 - ease(a)) * 6, gone = !!f.key && s.leave === true, hot = !!f.key && !gone
        g.globalAlpha = base * a * (gone ? 0.4 : 1)
        if (f.dir) { rr(g, L, y + 5, 13, 10, 2); g.fillStyle = '#7fb9f8'; g.fill() } else { rr(g, L + 1.5, y + 3, 10, 13, 2); g.fillStyle = hot ? '#ff8a80' : wa(0.4); g.fill() }
        const nw = T(f.name, L + 24, y + 3, M(12), hot ? '#ffd2ce' : wa(0.88))
        if (gone) { g.fillStyle = wa(0.88); g.fillRect(L + 24, y + 10, nw, 1) }
        if (hot && f.key) {
          const tag = `${f.key.kind} key`, tw = width(tag, F(10, 600)) + 12
          rr(g, L + 32 + nw, y + 3, tw, 16, 8); g.fillStyle = 'rgba(255,69,58,.18)'; g.fill(); T(tag, L + 38 + nw, y + 5.5, F(10, 600), '#ff8a80')
        }
        T(fmt(f.size), R, y + 4, M(11), '#7c7c78', 'right')
        g.globalAlpha = base
      })
      if (moreIn && s.rev >= n - 0.5) T(`+ ${moreIn} more`, L + 24, yIn + 18 + shownIn.length * ROW + 3, M(12), wa(0.45))

      label('LEFT OUT', L, yOut)
      const cs = chips(L, R, yOut + 18)
      for (const c of cs) {
        const a = c.order === -1 ? pop((s.clock - s.decidedAt) / 0.5) : pop(cl(s.rev - c.order) * 1.4 - 0.4); if (a <= 0.01) continue
        g.save(); g.translate(c.x + c.w / 2, c.y + 11); g.scale(0.7 + 0.3 * a, 0.7 + 0.3 * a); g.translate(-c.w / 2, -11)
        g.globalAlpha = base * Math.min(1, a)
        rr(g, 0, 0, c.w, 22, 11); g.fillStyle = c.red ? 'rgba(255,69,58,.14)' : wa(0.06); g.fill()
        T(c.name, 11, 4.5, M(11), c.red ? '#ff8a80' : wa(0.55)); if (c.size) T(c.size, c.w - 11, 5.5, M(10), '#6f6f6b', 'right')
        g.restore()
      }
      const yPanel = (cs.length ? Math.max(...cs.map((c) => c.y)) + 22 : yOut + 40) + GAP
      const hot = p.files.find((f) => f.key)
      if (s.phase === 'wait' && hot?.key) {
        const a = pop(s.t / 0.5), k = hot.key
        g.save(); g.globalAlpha = base * a; g.translate(0, (1 - a) * 10)
        rr(g, L, yPanel, bw, 86, 12); g.fillStyle = '#2a0f0d'; g.fill(); g.strokeStyle = 'rgba(255,69,58,.45)'; g.lineWidth = 0.5; g.stroke()
        T(keys === 1 ? `Live ${k.kind} key in ${hot.name}` : `${keys} live keys`, L + 13, yPanel + 11, F(12.5, 600), '#ffd2ce')
        T(`line ${k.line}`, R - 13, yPanel + 12, F(11), '#d9a7a2', 'right')
        rr(g, L + 13, yPanel + 32, bw - 26, 21, 6); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill()
        const [before, after = ''] = k.code.split(k.masked)
        let cx = L + 22
        cx += T(`${k.line}  `, cx, yPanel + 36, M(11), '#6f6f6b'); cx += T(before, cx, yPanel + 36, M(11), wa(0.65))
        const kw = width(k.masked, M(11)); rr(g, cx - 2, yPanel + 34, kw + 4, 17, 3); g.fillStyle = 'rgba(255,69,58,.35)'; g.fill()
        cx += T(k.masked, cx, yPanel + 36, M(11), '#fff'); T(after, cx, yPanel + 36, M(11), wa(0.65))
        const lt = keys === 1 ? `Leave ${hot.name.split('/').pop()} out` : 'Leave them out'
        const w1 = width(lt, F(11.5, 600)) + 22, w2 = width('Zip anyway', F(11.5, 600)) + 22
        const b1 = [L + 13, yPanel + 60, w1, 20], b2 = [L + 19 + w1, yPanel + 60, w2, 20]
        rr(g, b1[0], b1[1], b1[2], b1[3], 10); g.fillStyle = '#fff'; g.fill(); T(lt, b1[0] + 11, b1[1] + 4, F(11.5, 600), '#000')
        rr(g, b2[0], b2[1], b2[2], b2[3], 10); g.fillStyle = wa(0.1); g.fill(); T('Zip anyway', b2[0] + 11, b2[1] + 4, F(11.5, 600), '#fff')
        g.restore()
        s.btn.push([b1, () => choose(true)], [b2, () => choose(false)])
      }
      if (s.phase === 'done') {
        const a = pop(s.t / 0.6), z = zipOf(), saved = tot - z.size
        g.globalAlpha = base * a
        T(saved >= 1e6 ? `−${fmt(saved)}` : fmt(z.size), L, yPanel + 4 + (1 - a) * 8, F(30, 800), saved >= 1e6 ? OLIVE : '#fff')
        T(`${z.name} · ${fmt(z.size)} · copied`, L, yPanel + 44, F(11), '#8a8a86')
        g.globalAlpha = base
      }
    }

    const moving = () => {
      const [tw, th] = target()
      return busy() || s.phase === 'wings' || (s.phase === 'done') || props.current.hover || Math.abs(s.w.x - tw) > 0.3 || Math.abs(s.h.x - th) > 0.3 || Math.abs(s.w.v) > 0.5
    }
    // draws only while something moves and the pocket is on screen
    const frame = (now: number) => {
      raf = 0
      update(Math.min(1.5, (now - last) / 1000)); last = now
      draw()
      if (visible && moving() && !document.hidden) raf = requestAnimationFrame(frame)
    }
    s.kick = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) s.kick() })
    io.observe(cv)
    const onVis = () => { if (!document.hidden) s.kick() }
    document.addEventListener('visibilitychange', onVis)
    const onClick = (e: MouseEvent) => {
      const b = cv.getBoundingClientRect(), k = CW / b.width, px = (e.clientX - b.left) * k, py = (e.clientY - b.top) * k
      s.btn.find(([r]) => px >= r[0] && px <= r[0] + r[2] && py >= r[1] && py <= r[1] + r[3])?.[1]()
      s.kick()
    }
    cv.addEventListener('click', onClick)
    draw(); s.kick()
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis); cv.removeEventListener('click', onClick); s.kick = () => {} }
  }, [CH, keyAt]) // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={ref} className={className} style={{ width: CW, maxWidth: '100%', aspectRatio: `${CW} / ${CH}`, display: 'block' }} aria-label={`Zipping ${folder}`} role="img" />
}
