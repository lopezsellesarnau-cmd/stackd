'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { EditorialHero } from './kit/editorial-hero'
import type { DensityProduct } from './kit/density-grid'
import { AGENTS, TEXT, findComponents } from './hero'

/**
 * The top of the shop, editorial (8 dec 2026): StackD's own Editorial hero, with the components' covers as its pictures,
 * still (no sliding, packed to the screen's width: the grid is right below) and whole (each with a margin in its own
 * background colour). Black and white,
 * colour when pointed at, [+] flies them into a Density grid, a click opens the component's page.
 * Under it, two ruled lines: find a component (the grid below puts the matches first) and connect your agent.
 */

const cap = 'text-[11px] uppercase tracking-[0.08em]'

export type TopComponent = { id: string; name: string; slug: string; image: string; tint: string; big: boolean; pro: boolean }

export function StackdTop<Id extends string>({
  lang,
  items,
  count,
  index,
  onFind,
}: {
  lang: 'en' | 'es'
  /** The components shown in the hero's mosaic, in order */
  items: TopComponent[]
  /** How many components the shop has */
  count: number
  index: Record<Id, [string, string]>
  onFind: (ids: Id[] | null) => void
}) {
  const t = TEXT[lang]
  const router = useRouter()
  const es = lang === 'es'
  const products: DensityProduct[] = items.map((c) => ({ id: c.id, name: c.name, price: c.pro ? 1 : 0, images: [c.image], tint: c.tint }))

  // Find: a ruled line; the answer is set under it
  const [q, setQ] = useState('')
  const [answer, setAnswer] = useState('')
  const find = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) { onFind(null); setAnswer(''); return }
    const ids = findComponents(q, index)
    onFind(ids.length ? ids : null)
    setAnswer(ids.length ? t.found(ids.map((id) => index[id][0])) : t.none)
    if (ids.length) document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Connect: the agents as words, the line to paste in a square box
  const [agent, setAgent] = useState<(typeof AGENTS)[number]['id']>('claude')
  const [copied, setCopied] = useState(false)
  const current = AGENTS.find((a) => a.id === agent)!
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {}
  }

  return (
    <>
      <EditorialHero
        word="STACKD"
        products={products}
        unit={es ? 'componentes' : 'components'}
        still
        fit="contain"
        big={(p) => !!items.find((i) => i.id === p.id)?.big}
        tagline={es ? 'Componentes que\ntu IA puede instalar' : 'Components your\nAI can install'}
        collection={es ? `Una selección de ${count}` : `A selection of ${count}`}
        note="Figma + React"
        format={(p) => (p ? 'PRO' : es ? 'GRATIS' : 'FREE')}
        onOpen={(p) => {
          const c = items.find((i) => i.id === p.id)
          if (c) router.push(`/components/${c.slug}`)
        }}
      />

      {/* find and connect: two ruled columns */}
      <section className="grid gap-x-10 gap-y-8 border-y border-line bg-paper px-3 py-6 sm:px-4 lg:grid-cols-2">
        <form onSubmit={find} className="flex min-w-0 flex-col gap-3">
          <label htmlFor="find" className={cap}>{es ? 'Busca un componente' : 'Find a component'}</label>
          <div className="flex items-end gap-3 border-b border-ink pb-2">
            <input
              id="find"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.placeholder}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-fg-ghost sm:text-[15px]"
            />
            <button type="submit" className={`${cap} shrink-0 underline-offset-4 hover:underline`}>{es ? 'Buscar' : 'Find'} →</button>
          </div>
          <p aria-live="polite" className="min-h-[1.45em] text-fg-dim">{answer}</p>
        </form>

        <div className="flex min-w-0 flex-col gap-3">
          <span className={cap}>{t.connect}</span>
          <div role="tablist" aria-label={t.connect} className="flex flex-wrap gap-x-4 gap-y-1">
            {AGENTS.map((a) => (
              <button
                key={a.id}
                role="tab"
                aria-selected={agent === a.id}
                onClick={() => { setAgent(a.id); setCopied(false) }}
                className={`${cap} underline-offset-4 transition-colors ${agent === a.id ? 'text-ink underline' : 'text-fg-faint hover:text-ink'}`}
              >
                {a.label}
              </button>
            ))}
          </div>
          <div className="flex items-start gap-3 border border-line px-3 py-2.5">
            <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[11.5px] leading-[1.6] text-ink">{current.code}</pre>
            <button onClick={copy} className={`${cap} shrink-0 underline underline-offset-4`}>{copied ? t.copied : t.copy}</button>
          </div>
          <p className="text-[12px] text-fg-faint">
            {'where' in current ? `${t.paste} ${current.where}. ` : ''}
            {t.keyNote}{' '}
            <a href="/skill" className="text-ink underline underline-offset-4">{t.skill}</a>
          </p>
        </div>
      </section>
    </>
  )
}
