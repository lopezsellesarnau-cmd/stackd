'use client'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent } from 'react'

// Workspace setup · StackD Kit
// An onboarding with no form and no steps: the questions sit inside the empty app, and each answer turns into the
// part it builds. The name's letters fly into the sidebar; the colour drips and spreads through the app like ink;
// the use drops its panels into the grid. Then the app grows to fill the box.

export type SetupPanel =
  | { title: string; kind: 'list'; items: [string, string?][] }
  | { title: string; kind: 'bars'; data: number[] }
  | { title: string; kind: 'checks'; items: string[]; done?: number }
  | { title: string; kind: 'number'; value: string; note?: string }
  | { title: string; kind: 'lanes'; data: [string, number, number][] }

export type SetupUse = {
  label: string
  /** The sidebar's items after Home */
  nav: string[]
  /** The main button's words */
  action: string
  /** Four panels, in the grid's order */
  panels: SetupPanel[]
}

export type SetupColor = { name: string; value: string }

const USES: SetupUse[] = [
  {
    label: 'Writing',
    nav: ['Drafts', 'Ideas', 'Published'],
    action: 'New draft',
    panels: [
      { title: 'Drafts', kind: 'list', items: [['Spring letter', '2 h'], ['Why we slow down', 'Mon'], ['Notes on paper', 'Fri']] },
      { title: 'Words this week', kind: 'bars', data: [3, 5, 2, 6, 4, 7, 5] },
      { title: 'Next up', kind: 'checks', items: ['Edit the intro', 'Find a picture', 'Send for review'], done: 1 },
      { title: 'Published', kind: 'number', value: '12', note: '3 this month' },
    ],
  },
  {
    label: 'Planning',
    nav: ['Calendar', 'Roadmap', 'Tasks'],
    action: 'New plan',
    panels: [
      { title: 'Roadmap', kind: 'lanes', data: [['Research', 0, 0.35], ['Design', 0.25, 0.7], ['Build', 0.55, 1]] },
      { title: 'This week', kind: 'bars', data: [4, 6, 5, 8, 3, 1, 0] },
      { title: 'Tasks', kind: 'checks', items: ['Book the kick-off', 'Write the brief', 'Share the dates'], done: 2 },
      { title: 'Done', kind: 'number', value: '34', note: 'of 52 tasks' },
    ],
  },
  {
    label: 'Selling',
    nav: ['Orders', 'Customers', 'Products'],
    action: 'New order',
    panels: [
      { title: 'Revenue', kind: 'bars', data: [5, 4, 6, 7, 6, 8, 9] },
      { title: 'Orders', kind: 'list', items: [['Nº 1042', '89,00'], ['Nº 1041', '129,00'], ['Nº 1040', '59,95']] },
      { title: 'Pipeline', kind: 'lanes', data: [['Leads', 0, 1], ['Talking', 0, 0.62], ['Won', 0, 0.3]] },
      { title: 'Customers', kind: 'number', value: '218', note: '+14 this week' },
    ],
  },
]

const COLORS: SetupColor[] = [
  { name: 'Night', value: '#02000D' },
  { name: 'Navy', value: '#07203F' },
  { name: 'Sand', value: '#EBDED4' },
  { name: 'Clay', value: '#D9AA90' },
  { name: 'Terracotta', value: '#A65E46' },
]

type Props = {
  uses?: SetupUse[]
  colors?: SetupColor[]
  placeholder?: string
  /** Called when the app has grown to fill the box */
  onDone?: (w: { name: string; color: SetupColor; team: string[]; use: SetupUse }) => void
  theme?: 'light' | 'dark'
  /** Plays the setup by itself, over and over (a preview, a hero): it types, picks, invites and builds */
  autoplay?: boolean
  /** The box's height (it fills its width) */
  height?: number
  className?: string
}

const EASE = 'cubic-bezier(.25,1,.5,1)' // quart out
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** Dark or light words on a colour, whichever reads */
const onColor = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return l > 0.6 ? '#111' : '#fff'
}

type Step = 'name' | 'color' | 'team' | 'use' | 'done'

const MAX_TEAM = 5
/** "ana@studio.com" → A, "Ana Ruiz" → AR */
const initials = (v: string) => {
  const words = v.split('@')[0].split(/[\s._-]+/).filter(Boolean)
  return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')).toUpperCase() || '?'
}

