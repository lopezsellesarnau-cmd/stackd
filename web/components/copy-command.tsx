'use client'

import { useState } from 'react'

/** A command with a copy button */
export function CopyCommand({ text, wrap = false, dark = false }: { text: string; wrap?: boolean; dark?: boolean }) {
  const [done, setDone] = useState(false)
  return (
    <div className={`flex gap-3 border ${dark ? 'border-white/20' : 'border-line'} py-2 pl-4 pr-3 ${text.includes('\n') || wrap ? 'items-start' : 'items-center'}`}>
      <pre className={`min-w-0 flex-1 py-1 font-mono text-[11.5px] leading-[1.6] ${dark ? 'text-white' : 'text-ink'} ${wrap ? 'whitespace-pre-wrap' : 'overflow-x-auto'}`}>
        <code>{text}</code>
      </pre>
      <button
        type="button"
        onClick={() => { navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400) }}
        className="shrink-0 py-1 text-[11px] uppercase tracking-[0.08em] underline underline-offset-4 hover:opacity-60"
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}
