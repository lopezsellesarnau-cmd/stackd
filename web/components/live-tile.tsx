'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

// The live store tile on a product page. The server sends the picture (for crawlers and no-JS); in the browser the
// store's own tile replaces it once its code has loaded, so the page shows exactly what the grid shows.
const StoreTile = dynamic(() => import('./shop').then((m) => m.StoreTile), { ssr: false })

export function LiveTile({ id, children }: { id: string; children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let on = true
    import('./shop').then(() => { if (on) setReady(true) })
    return () => { on = false }
  }, [])
  return ready ? <StoreTile id={id} /> : <>{children}</>
}
