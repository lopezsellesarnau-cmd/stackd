'use client'

import { useState } from 'react'

/** A command with a copy button */
export function CopyCommand({ text, wrap = false }: { text: string; wrap?: boolean }) {
  const [done, setDone] = useState(false)
  return (
    <div className={`flex gap-2 rounded-[12px] bg-card py-2 pl-4 pr-2 ${text.includes('\n') || wrap ? 'items-start' : 'items-center'}`}>
      <pre className={`min-w-0 flex-1 py-1 text-[12px] leading-[1.6] text-fg-muted ${wrap ? 'whitespace-pre-wrap' : 'overflow-x-auto'}`}>
        <code>{text}</code>
      </pre>
      <button
        type="button"
        onClick={() => { navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400) }}
        className="shrink-0 rounded-full bg-paper px-3 py-1 text-[12px] font-medium transition-colors hover:bg-ink hover:text-paper"
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}