export function WorkspaceSetup({ uses = USES, colors = COLORS, placeholder = 'Studio North', onDone, autoplay = false, theme = 'light', height = 560, className = '' }: Props) {
  const ink = theme === 'dark' ? '#F2F0EC' : '#111'
  const paper = theme === 'dark' ? '#0B0A09' : '#FFF'
  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(900)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.offsetWidth))
    ro.observe(el)
    setW(el.offsetWidth)
    return () => ro.disconnect()
  }, [])
  const narrow = w < 640

  const [step, setStep] = useState<Step>('name')
  const [name, setName] = useState('')
  const [landed, setLanded] = useState(0) // letters of the name that have landed in the sidebar
  const [color, setColor] = useState<SetupColor | null>(null)
  const [use, setUse] = useState<SetupUse | null>(null)
  const [team, setTeam] = useState<string[]>([])
  const [arrived, setArrived] = useState(0) // avatars that have landed in the stack
  const [mate, setMate] = useState('')
  const mateInput = useRef<HTMLInputElement>(null)
  const stack = useRef<HTMLSpanElement>(null)
  const toss = useRef<DOMRect | null>(null) // where the next avatar is thrown from
  const [busy, setBusy] = useState(false)
  const [sel, setSel] = useState<number | null>(null) // the colour or use chosen, before Enter confirms it
  const ask = useRef<HTMLDivElement>(null)
  // a new question: nothing chosen yet, and the keys go to it
  useEffect(() => {
    setSel(null)
    // (not when it plays by itself: it would take the page's focus, and open the keyboard on a phone)
    if (autoplay) return
    if (step === 'color' || step === 'use') ask.current?.focus({ preventScroll: true })
    if (step === 'team') mateInput.current?.focus({ preventScroll: true })
  }, [step])
  const [say, setSay] = useState('')
  const typed = useRef<HTMLSpanElement>(null)
  const slot = useRef<HTMLSpanElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const swatches = useRef(new Map<string, HTMLButtonElement>())

  useEffect(() => { if (!autoplay) input.current?.focus({ preventScroll: true }) }, [autoplay])

  // ── 1. The name: the typed letters lift off and fly into the sidebar
  const submitName = () => {
    const n = name.trim()
    if (busy) return
    if (!n) {
      input.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 360 })
      return
    }
    setName(n)
    setSay(`Workspace named ${n}`)
    const r = root.current, L = layer.current, from = typed.current, to = slot.current
    if (reduced() || !r || !L || !from || !to) {
      setLanded(n.length)
      setStep('color')
      return
    }
    setBusy(true)
    const o = r.getBoundingClientRect()
    const k = o.width / r.offsetWidth // if the box itself is scaled
    const local = (b: DOMRect) => ({ x: (b.left - o.left) / k, y: (b.top - o.top) / k, w: b.width / k, h: b.height / k })
    const src = Array.from(from.querySelectorAll<HTMLSpanElement>('[data-ch]'))
    const dst = Array.from(to.querySelectorAll<HTMLSpanElement>('[data-ch]'))
    const fs = parseFloat(getComputedStyle(from).fontSize)
    let left = src.length
    src.forEach((s, i) => {
      const a = local(s.getBoundingClientRect())
      const b = local(dst[i].getBoundingClientRect())
      const c = document.createElement('span')
      c.textContent = s.textContent
      Object.assign(c.style, { position: 'absolute', left: `${a.x}px`, top: `${a.y}px`, fontSize: `${fs}px`, lineHeight: `${a.h}px`, fontWeight: '300', whiteSpace: 'pre', transformOrigin: '0 0', color: ink, willChange: 'transform' })
      L.appendChild(c)
      s.style.visibility = 'hidden' // (opacity would be held by its pop-in animation)
      const sc = b.h / a.h, dx = b.x - a.x, dy = b.y - a.y
      const lift = 70 + i * 5, rot = (i % 2 ? -1 : 1) * (6 + (i % 3) * 3)
      const fly = c.animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(0deg)' },
          { transform: `translate(${dx * 0.12}px, ${-lift * 0.55}px) scale(${1 - (1 - sc) * 0.15}) rotate(${rot * 0.6}deg)`, offset: 0.22 },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - lift}px) scale(${(1 + sc) / 2}) rotate(${rot}deg)`, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotate(0deg)` },
        ],
        { duration: 820, delay: i * 45, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' },
      )
      fly.finished.then(() => {
        c.remove()
        setLanded((x) => Math.max(x, i + 1))
        dst[i].animate([{ transform: 'translateY(-3px)' }, { transform: 'translateY(1px)' }, { transform: 'none' }], { duration: 260, easing: EASE })
        if (--left === 0) {
          setBusy(false)
          setStep('color')
        }
      })
    })
  }

  // ── 2. The colour: a drop falls from the swatch, splashes, and the colour spreads out through the app
  const pickColor = (c: SetupColor) => {
    if (busy || step !== 'color') return
    const f = frame.current, sw = swatches.current.get(c.name)
    setSay(`Colour ${c.name}`)
    if (reduced() || !f || !sw) {
      setColor(c)
      setStep('team')
      return
    }
    setBusy(true)
    const fr = f.getBoundingClientRect()
    const k = fr.width / f.offsetWidth // the frame is scaled down until it's done
    const s = sw.getBoundingClientRect()
    const x = (s.left + s.width / 2 - fr.left) / k
    const y0 = (s.bottom - fr.top) / k
    const y1 = y0 + 46 // where it lands: on the line under the swatches
    const drop = document.createElement('span')
    Object.assign(drop.style, { position: 'absolute', left: `${x - 4}px`, top: `${y0 - 6}px`, width: '8px', height: '10px', background: c.value, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' })
    const ring = document.createElement('span')
    const far = Math.hypot(Math.max(x, f.offsetWidth - x), Math.max(y1, f.offsetHeight - y1))
    Object.assign(ring.style, { position: 'absolute', left: `${x - far}px`, top: `${y1 - far}px`, width: `${far * 2}px`, height: `${far * 2}px`, borderRadius: '50%', background: `radial-gradient(circle, transparent 55%, color-mix(in srgb, ${c.value} 22%, transparent) 68%, transparent 71%)`, transform: 'scale(0)', pointerEvents: 'none' })
    const L = f.querySelector<HTMLDivElement>('[data-ws-ink]')!
    L.append(ring, drop)
    // the swatch gives a little as the drop leaves it
    sw.animate([{ transform: 'scaleY(1)' }, { transform: 'scale(1.06,.9)', offset: 0.4 }, { transform: 'none' }], { duration: 380, easing: EASE })
    drop
      .animate(
        [
          { transform: 'translateY(0) scale(.4,.3)' },
          { transform: 'translateY(0) scale(1,1.15)', offset: 0.3 },
          { transform: `translateY(${y1 - y0}px) scale(.8,1.35)`, offset: 0.92 },
          { transform: `translateY(${y1 - y0 + 4}px) scale(2.2,.25)` },
        ],
        { duration: 520, easing: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' },
      )
      .finished.then(() => {
        drop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(() => drop.remove())
        // each coloured part changes when the ring reaches it
        const SPEED = 1.5 // px per ms
        f.querySelectorAll<HTMLElement>('[data-ac]').forEach((el) => {
          const b = el.getBoundingClientRect()
          const d = Math.hypot((b.left + b.width / 2 - fr.left) / k - x, (b.top + b.height / 2 - fr.top) / k - y1)
          el.style.transitionDelay = `${Math.round(d / SPEED)}ms`
        })
        setColor(c)
        ring
          .animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.2 }], { duration: (far * 1.05) / SPEED, easing: 'linear', fill: 'forwards' })
          .finished.then(() => {
            ring.remove()
            f.querySelectorAll<HTMLElement>('[data-ac]').forEach((el) => { el.style.transitionDelay = '' })
            setBusy(false)
            setStep('team')
          })
      })
  }

  // ── 3. The team: each one is tossed like a coin from the field into the stack at the top
  const addMate = () => {
    if (busy || step !== 'team') return
    const v = mate.trim()
    if (!v || team.length >= MAX_TEAM) {
      setStep('use')
      return
    }
    setSay(`${v} invited`)
    // thrown from the middle of the field
    toss.current = mateInput.current?.getBoundingClientRect() ?? null
    setTeam((t) => [...t, v])
    setMate('')
    // back to the field for the next one (a tap on Invite took the focus)
    if (!autoplay) mateInput.current?.focus({ preventScroll: true })
    if (reduced()) setArrived((a) => a + 1)
  }
  useLayoutEffect(() => {
    const from = toss.current
    toss.current = null
    const r = root.current, L = layer.current, st = stack.current
    if (!from || !r || !L || !st || !team.length) return
    const mates = Array.from(st.querySelectorAll<HTMLSpanElement>('[data-mate]'))
    const to = mates[team.length - 1]
    if (!to) return
    const o = r.getBoundingClientRect()
    const k = o.width / r.offsetWidth
    const b = to.getBoundingClientRect()
    // centres: from the typed name to its place in the stack
    const S = 40 // the coin's size as it leaves the field
    const x0 = (from.left + from.width / 2 - o.left) / k, y0 = (from.top + from.height / 2 - o.top) / k
    const x1 = (b.left + b.width / 2 - o.left) / k, y1 = (b.top + b.height / 2 - o.top) / k
    const sc = b.width / k / S
    const dx = x1 - x0, dy = y1 - y0
    const peak = Math.min(0, dy) - 56 // the top of its arc, above where it lands
    // the coin moves sideways at an even pace (outer) while it rises, slows at the top and drops (inner):
    // it leaves the field the moment it's thrown, no pause where it starts
    const outer = document.createElement('span')
    Object.assign(outer.style, { position: 'absolute', left: `${x0 - S / 2}px`, top: `${y0 - S / 2}px`, width: `${S}px`, height: `${S}px`, zIndex: '1' })
    const coin = to.cloneNode(true) as HTMLSpanElement
    Object.assign(coin.style, { position: 'absolute', inset: '0', width: `${S}px`, height: `${S}px`, margin: '0', fontSize: `${9 / sc}px`, visibility: 'visible', boxShadow: 'none' })
    outer.appendChild(coin)
    L.appendChild(outer)
    const T = 640
    outer.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: T, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' })
    outer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, fill: 'backwards' })
    coin
      .animate(
        [
          { transform: 'perspective(500px) translateY(0) scale(.75) rotateY(0deg)', easing: 'cubic-bezier(.2,.75,.4,1)' },
          { transform: `perspective(500px) translateY(${peak}px) scale(${(0.75 + sc) / 2 + 0.1}) rotateY(380deg)`, offset: 0.55, easing: 'cubic-bezier(.55,0,.8,.45)' },
          { transform: `perspective(500px) translateY(${dy}px) scale(${sc}) rotateY(720deg)` },
        ],
        { duration: T, fill: 'forwards' },
      )
      .finished.then(() => {
        outer.remove()
        setArrived((a) => Math.max(a, team.length))
        // it settles with a wobble, and the ones before it make room
        to.animate([{ transform: 'rotate(-16deg) scale(1.12)' }, { transform: 'rotate(9deg) scale(.96)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 520, easing: EASE })
        mates.slice(0, -1).reverse().forEach((m, i) => {
          m.animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 360, delay: i * 50, easing: EASE })
        })
      })
  }, [team.length])

  // ── 4. The use: its panels drop into the grid and its items into the sidebar; then the app grows
  const pickUse = (u: SetupUse) => {
    if (busy || step !== 'use') return
    setUse(u)
    setSay(`For ${u.label}. Your workspace is ready.`)
    setBusy(true)
    const wait = reduced() ? 0 : 4 * 110 + 900 + 350
    setTimeout(() => {
      setStep('done')
      setBusy(false)
    }, wait)
  }
  const done = step === 'done'
  const fired = useRef(false)
  useEffect(() => {
    if (!done || fired.current || !color || !use) return
    fired.current = true
    const t = setTimeout(() => onDone?.({ name, color, team, use }), reduced() ? 0 : 900)
    return () => clearTimeout(t)
  }, [done, color, use, name, team, onDone])

  // ── Autoplay: one move at a time, each chosen from where it is now (so it uses the same steps as a person)
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!autoplay || busy || reduced()) return
    const SCRIPT = [
      { name: 'Studio North', color: 4, team: ['Ana Ruiz', 'Leo'], use: 1 },
      { name: 'Field Notes', color: 1, team: ['Mia Chen', 'Sam'], use: 0 },
      { name: 'Corner Shop', color: 3, team: ['Noor', 'Jon Park'], use: 2 },
    ][round % 3]
    const later = (ms: number, f: () => void) => {
      const id = setTimeout(f, ms)
      return () => clearTimeout(id)
    }
    if (step === 'name') {
      if (name === SCRIPT.name) return later(550, submitName)
      return later(name ? 85 : 1100, () => setName(SCRIPT.name.slice(0, name.length + 1)))
    }
    if (step === 'color') {
      const to = Math.min(SCRIPT.color, colors.length - 1)
      if (sel === to) return later(650, () => pickColor(colors[to]))
      return later(sel === null ? 700 : 240, () => setSel((v) => (v === null ? 0 : v + 1)))
    }
    if (step === 'team') {
      if (arrived < team.length) return // a coin is in the air
      const next = SCRIPT.team[team.length]
      if (!next) return later(700, addMate) // nobody else: on to the use
      if (mate === next) return later(320, addMate)
      return later(mate ? 70 : 500, () => setMate(next.slice(0, mate.length + 1)))
    }
    if (step === 'use') {
      const to = Math.min(SCRIPT.use, uses.length - 1)
      if (sel === to) return later(600, () => pickUse(uses[to]))
      return later(sel === null ? 650 : 360, () => setSel((v) => (v === null ? 0 : v + 1)))
    }
    // done: rest on the finished app, then start again with another workspace
    return later(3600, () => {
      fired.current = false
      setLanded(0)
      setColor(null)
      setUse(null)
      setTeam([])
      setArrived(0)
      setMate('')
      setName('')
      setStep('name')
      setRound((r) => r + 1)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, busy, step, name, sel, mate, team.length, arrived, round])

  const line = `color-mix(in srgb, ${ink} 12%, transparent)`
  const ghost = `color-mix(in srgb, ${ink} 7%, ${paper})`
  const ac = color?.value ?? `color-mix(in srgb, ${ink} 16%, ${paper})`
  const acInk = color ? onColor(color.value) : 'transparent'
  const fade: CSSProperties = { transition: `background-color 360ms ${EASE}, color 360ms ${EASE}, border-color 360ms ${EASE}` }
  const sideW = 176
  const nav = use?.nav ?? [null, null, null]
  // Enter confirms the step (on a chosen button too: its click would only choose it again); arrows move the choice
  const onKey = (e: RKeyboardEvent) => {
    // (the name and the team are fields: their own form takes Enter)
    if (busy || step === 'name' || step === 'team' || step === 'done') return
    const n = step === 'color' ? colors.length : uses.length
    if (e.key === 'Enter') {
      e.preventDefault()
      const i = sel ?? -1
      if (i < 0) return nudge()
      if (step === 'color') pickColor(colors[i])
      else pickUse(uses[i])
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      setSel((v) => (v === null ? 0 : (v + 1) % n))
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      setSel((v) => (v === null ? n - 1 : (v - 1 + n) % n))
    }
  }
  // Enter with nothing chosen: the hint shakes
  const hint = useRef<HTMLButtonElement>(null)
  const nudge = () => hint.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 300 })
  const enter = (go: () => unknown, words = 'Press Enter', phone = words) => {
    const ready = step === 'name' ? !!name.trim() : step === 'team' ? true : sel !== null
    return (
      <button
        ref={hint}
        type="button"
        onClick={() => (ready ? go() : step === 'name' ? submitName() : nudge())}
        className={`${label} flex items-center gap-2 transition-[background-color,color,opacity] duration-300 ${narrow ? 'mt-auto h-12 w-full justify-center text-[11px]' : 'h-7 px-3'}`}
        style={{ background: ready ? ink : 'transparent', color: ready ? paper : ink, opacity: ready ? 1 : 0.45, boxShadow: ready ? 'none' : `inset 0 0 0 1px ${line}` }}
      >
        {narrow ? phone : <>{words} <span aria-hidden>↵</span></>}
      </button>
    )
  }
  const avatar = (
    <span data-ac className="flex h-6 w-6 items-center justify-center rounded-full text-[11px]" style={{ ...fade, background: ac, color: acInk }}>
      {landed && color ? name[0].toUpperCase() : ''}
    </span>
  )
  const label = 'font-mono text-[10px] uppercase tracking-[0.12em]'

  // ── The parts, shared by both layouts (wide: a sidebar app; narrow: a phone app with a tab bar)
  const logo = <span data-ac className="h-[18px] w-[18px] shrink-0" style={{ ...fade, background: ac }} />
  const nameSlot = (
    <span ref={slot} className={`relative min-w-0 truncate leading-6 ${narrow ? 'text-[16px]' : 'text-[15px]'}`} aria-label={name || undefined}>
      {name ? (
        name.split('').map((ch, i) => (
          <span key={i} data-ch className="inline-block whitespace-pre" style={{ opacity: i < landed ? 1 : 0 }}>{ch}</span>
        ))
      ) : (
        <span className="block h-[7px] w-16" style={{ background: ghost }} />
      )}
    </span>
  )
  const teamStack = (
    <span className="flex items-center">
      {/* the team: avatars stacked, each a little over the last */}
      <span ref={stack} className="flex items-center" aria-label={team.length ? `Team: ${team.join(', ')}` : undefined}>
        {team.map((t, i) => (
          <span
            key={i}
            data-mate
            title={t}
            className="flex h-[26px] w-[26px] items-center justify-center rounded-full font-mono text-[9px] tracking-[0.02em]"
            style={{
              marginLeft: i ? -7 : 0,
              zIndex: i,
              background: i % 2 ? `color-mix(in srgb, ${ac} 30%, ${paper})` : ink,
              color: i % 2 ? ink : paper,
              boxShadow: `0 0 0 2px ${paper}`,
              visibility: i < arrived ? 'visible' : 'hidden',
            }}
          >
            {initials(t)}
          </span>
        ))}
      </span>
      {!team.length && (step === 'name' || step === 'color' || step === 'team')
        ? [0, 1].map((i) => <span key={i} className="h-[26px] w-[26px] rounded-full" style={{ marginLeft: i ? -7 : 0, outline: `1px dashed ${line}`, outlineOffset: -1, background: paper }} />)
        : null}
    </span>
  )
  const action = (
    <span data-ac className="flex h-8 shrink-0 items-center px-3.5 text-[11px] uppercase tracking-[0.08em]" style={{ ...fade, background: ac, color: acInk, minWidth: 92 }}>
      {use ? <span key={use.action} className="ws-a" style={{ animation: `ws-in 360ms ${EASE} 200ms both` }}>{use.action}</span> : null}
    </span>
  )
  const grid = (
    <div className="grid min-h-0 flex-1" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: narrow ? 8 : 10 }}>
      {[0, 1, 2, 3].map((i) => {
        const p = use?.panels[i]
        return (
          <div key={i} className="relative min-h-0" style={{ outline: `1px dashed ${line}`, outlineOffset: -1 }}>
            {p ? (
              <section
                className={`ws-a absolute inset-0 flex flex-col overflow-hidden ${narrow ? 'p-3' : 'p-3.5'}`}
                style={{
                  background: paper,
                  boxShadow: `inset 0 0 0 1px ${line}`,
                  transformOrigin: '50% 100%',
                  ['--from' as string]: `${-(height * 0.75 + i * 40)}px`,
                  ['--rot' as string]: `${[-2.5, 2, 1.5, -2][i]}deg`,
                  animation: `ws-drop 900ms cubic-bezier(.4,0,.6,1) ${i * 110}ms both`,
                }}
              >
                <span className={`${label} opacity-55`}>{p.title}</span>
                <PanelBody p={p} ac={ac} line={line} fade={fade} small={narrow} />
              </section>
            ) : null}
          </div>
        )
      })}
    </div>
  )

  // ── The question for this step (wide: centred over the empty grid; narrow: in a sheet at the bottom)
  const big = narrow ? 'text-[30px]' : 'text-[44px]'
  const align = narrow ? 'text-left' : 'text-center'
  const question =
    step === 'name' ? (
      <>
        <span className={`${label} opacity-55`}>01 / 04 · Name your workspace</span>
        <form
          className={`relative w-full ${narrow ? '' : 'max-w-[420px]'}`}
          onSubmit={(e) => {
            e.preventDefault()
            submitName()
          }}
        >
          {/* the letters you see are these spans (they're the ones that fly); the field under them keeps the caret */}
          <span ref={typed} aria-hidden className={`pointer-events-none absolute inset-0 flex items-center whitespace-pre font-light ${big} leading-[1.3] tracking-[-0.02em] ${narrow ? 'justify-start' : 'justify-center'}`}>
            {name.split('').map((ch, i) => (
              <span key={i} data-ch className="ws-a inline-block whitespace-pre" style={{ animation: `ws-pop 220ms ${EASE} both` }}>{ch}</span>
            ))}
          </span>
          <input
            ref={input}
            value={name}
            maxLength={22}
            disabled={busy}
            onChange={(e) => setName(e.target.value)}
            placeholder={placeholder}
            aria-label="Name your workspace"
            enterKeyHint="next"
            spellCheck={false}
            autoComplete="off"
            className={`ws-input w-full bg-transparent font-light outline-none ${big} ${align} leading-[1.3] tracking-[-0.02em]`}
            style={{ color: 'transparent', caretColor: ink, borderBottom: `1px solid ${line}` }}
          />
        </form>
        {enter(submitName, 'Press Enter', 'Next')}
      </>
    ) : step === 'color' ? (
      <>
        <span className={`${label} opacity-55`}>02 / 04 · Pick a colour</span>
        <div role="radiogroup" aria-label="Colour" className={`flex pb-11 ${narrow ? 'w-full gap-2' : 'gap-2.5'}`} style={{ borderBottom: `1px solid ${line}` }}>
          {colors.map((c, i) => (
            <button
              key={c.name}
              ref={(el) => { if (el) swatches.current.set(c.name, el) }}
              type="button"
              role="radio"
              aria-checked={sel === i}
              aria-label={c.name}
              onClick={() => setSel(i)}
              className={`group relative transition-transform duration-300 ${narrow ? 'h-12 flex-1' : 'h-9 w-9'}`}
              style={{ background: c.value, boxShadow: `inset 0 0 0 1px ${line}`, transformOrigin: '50% 0', transform: sel === i ? 'translateY(-6px)' : 'none', transitionTimingFunction: EASE }}
            >
              <span className={`absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap ${label} text-[9px] transition-opacity ${sel === i ? 'opacity-70' : 'opacity-0 group-hover:opacity-50'}`}>{c.name}</span>
              <span className="absolute -bottom-[9px] left-0 h-px w-full origin-left transition-transform duration-300" style={{ background: ink, transform: `scaleX(${sel === i ? 1 : 0})` }} />
            </button>
          ))}
        </div>
        {enter(() => sel !== null && pickColor(colors[sel]), 'Press Enter', 'Next')}
      </>
    ) : step === 'team' ? (
      <>
        <span className={`${label} opacity-55`}>03 / 04 · Invite your team</span>
        <form
          className={`relative w-full ${narrow ? '' : 'max-w-[420px]'}`}
          onSubmit={(e) => {
            e.preventDefault()
            addMate()
          }}
        >
          <input
            ref={mateInput}
            value={mate}
            maxLength={40}
            disabled={busy || team.length >= MAX_TEAM}
            onChange={(e) => setMate(e.target.value)}
            placeholder={team.length >= MAX_TEAM ? 'That’s the team' : team.length ? 'One more?' : 'Name or email'}
            aria-label="Invite someone: name or email"
            enterKeyHint="send"
            spellCheck={false}
            autoComplete="off"
            className={`ws-input w-full bg-transparent font-light outline-none ${narrow ? 'text-[26px]' : 'text-[34px]'} ${align} leading-[1.3] tracking-[-0.02em]`}
            style={{ color: ink, caretColor: ink, borderBottom: `1px solid ${line}` }}
          />
        </form>
        <span className={`${label} -mt-2 h-3 opacity-40`}>{team.length ? `${team.length} invited` : 'They get an email when you’re done'}</span>
        {mate.trim()
          ? enter(addMate, 'Invite · Enter', 'Invite')
          : enter(addMate, team.length ? 'Continue · Enter' : 'Skip · Enter', team.length ? 'Continue' : 'Skip')}
      </>
    ) : (
      <>
        <span className={`${label} opacity-55`}>04 / 04 · What is it for</span>
        <div role="radiogroup" aria-label="What is it for" className={`flex flex-col ${narrow ? 'w-full' : 'items-center gap-1'}`}>
          {uses.map((u, i) => (
            <button
              key={u.label}
              type="button"
              role="radio"
              aria-checked={sel === i}
              onClick={() => setSel(i)}
              className={`group flex items-baseline gap-3 font-light tracking-[-0.02em] transition-opacity duration-300 ${narrow ? 'h-12 w-full items-center text-[24px]' : 'text-[38px] leading-[1.15]'}`}
              style={{ opacity: sel === null || sel === i ? 1 : 0.35, borderTop: narrow && i ? `1px solid ${line}` : 'none' }}
            >
              <span className={`${label} opacity-40`}>{String(i + 1).padStart(2, '0')}</span>
              <span className="relative">
                {u.label}
                <span data-ac className={`absolute -bottom-0.5 left-0 h-px w-full origin-left transition-transform duration-300 ${sel === i ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} style={{ background: ac }} />
              </span>
              {narrow ? <span data-ac className="ml-auto h-2 w-2 rounded-full transition-transform duration-300" style={{ ...fade, background: ac, transform: `scale(${sel === i ? 1 : 0})` }} /> : null}
            </button>
          ))}
        </div>
        {enter(() => sel !== null && pickUse(uses[sel]), 'Press Enter', 'Build it')}
      </>
    )
  const asking = step !== 'done' && !use

  return (
    <div
      ref={root}
      className={`relative w-full select-none overflow-hidden ${className}`}
      style={{ height, color: ink, background: `color-mix(in srgb, ${ink} 5%, ${paper})`, ['--ink' as string]: ink }}
    >
      <style>{`@keyframes ws-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ws-pop{from{opacity:0;transform:translateY(.25em) scale(.9)}to{opacity:1;transform:none}}
@keyframes ws-drop{0%{transform:translateY(var(--from)) rotate(var(--rot))}58%{transform:translateY(0) rotate(0)}70%{transform:translateY(0) scale(1.015,.965)}84%{transform:translateY(-7px) scale(.995,1.01)}100%{transform:none}}
@keyframes ws-fall{0%{opacity:0;transform:translateY(-18px)}60%{opacity:1;transform:translateY(0)}80%{transform:translateY(-2px)}100%{transform:none}}
@keyframes ws-rise{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}
@keyframes ws-sheet{from{transform:translateY(100%)}to{transform:none}}
.ws-input::placeholder{color:var(--ink);opacity:.22}
@media (prefers-reduced-motion: reduce){.ws-a{animation:none!important}}`}</style>
      <span className="sr-only" aria-live="polite">{say}</span>

      {/* the app: drawn smaller inside the box until it's set up, then it grows to fill it */}
      <div
        ref={frame}
        className={`absolute inset-0 flex overflow-hidden ${narrow ? 'flex-col' : ''}`}
        style={{
          background: paper,
          transform: done ? 'none' : `scale(${narrow ? 0.94 : 0.86})`,
          boxShadow: done ? 'none' : `0 0 0 1px ${line}, 0 24px 60px -30px rgba(0,0,0,${theme === 'dark' ? 0.8 : 0.25})`,
          transition: `transform 900ms ${EASE}, box-shadow 900ms ${EASE}`,
        }}
      >
        {narrow ? (
          <>
            {/* a phone app: the name and the team on top, a title with the button, the panels, a tab bar */}
            <header className="flex h-14 shrink-0 items-center gap-2 px-4" style={{ borderBottom: `1px solid ${line}` }}>
              {logo}
              {nameSlot}
              <span className="ml-auto flex items-center gap-2.5">
                {teamStack}
                {avatar}
              </span>
            </header>
            <div className="flex shrink-0 items-end justify-between gap-3 px-4 pb-3 pt-4">
              <span className="text-[28px] font-light leading-none tracking-[-0.02em]">Home</span>
              {action}
            </div>
            <div className="mx-4 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden">{grid}</div>
            <nav className="grid h-14 shrink-0 grid-cols-4 text-[10px] uppercase tracking-[0.08em]" style={{ borderTop: `1px solid ${line}` }}>
              {['Home', ...nav].map((n, i) => (
                <span key={n ?? i} className="relative flex items-center justify-center">
                  {i === 0 ? <span data-ac className="absolute left-1/2 top-0 h-[2px] w-8 -translate-x-1/2" style={{ ...fade, background: ac }} /> : null}
                  {n ? (
                    <span className={i ? 'ws-a opacity-55' : ''} style={i ? { animation: `ws-rise 420ms ${EASE} ${120 + i * 90}ms both` } : undefined}>{n}</span>
                  ) : (
                    <span className="h-[7px] w-10" style={{ background: ghost }} />
                  )}
                </span>
              ))}
            </nav>
            {/* the question: a sheet from the bottom, where the thumb is, while the app builds above it */}
            <div
              ref={ask}
              tabIndex={-1}
              onKeyDown={onKey}
              aria-hidden={!asking}
              className="absolute inset-x-0 bottom-0 z-[5] flex flex-col px-4 pb-4 pt-3 outline-none"
              style={{
                height: '44%',
                minHeight: 250,
                background: paper,
                boxShadow: `0 -1px 0 ${line}, 0 -18px 40px -24px rgba(0,0,0,${theme === 'dark' ? 0.9 : 0.22})`,
                transform: asking ? 'none' : 'translateY(105%)',
                transition: `transform 560ms ${EASE}`,
                animation: `ws-sheet 640ms ${EASE} 150ms backwards`,
              }}
            >
              <span className="mx-auto mb-3 h-1 w-9 shrink-0 rounded-full" style={{ background: line }} />
              <div key={step} className="ws-a flex min-h-0 flex-1 flex-col gap-4" style={{ animation: `ws-in 420ms ${EASE} both` }}>
                {asking ? question : null}
              </div>
            </div>
          </>
        ) : (
          <>
            <aside className="flex shrink-0 flex-col gap-7 p-4" style={{ width: sideW, borderRight: `1px solid ${line}` }}>
              <div className="flex h-6 items-center gap-2">
                {logo}
                {nameSlot}
              </div>
              <nav className="flex flex-col gap-3 text-[12px]">
                <span className="relative flex items-center pl-3">
                  <span data-ac className="absolute left-0 top-0.5 h-[14px] w-[2px]" style={{ ...fade, background: ac }} />
                  Home
                </span>
                {nav.map((n, i) =>
                  n ? (
                    <span key={n} className="ws-a pl-3 opacity-60" style={{ animation: `ws-fall 520ms ${EASE} ${120 + i * 90}ms both` }}>{n}</span>
                  ) : (
                    <span key={i} className="ml-3 h-[7px]" style={{ width: [54, 70, 44][i], background: ghost }} />
                  ),
                )}
              </nav>
              <div className="mt-auto flex items-center gap-2 text-[11px] opacity-70">
                {avatar}
                <span>Settings</span>
              </div>
            </aside>
            <main className="relative flex min-w-0 flex-1 flex-col gap-4 p-5">
              <div className="flex h-8 items-center justify-between">
                <span className={`${label} opacity-60`}>Home</span>
                <span className="ml-auto mr-3">{teamStack}</span>
                {action}
              </div>
              {grid}
              {/* the question: inside the empty app, over the empty grid */}
              {asking ? (
                <div
                  key={step}
                  ref={ask}
                  tabIndex={-1}
                  onKeyDown={onKey}
                  className="ws-a absolute inset-x-5 bottom-5 top-16 flex flex-col items-center justify-center gap-5 text-center outline-none"
                  style={{ background: `color-mix(in srgb, ${paper} 88%, transparent)`, animation: `ws-in 520ms ${EASE} both` }}
                >
                  {question}
                </div>
              ) : null}
            </main>
          </>
        )}
        {/* the drop and the ring are drawn in the frame's own pixels */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10" data-ws-ink />
      </div>

      {/* the flying letters and coins, in the box's own pixels */}
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-20" />
    </div>
  )
}

function PanelBody({ p, ac, line, fade, small }: { p: SetupPanel; ac: string; line: string; fade: CSSProperties; small?: boolean }) {
  if (p.kind === 'number') {
    return (
      <div className="mt-auto flex items-end justify-between gap-2">
        <span className={`${small ? 'text-[32px]' : 'text-[44px]'} font-light leading-none tracking-[-0.03em]`}>{p.value}</span>
        {p.note ? <span data-ac className="pb-1 font-mono text-[10px]" style={{ ...fade, color: ac }}>{p.note}</span> : null}
      </div>
    )
  }
  if (p.kind === 'bars') {
    const max = Math.max(...p.data, 1)
    return (
      <div className="mt-3 flex min-h-0 flex-1 items-end gap-1.5">
        {p.data.map((v, i) => (
          <span key={i} data-ac className="flex-1" style={{ ...fade, height: `${Math.max(4, (v / max) * 100)}%`, background: ac, opacity: i === p.data.length - 1 ? 1 : 0.55 }} />
        ))}
      </div>
    )
  }
  if (p.kind === 'lanes') {
    return (
      <div className="mt-auto flex flex-col gap-2.5">
        {p.data.map(([n, a, b]) => (
          <div key={n} className="flex items-center gap-2">
            <span className="w-16 shrink-0 truncate text-[10px] uppercase tracking-[0.06em] opacity-60">{n}</span>
            <span className="relative h-2 flex-1" style={{ background: line }}>
              <span data-ac className="absolute inset-y-0" style={{ ...fade, left: `${a * 100}%`, width: `${(b - a) * 100}%`, background: ac }} />
            </span>
          </div>
        ))}
      </div>
    )
  }
  if (p.kind === 'checks') {
    return (
      <ul className="mt-auto flex flex-col gap-2 text-[12px]">
        {p.items.map((t, i) => {
          const on = i < (p.done ?? 0)
          return (
            <li key={t} className="flex items-center gap-2">
              <span data-ac className="h-3 w-3 shrink-0" style={{ ...fade, background: on ? ac : 'transparent', boxShadow: on ? 'none' : `inset 0 0 0 1px ${line}` }} />
              <span style={{ opacity: on ? 0.45 : 1, textDecoration: on ? 'line-through' : 'none' }}>{t}</span>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <ul className="mt-auto flex flex-col text-[12px]">
      {p.items.map(([t, m], i) => (
        <li key={t} className="flex items-baseline justify-between gap-2 py-1.5" style={{ borderTop: i ? `1px solid ${line}` : 'none' }}>
          <span className="truncate">{t}</span>
          {m ? <span className="shrink-0 font-mono text-[10px] opacity-50">{m}</span> : null}
        </li>
      ))}
    </ul>
  )
}
