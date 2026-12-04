'use client'
// The download button of a component. Free: an email, then the zip. Paid: StackD Pro (Polar checkout, opened over
// the page) or, with a Pro key, the zip. The email and the key are remembered in this browser.
import Script from 'next/script'
import { useEffect, useState } from 'react'
import { PRO_PRICE, PRO_URL } from '@/lib/pro'

const EMAIL_KEY = 'stackd:email'
const PRO_KEY = 'stackd:key'

export function GetFiles({ name, free, dark }: { name: string; free: boolean; dark?: boolean }) {
  const [email, setEmail] = useState('')
  const [key, setKey] = useState('')
  const [saved, setSaved] = useState(false) // an email from an earlier download
  const [hasKey, setHasKey] = useState(false)
  const [askKey, setAskKey] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const e = localStorage.getItem(EMAIL_KEY) ?? ''
    const k = localStorage.getItem(PRO_KEY) ?? ''
    setEmail(e); setSaved(!!e)
    setKey(k); setHasKey(!!k)
  }, [])

  async function download(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, key: free ? undefined : key }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Try again.')
        if (res.status === 403) { localStorage.removeItem(PRO_KEY); setHasKey(false); setAskKey(true) }
        return
      }
      localStorage.setItem(EMAIL_KEY, email); setSaved(true)
      if (!free) { localStorage.setItem(PRO_KEY, key); setHasKey(true) }
      window.location.href = data.url
      setDone(true)
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const field = `h-10 w-full rounded-full px-4 text-[13.5px] outline-none ${dark ? 'bg-white/10 text-paper placeholder:text-paper/40' : 'bg-card text-ink placeholder:text-fg-faint'}`
  const primary = `flex h-10 w-full items-center justify-center rounded-full px-4 text-[13.5px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`
  const small = `text-[12px] ${dark ? 'text-paper/50' : 'text-fg-faint'}`

  // Paid and no key yet: StackD Pro first
  if (!free && !hasKey && !askKey) {
    return (
      <div className="w-full">
        <Script src="https://cdn.jsdelivr.net/npm/@polar-sh/checkout@0.6.0/dist/embed.global.js" strategy="lazyOnload" data-auto-init />
        <a href={PRO_URL} data-polar-checkout data-polar-checkout-theme={dark ? 'dark' : 'light'} className={primary}>
          Get StackD Pro · {PRO_PRICE}
        </a>
        <p className={`mt-2 ${small}`}>
          Every component, new ones almost every day.{' '}
          <button type="button" onClick={() => setAskKey(true)} className="underline underline-offset-2">Already have Pro?</button>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={download} className="w-full space-y-2">
      {!saved && <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" autoComplete="email" className={field} />}
      {!free && !hasKey && <input required value={key} onChange={(e) => setKey(e.target.value)} placeholder="Your StackD Pro key" spellCheck={false} autoComplete="off" className={field} />}
      <button type="submit" disabled={busy} className={primary}>{busy ? 'Getting it…' : done ? 'Download again' : 'Download'}</button>
      {error ? (
        <p className="text-[12px] text-[#c0392b]">{error}</p>
      ) : saved ? (
        <p className={small}>
          As {email}.{' '}
          <button type="button" onClick={() => { setSaved(false); setEmail('') }} className="underline underline-offset-2">Change</button>
        </p>
      ) : (
        <p className={small}>{free ? 'Free. We only use your email to tell you about new components.' : 'The key is in your StackD Pro receipt.'}</p>
      )}
    </form>
  )
}
