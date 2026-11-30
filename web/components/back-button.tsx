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
      className="flex items-center gap-1 rounded-full bg-card py-1.5 pl-2.5 pr-3.5 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
    >
      <span aria-hidden className="text-[15px] leading-none">‹</span> {label}
    </button>
  )
}
