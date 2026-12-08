'use client'

import { useRouter } from 'next/navigation'

// Back to the store: the browser's back when you came from it (so the grid is where you left it), else the store
export function BackButton({ label = 'All components' }: { label?: string }) {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={() => {
        const fromHere = document.referrer && new URL(document.referrer).origin === location.origin
        if (fromHere && history.length > 1) router.back()
        else router.push('/')
      }}
      className="text-[11px] uppercase tracking-[0.08em] underline-offset-4 hover:underline"
    >
      <span aria-hidden>←</span> {label}
    </button>
  )
}
