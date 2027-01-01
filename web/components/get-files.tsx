'use client'
// The download buttons of a component: Code and Figma.
// Code: free ones need an email; paid ones need StackD Pro (or an older Gumroad key for that component).
// Figma: the StackD Kit plugin, with every component, for StackD Pro only. Once a Pro key is in, it shows as a download.
// Every download asks for the email first, typed each time (never filled in from an earlier one). The key is remembered in this browser.
// The install commands (EmailGate) show once an email has been given.
import Script from 'next/script'
import { useEffect, useState } from 'react'
import { PRO_PRICE, PRO_URL } from '@/lib/pro'

const EMAIL_KEY = 'stackd:email'
const PRO_KEY = 'stackd:key'

// These come with an app for the Mac (Pro). Most are all motion and have no Figma version; the Bot has both.
type MacApp = 'plates-mac' | 'cast-mac' | 'dock-mac' | 'tokens-mac' | 'garden-mac' | 'bunny-mac' | 'darkroom-mac' | 'snow-mac' | 'contrail-mac' | 'bot-mac' | 'radial-mac' | 'finish-mac' | 'ship-mac' | 'sale-mac' | 'errors-mac' | 'zip-mac'
// free: a free app, an email is enough (no Pro)
const MAC: Record<string, { file: MacApp; label: string; figma?: boolean; free?: boolean }> = {
  'plates': { file: 'plates-mac', label: 'StackD Plates for Mac' },
  'cast': { file: 'cast-mac', label: 'StackD Cast for Mac' },
  'dock': { file: 'dock-mac', label: 'StackD Dock Player for Mac' },
  'tokens': { file: 'tokens-mac', label: 'StackD Token meter for Mac' },
  'garden': { file: 'garden-mac', label: 'StackD Commit garden for Mac' },
  'bunny': { file: 'bunny-mac', label: 'StackD Bunny for Mac' },
  'darkroom': { file: 'darkroom-mac', label: 'StackD Darkroom for Mac', free: true },
  'bot': { file: 'bot-mac', label: 'StackD Bot for Mac', figma: true },
  'radial-menu': { file: 'radial-mac', label: 'StackD Radial for Mac', figma: true },
  'focus-timer': { file: 'finish-mac', label: 'StackD Finish for Mac', figma: true },
  'rolling-status': { file: 'ship-mac', label: 'StackD Ship for Mac' },
  'sale-card': { file: 'sale-mac', label: 'StackD Sale for Mac' },
  'pulse-pill': { file: 'errors-mac', label: 'StackD Errors for Mac' },
  'notch-pocket': { file: 'zip-mac', label: 'StackD Zip for Mac' },
  'snow-layer': { file: 'snow-mac', label: 'StackD Snow for Mac' },
  'contrail': { file: 'contrail-mac', label: 'StackD Contrail for Mac' },
  'bot-fury': { file: 'bot-mac', label: 'StackD Bot for Mac (with the 3D Bot)' },
}

