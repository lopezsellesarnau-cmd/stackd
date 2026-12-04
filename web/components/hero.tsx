'use client'

import { useEffect, useRef, useState } from 'react'
import { PromptBar } from './kit/prompt-bar'
import { Bot } from './kit/bot'

/**
 * The top of the shop, in StackD's own open style (redesign 4 dec 2026, to stop looking like other stores):
 * on the left the line, what it is, the numbers and the Prompt bar that finds components in the grid below;
 * on the right the Bot, big and live, the one thing that's only StackD. Connecting an AI agent to the MCP server
 * (https://www.stackd.codes/mcp) is still here, folded into one line.
 */

const MCP = 'https://www.stackd.codes/mcp'
// Designers and engineers who've downloaded StackD components (Gumroad). Update it by hand.
const PEOPLE = 25

// What each agent needs to reach the MCP server
const AGENTS = [
  { id: 'claude', label: 'Claude Code', code: `claude mcp add --transport http stackd ${MCP}` },
  { id: 'cursor', label: 'Cursor', code: `{ "mcpServers": { "stackd": { "url": "${MCP}" } } }`, where: '~/.cursor/mcp.json' },
  { id: 'codex', label: 'Codex', code: `[mcp_servers.stackd]\nurl = "${MCP}"`, where: '~/.codex/config.toml' },
  { id: 'vscode', label: 'VS Code', code: `code --add-mcp '{"name":"stackd","type":"http","url":"${MCP}"}'` },
  { id: 'shadcn', label: 'shadcn', code: 'npx shadcn add https://www.stackd.codes/r/bot.json' },
] as const

