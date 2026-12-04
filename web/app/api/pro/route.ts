// POST /api/pro { key } → { pro }: is this an active StackD Pro key? The download button uses it to show the
// Figma plugin and unlock paid code once someone has Pro.
import { isPro } from '@/lib/pro'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  let key = ''
  try { const b = await req.json(); key = typeof b?.key === 'string' ? b.key.trim().slice(0, 200) : '' } catch {}
  return Response.json({ pro: key ? await isPro(key) : false }, { headers: { 'Cache-Control': 'no-store' } })
}
