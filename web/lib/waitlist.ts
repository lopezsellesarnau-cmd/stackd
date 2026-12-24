// The Staky waitlist: one row per email in Supabase's "waitlist" table (supabase/waitlist.sql). Server only.

const URL_ = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_SECRET_KEY
const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' })

/** Adds the email (a second sign-up with the same email changes nothing) and returns its place in line */
export async function joinWaitlist(email: string, source: string) {
  if (!URL_ || !KEY) throw new Error('Supabase is not set up')
  const ins = await fetch(`${URL_}/rest/v1/waitlist?on_conflict=email`, {
    method: 'POST',
    headers: { ...headers(), Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({ email, source }),
    cache: 'no-store',
  })
  if (!ins.ok) throw new Error(`waitlist insert ${ins.status}`)
  // place = how many joined up to and including this email
  const me = await fetch(`${URL_}/rest/v1/waitlist?email=eq.${encodeURIComponent(email)}&select=id`, { headers: headers(), cache: 'no-store' })
  const [row] = me.ok ? await me.json() : []
  if (!row) return null
  const c = await fetch(`${URL_}/rest/v1/waitlist?id=lte.${row.id}&select=id`, { method: 'HEAD', headers: { ...headers(), Prefer: 'count=exact' }, cache: 'no-store' })
  const n = Number(c.headers.get('content-range')?.split('/')[1])
  return Number.isFinite(n) ? n : null
}