const TEXT = {
  en: {
    label: 'StackD · Interface components',
    title: 'Small things you want to touch.',
    intro: 'Interface components with a little life in them, each one with its React code and its Figma file. Your AI agent can install them too.',
    stats: (n: number, free: number) => [`${n} components`, `${free} free`, `${PEOPLE} designers & engineers`],
    born: 'The Bot · born in Hilo, Oct 2026',
    placeholder: 'Find a component: a loader with the Bot…',
    connect: 'Connect your AI agent',
    copy: 'Copy',
    copied: 'Copied',
    paste: 'Paste into',
    keyNote: 'Free components work straight away. For paid ones, add your Gumroad licence key as a Bearer token.',
    skill: 'Skill for AI agents',
    blog: 'Blog',
    none: "Nothing matches that yet. Try words like loader, chart, button, image, menu or Bot.",
    found: (names: string[]) =>
      names.length === 1 ? `${names[0]}. It's first in the grid below.` : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}. They're first in the grid below.`,
  },
  es: {
    label: 'StackD · Componentes de interfaz',
    title: 'Cosas pequeñas que dan ganas de tocar.',
    intro: 'Componentes de interfaz con un poco de vida, cada uno con su código en React y su archivo de Figma. Tu agente de IA también puede instalarlos.',
    stats: (n: number, free: number) => [`${n} componentes`, `${free} gratis`, `${PEOPLE} diseñadores e ingenieros`],
    born: 'El Bot · nació en Hilo, oct 2026',
    placeholder: 'Busca un componente: un loader con el Bot…',
    connect: 'Conecta tu agente de IA',
    copy: 'Copiar',
    copied: 'Copiado',
    paste: 'Pégalo en',
    keyNote: 'Los gratis funcionan al momento. Para los de pago, añade tu clave de licencia de Gumroad como token Bearer.',
    skill: 'Skill para agentes de IA',
    blog: 'Blog',
    none: 'Aún no hay nada así. Prueba con palabras como loader, gráfico, botón, imagen, menú o Bot.',
    found: (names: string[]) =>
      names.length === 1 ? `${names[0]}. Está el primero en la lista de abajo.` : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}. Están los primeros en la lista de abajo.`,
  },
}

// Words that say nothing about which component
const STOP = new Set('a an the with and or for of to in on my me i want need some something like that this component components un una el la los las con y o para de del en mi quiero necesito algo como componente componentes que'.split(' '))

/** The components that match a prompt, best first. `index` maps each id to its name and the words it answers to. */
export function findComponents<Id extends string>(prompt: string, index: Record<Id, [string, string]>): Id[] {
  const words = prompt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w))
  if (!words.length) return []
  const scored = (Object.keys(index) as Id[]).map((id) => {
    const [name, keys] = index[id]
    const hay = ` ${name} ${keys} `.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    let score = 0
    for (const w of words) {
      // "bot" is in half the shop: it only breaks ties
      if (w === 'bot') { if (hay.includes(' bot ')) score += 0.5; continue }
      const stem = w.length > 4 ? w.replace(/(es|s)$/, '') : w
      if (hay.includes(` ${w} `)) score += 3
      else if (hay.includes(` ${stem}`)) score += 2
      else if (stem.length > 3 && hay.includes(stem)) score += 1
    }
    return { id, score }
  })
  // keep the close matches: at least half as good as the best one
  const top = Math.max(0, ...scored.map((s) => s.score))
  return scored.filter((s) => s.score > 0 && s.score >= top / 2).sort((a, b) => b.score - a.score).slice(0, 6).map((s) => s.id)
}

export function Hero<Id extends string>({
  lang,
  index,
  onFind,
  count,
  free,
}: {
  lang: 'en' | 'es'
  index: Record<Id, [string, string]>
  onFind: (ids: Id[] | null) => void
  /** How many components, and how many of them are free */
  count: number
  free: number
}) {
  const t = TEXT[lang]
  const [agent, setAgent] = useState<(typeof AGENTS)[number]['id']>('claude')
  const [copied, setCopied] = useState(false)
  const current = AGENTS.find((a) => a.id === agent)!
  const [connectOpen, setConnectOpen] = useState(false)
  // the Bot's size follows the hero's width
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(1000)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const wide = w >= 860
  const botSize = wide ? Math.min(300, Math.round(w * 0.26)) : 132

  const answer = async (prompt: string) => {
    const ids = findComponents(prompt, index)
    onFind(ids.length ? ids : null)
    await new Promise((r) => setTimeout(r, 350)) // a beat, so it reads as an answer
    return ids.length ? t.found(ids.map((id) => index[id][0])) : t.none
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {}
  }

  return (
    <section ref={box} className="relative mb-3 overflow-hidden rounded-[18px] bg-paper px-6 py-9 sm:px-12 sm:py-12">
      <div className={`flex gap-10 ${wide ? 'items-center' : 'flex-col-reverse'}`}>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11.5px] uppercase tracking-[0.14em] text-fg-faint">{t.label}</p>
            {/* the two other ways in: the skill for agents and the blog */}
            <nav className="flex gap-2 text-[12.5px]">
              <a href="/skill" className="flex items-center gap-1.5 rounded-full bg-card py-1 pl-1.5 pr-3 font-medium transition-colors hover:bg-ink hover:text-paper">
                <span className="rounded-full bg-[#F3D86B] px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#3D3108]">New</span>
                {t.skill} ›
              </a>
              <a href="/blog" className="rounded-full bg-card px-3 py-1 font-medium transition-colors hover:bg-ink hover:text-paper">{t.blog} ›</a>
            </nav>
          </div>
          <h2 className="mt-6 max-w-[14ch] text-[38px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[56px]">{t.title}</h2>
          <p className="mt-4 max-w-[50ch] text-[15px] leading-[1.5] text-fg-dim">{t.intro}</p>
          {/* the numbers, in mono like everywhere else in StackD */}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12.5px] text-fg-muted">
            {t.stats(count, free).map((s) => <li key={s}>{s}</li>)}
          </ul>

          <div className="mt-7 max-w-[560px]">
            <PromptBar compact bot={{ shape: 'drop' }} onSend={answer} placeholder={t.placeholder} />
          </div>

          {/* connecting an agent: one line, opens on demand */}
          <div className="mt-4 max-w-[560px]">
            <button type="button" aria-expanded={connectOpen} onClick={() => setConnectOpen((o) => !o)} className="flex items-center gap-1.5 text-[13px] font-medium text-fg-muted transition-colors hover:text-ink">
              {t.connect}
              <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden className="transition-transform duration-300" style={{ transform: connectOpen ? 'rotate(90deg)' : undefined }}><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {connectOpen ? (
              <div className="mt-3">
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t.connect}>
                  {AGENTS.map((a) => (
                    <button key={a.id} role="tab" aria-selected={agent === a.id} onClick={() => { setAgent(a.id); setCopied(false) }}
                      className={`rounded-full px-3 py-1 text-[12.5px] transition-colors ${agent === a.id ? 'bg-ink text-paper' : 'bg-card text-fg-muted hover:text-ink'}`}>
                      {a.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex items-start gap-3 rounded-[12px] bg-card px-3.5 py-3">
                  <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[12px] leading-[1.6] text-ink">{current.code}</pre>
                  <button onClick={copy} className="shrink-0 rounded-full bg-paper px-3 py-1 text-[12px] font-medium transition-colors hover:bg-ink hover:text-paper">{copied ? t.copied : t.copy}</button>
                </div>
                <p className="mt-2 text-[12px] text-fg-faint">{'where' in current ? `${t.paste} ${current.where}. ` : ''}{t.keyNote}</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* the Bot: big, live, watching the cursor; where it comes from, in small caps */}
        <figure className={`flex shrink-0 flex-col items-center gap-4 ${wide ? 'pr-4' : ''}`}>
          <Bot size={botSize} shape="hexagon" eyes="tall" follow={0.9} />
          {wide ? <figcaption className="text-[11px] uppercase tracking-[0.14em] text-fg-faint">{t.born}</figcaption> : null}
        </figure>
      </div>
    </section>
  )
}