// macOnly: on a Mac app's own page (/mac/…), only the app's button
export function GetFiles({ name, free, dark, macOnly }: { name: string; free: boolean; dark?: boolean; macOnly?: boolean }) {
  const [email, setEmail] = useState('')
  const [key, setKey] = useState('')
  const [hasKey, setHasKey] = useState(false) // a key is saved in this browser
  const [pro, setPro] = useState(false) // and it is an active Pro key
  const [askKey, setAskKey] = useState(false)
  const [busy, setBusy] = useState<'' | 'code' | 'figma' | MacApp | 'key'>('')
  const mac = MAC[name]
  const [error, setError] = useState('')

  useEffect(() => {
    const k = localStorage.getItem(PRO_KEY) ?? ''
    setKey(k); setHasKey(!!k)
    if (k) checkPro(k)
  }, [])

  async function checkPro(k: string) {
    try {
      const res = await fetch('/api/pro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k }) })
      const ok = !!(await res.json()).pro
      setPro(ok)
      return ok
    } catch {
      return false
    }
  }

  // A key pasted in "Already have Pro?"
  async function addKey(e: React.FormEvent) {
    e.preventDefault()
    const k = key.trim()
    if (!k) return
    setBusy('key'); setError('')
    const ok = await checkPro(k)
    setBusy('')
    // an older Gumroad key isn't Pro but can still unlock this paid component: keep it and let the download check it
    if (ok || !free) { localStorage.setItem(PRO_KEY, k); setHasKey(true); setAskKey(false) }
    if (!ok && free) setError('That key is not an active StackD Pro key.')
  }

  async function download(what: 'code' | 'figma' | MacApp) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setError('Please enter your email first.'); return }
    setBusy(what); setError('')
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: what === 'code' ? name : what, email, key: what !== 'code' || !free ? key : undefined }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Something went wrong. Try again.'); return }
      localStorage.setItem(EMAIL_KEY, email)
      window.dispatchEvent(new Event(EMAIL_KEY))
      window.location.href = data.url
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setBusy('')
    }
  }

  const field = `h-10 w-full border-b px-0 text-[15px] outline-none ${dark ? 'border-white/30 bg-transparent text-paper placeholder:text-paper/40' : 'border-ink bg-transparent text-ink placeholder:text-fg-faint'}`
  const primary = `flex h-11 flex-1 items-center justify-center px-4 text-[11px] uppercase tracking-[0.08em] transition-opacity hover:opacity-85 disabled:opacity-50 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`
  const secondary = `flex h-11 flex-1 items-center justify-center gap-1.5 border px-4 text-[11px] uppercase tracking-[0.08em] transition-colors disabled:opacity-50 ${dark ? 'border-white/30 text-paper hover:bg-white/10' : 'border-ink text-ink hover:bg-ink hover:text-paper'}`
  const small = `text-[12px] ${dark ? 'text-paper/50' : 'text-fg-faint'}`
  const tag = `px-1.5 py-px font-mono text-[9.5px] ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`

  const codeOpen = free || pro || hasKey // a paid one needs a key (Pro, or an older Gumroad one)
  const checkout = (label: React.ReactNode, cls: string) => (
    <a href={PRO_URL} data-polar-checkout data-polar-checkout-theme={dark ? 'dark' : 'light'} className={cls}>{label}</a>
  )

  return (
    <div className="w-full space-y-2">
      <Script src="https://cdn.jsdelivr.net/npm/@polar-sh/checkout@0.6.0/dist/embed.global.js" strategy="lazyOnload" data-auto-init />
      {(macOnly ? pro || !!mac?.free : codeOpen || pro) && (
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" autoComplete="email" className={field} />
      )}

      {macOnly ? null : !codeOpen && !pro ? (
        // paid and no key: both would go to the same checkout, so one button
        checkout(`Get StackD Pro · ${PRO_PRICE}`, `${primary} w-full`)
      ) : (
      <div className="flex gap-2">
        {codeOpen ? (
          <button type="button" onClick={() => download('code')} disabled={!!busy} className={primary}>{busy === 'code' ? 'Getting it…' : 'Code'}</button>
        ) : null}
        {mac && !mac.figma ? null : pro ? (
          <button type="button" onClick={() => download('figma')} disabled={!!busy} className={secondary}>{busy === 'figma' ? 'Getting it…' : 'Figma'}</button>
        ) : (
          checkout(<>Figma <span className={tag}>Pro</span></>, secondary)
        )}
      </div>
      )}
      {mac ? (
        pro || mac.free ? (
          <button type="button" onClick={() => download(mac.file)} disabled={!!busy} className={`${secondary} w-full`}>{busy === mac.file ? 'Getting it…' : mac.free ? `Download ${mac.label}` : mac.label}</button>
        ) : (
          checkout(<>{mac.label} <span className={tag}>Pro</span></>, `${secondary} w-full`)
        )
      ) : null}

      {askKey ? (
        <form onSubmit={addKey} className="flex gap-2">
          <input autoFocus value={key} onChange={(e) => setKey(e.target.value)} placeholder="Your StackD Pro key" spellCheck={false} autoComplete="off" className={field} />
          <button type="submit" disabled={busy === 'key'} className={`${primary} flex-none`}>{busy === 'key' ? '…' : 'Add'}</button>
        </form>
      ) : null}

      {error ? (
        <p className="text-[12px] text-[#c0392b]">{error}</p>
      ) : (
        <p className={small}>
          {macOnly && mac?.free ? `${mac.label} is free: enter your email and it downloads.` : macOnly && mac ? (pro ? `Your StackD Pro key unlocks ${mac.label}.` : `${mac.label} comes with StackD Pro, with every component.`) : pro ? 'StackD Pro: code and Figma for every component.' : free ? (mac ? (mac.figma ? 'Code is free. Figma and the Mac app come with StackD Pro.' : 'Code is free. The Mac app comes with StackD Pro.') : 'Code is free. Figma comes with StackD Pro.') : mac ? `The code and ${mac.label} come with StackD Pro.` : 'Code and Figma for every component, new ones almost every day.'}{' '}
          {!pro && !askKey && !(macOnly && mac?.free) ? <button type="button" onClick={() => setAskKey(true)} className="underline underline-offset-2">Already have Pro?</button> : null}
        </p>
      )}
    </div>
  )
}

/** Shows its children (the install commands) only once an email has been given for a download in this browser */
export function EmailGate({ children, note = 'Enter your email and get the code to see the install command.', dark = false }: { children: React.ReactNode; note?: string; dark?: boolean }) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const check = () => setOk(!!localStorage.getItem(EMAIL_KEY))
    check()
    window.addEventListener(EMAIL_KEY, check)
    return () => window.removeEventListener(EMAIL_KEY, check)
  }, [])
  return ok ? <>{children}</> : <p className={`text-[12px] ${dark ? 'text-white/45' : 'text-fg-faint'}`}>{note}</p>
}
