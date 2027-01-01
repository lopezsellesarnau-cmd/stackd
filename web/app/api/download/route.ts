// POST /api/download { name, email, key? } → { url }: a one-minute link to the component's zip.
// Free components need an email; paid ones also need a StackD Pro key (or an older Gumroad key for that
// component). name "pro" is the whole bundle, "figma" the StackD Kit plugin and "snow-mac" / "contrail-mac" / "bot-mac" / "radial-mac" / "finish-mac" / "ship-mac" / "sale-mac" / "errors-mac" / "zip-mac" / "bunny-mac" / "garden-mac" / "tokens-mac" / "dock-mac" / "cast-mac" / "plates-mac" the Mac apps: Pro key only, except "darkroom-mac" (free, email only). Every download is logged with its email.
import { REGISTRY } from '@/registry'
import { canGet } from '@/lib/licence'
import { isPro } from '@/lib/pro'
import { logDownload, signedZip, zipOf } from '@/lib/downloads'

export const dynamic = 'force-dynamic'

const MAC: Record<string, string> = { 'snow-mac': 'StackD Snow', 'contrail-mac': 'StackD Contrail', 'bot-mac': 'StackD Bot', 'radial-mac': 'StackD Radial', 'finish-mac': 'StackD Finish', 'ship-mac': 'StackD Ship', 'sale-mac': 'StackD Sale', 'errors-mac': 'StackD Errors', 'zip-mac': 'StackD Zip', 'darkroom-mac': 'StackD Darkroom', 'bunny-mac': 'StackD Bunny', 'garden-mac': 'StackD Commit garden', 'tokens-mac': 'StackD Token meter', 'dock-mac': 'StackD Dock Player', 'cast-mac': 'StackD Cast', 'plates-mac': 'StackD Plates' }
const FREE_MAC = new Set(['darkroom-mac']) // free Mac apps: an email is enough
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const no = (error: string, status: number) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(req: Request) {
  let body: { name?: unknown; email?: unknown; key?: unknown }
  try { body = await req.json() } catch { return no('Bad request', 400) }
  const name = typeof body.name === 'string' ? body.name : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const key = typeof body.key === 'string' ? body.key.trim().slice(0, 200) : ''
  if (!EMAIL.test(email) || email.length > 254) return no('Please enter a valid email.', 400)

  let file: string
  let pro = false
  if (FREE_MAC.has(name)) {
    file = `${name}.zip`
  } else if (name === 'pro' || name === 'figma' || Object.hasOwn(MAC, name)) {
    // the whole bundle, the StackD Kit plugin for Figma, or a Mac app: Pro only
    if (!(await isPro(key))) return no(name === 'figma' ? 'The Figma plugin comes with StackD Pro.' : MAC[name] ? `${MAC[name]} for Mac comes with StackD Pro.` : 'That key is not an active StackD Pro key.', 403)
    file = `${name}.zip`; pro = true
  } else {
    const entry = REGISTRY[name]
    if (!entry) return no('No such component.', 404)
    if (!entry.free) {
      if (!key || !(await canGet(entry, [key]))) return no('That key does not unlock this component.', 403)
      pro = true
    }
    file = zipOf(name)
  }

  const url = await signedZip(file)
  if (!url) return no('This download is not ready yet.', 404)
  try { await logDownload(email, name, pro) } catch (e) { console.error(e) }
  return Response.json({ url }, { headers: { 'Cache-Control': 'no-store' } })
}
