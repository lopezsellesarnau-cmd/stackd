// Downloads: the zips sit in a private Supabase bucket ("zips") and every download is written to the
// "downloads" table (email + component), so we can see who got what. Server only: it uses the secret key.

const URL_ = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_SECRET_KEY

const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' })

// The zip of a registry item; most are named like the item
const ZIP: Record<string, string> = { 'activity-grid': 'activity', 'stackd-sounds': 'sounds', 'stackd-sounds-free': 'sounds-free' }
export const zipOf = (name: string) => `${ZIP[name] ?? name}.zip`

export async function logDownload(email: string, component: string, pro: boolean) {
  if (!URL_ || !KEY) throw new Error('Supabase is not set up')
  const res = await fetch(`${URL_}/rest/v1/downloads`, {
    method: 'POST',
    headers: { ...headers(), Prefer: 'return=minimal' },
    body: JSON.stringify({ email, component, pro }),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`downloads insert ${res.status}`)
}

/** A link to one zip that works for a minute, named stackd-<name>.zip when saved */
export async function signedZip(file: string) {
  if (!URL_ || !KEY) throw new Error('Supabase is not set up')
  const res = await fetch(`${URL_}/storage/v1/object/sign/zips/${encodeURIComponent(file)}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ expiresIn: 60 }),
    cache: 'no-store',
  })
  if (!res.ok) return null
  const { signedURL } = await res.json()
  return signedURL ? `${URL_}/storage/v1${signedURL}&download=stackd-${file}` : null
}
