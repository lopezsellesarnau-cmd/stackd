// POST /api/waitlist { email, source?, company? } → { place }: joins the Staky waitlist.
// "company" is a hidden field people never see: if a bot fills it, we say yes and store nothing.
import { joinWaitlist } from '@/lib/waitlist'

export const dynamic = 'force-dynamic'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(req: Request) {
  let body: { email?: unknown; source?: unknown; company?: unknown }
  try { body = await req.json() } catch { return reply({ error: 'Bad request' }, 400) }
  if (typeof body.company === 'string' && body.company) return reply({ place: null })
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const source = typeof body.source === 'string' ? body.source.slice(0, 60) : 'page'
  if (!EMAIL.test(email) || email.length > 254) return reply({ error: 'Please enter a valid email.' }, 400)
  try {
    return reply({ place: await joinWaitlist(email, source) })
  } catch (e) {
    console.error(e)
    return reply({ error: 'Something went wrong. Try again in a minute.' }, 500)
  }
}
