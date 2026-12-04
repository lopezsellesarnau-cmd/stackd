// StackD Pro on Polar: one yearly plan with one licence key that unlocks every paid component.
// The key check is Polar's public endpoint: it needs only the organization ID (not a secret).

export const PRO_URL = 'https://buy.polar.sh/polar_cl_aEQbqJRbQkbVEuEAMeweaOWCcCuwY9XHX5q4U2hZP0p'
export const PRO_PRICE = '€59/year'

const passed = new Map<string, number>()
const TTL = 10 * 60 * 1000

/** A Pro key that Polar says is granted (an active plan) and not past its date */
export async function isPro(key: string) {
  const org = process.env.POLAR_ORG_ID
  if (!org || !key) return false
  if ((passed.get(key) ?? 0) > Date.now()) return true
  try {
    const res = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, organization_id: org }),
      cache: 'no-store',
    })
    if (!res.ok) return false
    const k = await res.json()
    const ok = k?.status === 'granted' && (!k.expires_at || Date.parse(k.expires_at) > Date.now())
    if (ok) passed.set(key, Date.now() + TTL)
    return ok
  } catch {
    return false
  }
}
