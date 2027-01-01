// Puts the download zips in the Supabase bucket "zips", only the ones that are new or changed.
// Run after building a component's or a sound's release zip:
//   node scripts/sync-zips.mjs          → shows what would change
//   node scripts/sync-zips.mjs --upload → uploads it
// What goes up: the zip of every component and sound with a page (lib/catalog.ts), whatever is already in the
// bucket, StackD Pro (pro.zip), the Figma plugin (figma.zip) and the Mac apps (snow-mac.zip, contrail-mac.zip, bot-mac.zip, radial-mac.zip, finish-mac.zip, ship-mac.zip, sale-mac.zip, errors-mac.zip, zip-mac.zip, darkroom-mac.zip, bunny-mac.zip, garden-mac.zip, tokens-mac.zip, dock-mac.zip, cast-mac.zip, plates-mac.zip).
// A zip counts as changed when its MD5 differs from the bucket's eTag. Needs SUPABASE_URL and SUPABASE_SECRET_KEY
// (web/.env.local).
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'

const WEB = new URL('..', import.meta.url).pathname
for (const line of readFileSync(join(WEB, '.env.local'), 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*"?([^"\n]*)"?\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
}
const { SUPABASE_URL: URL_, SUPABASE_SECRET_KEY: KEY } = process.env
if (!URL_ || !KEY) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are needed (web/.env.local)')
const upload = process.argv.includes('--upload')
const auth = { apikey: KEY, Authorization: `Bearer ${KEY}` }

const RELEASE = join(homedir(), 'StackD/kit/release')
// the bucket's name for a registry item's zip: lib/downloads.ts keeps the same table
const ZIP = { 'activity-grid': 'activity', 'stackd-sounds': 'sounds', 'stackd-sounds-free': 'sounds-free' }
const OTHER = {
  'pro.zip': join(RELEASE, 'pro/stackd-pro.zip'),
  'figma.zip': join(RELEASE, 'pro/figma.zip'),
  'snow-mac.zip': join(homedir(), 'StackD/snow-mac/release/StackD-Snow.zip'),
  'contrail-mac.zip': join(homedir(), 'StackD/contrail-mac/release/StackD-Contrail.zip'),
  'bot-mac.zip': join(homedir(), 'StackD/bot-mac/release/StackD-Bot.zip'),
  'radial-mac.zip': join(homedir(), 'StackD/radial-mac/release/StackD-Radial.zip'),
  'finish-mac.zip': join(homedir(), 'StackD/finish-mac/release/StackD-Finish.zip'),
  'ship-mac.zip': join(homedir(), 'StackD/ship-mac/release/StackD-Ship.zip'),
  'sale-mac.zip': join(homedir(), 'StackD/sale-mac/release/StackD-Sale.zip'),
  'errors-mac.zip': join(homedir(), 'StackD/errors-mac/release/StackD-Errors.zip'),
  'zip-mac.zip': join(homedir(), 'StackD/zip-mac/release/StackD-Zip.zip'),
  'darkroom-mac.zip': join(homedir(), 'StackD/darkroom-mac/release/StackD-Darkroom.zip'),
  'bunny-mac.zip': join(homedir(), 'StackD/bunny-mac/release/StackD-Bunny.zip'),
  'garden-mac.zip': join(homedir(), 'StackD/garden-mac/release/StackD-Commit-garden.zip'),
  'tokens-mac.zip': join(homedir(), 'StackD/tokens-mac/release/StackD-Token-meter.zip'),
  'dock-mac.zip': join(homedir(), 'StackD/dockplayer-mac/release/StackD-Dock-Player.zip'),
  'plates-mac.zip': join(homedir(), 'StackD/plates-mac/release/StackD-Plates.zip'),
  'cast-mac.zip': join(homedir(), 'StackD/cast-mac/release/StackD-Cast.zip'),
}
const local = (file) => OTHER[file] ?? join(RELEASE, `stackd-${file}`)

const res = await fetch(`${URL_}/storage/v1/object/list/zips`, {
  method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix: '', limit: 1000 }),
})
if (!res.ok) throw new Error(`list ${res.status} ${await res.text()}`)
const remote = new Map((await res.json()).map((o) => [o.name, (o.metadata?.eTag ?? '').replace(/"/g, '')]))

const catalog = readFileSync(join(WEB, 'lib/catalog.ts'), 'utf8')
const names = [...catalog.matchAll(/^  '([a-z0-9-]+)': \{ id:/gm)].map((m) => `${ZIP[m[1]] ?? m[1]}.zip`)
const files = [...new Set([...names, ...remote.keys(), ...Object.keys(OTHER)])].sort()

let todo = 0
for (const file of files) {
  const path = local(file)
  if (!existsSync(path)) { console.log(`  missing here  ${file}  (${path})`); continue }
  const body = readFileSync(path)
  const md5 = createHash('md5').update(body).digest('hex')
  const was = remote.get(file)
  if (was === md5) continue
  todo++
  const what = was ? 'changed' : 'new    '
  if (!upload) { console.log(`  ${what}  ${file}`); continue }
  const put = await fetch(`${URL_}/storage/v1/object/zips/${encodeURIComponent(file)}`, {
    method: 'POST', headers: { ...auth, 'Content-Type': 'application/zip', 'x-upsert': 'true', 'Cache-Control': 'no-cache' }, body,
  })
  console.log(`  ${put.ok ? 'uploaded' : `FAILED ${put.status}`}  ${what.trim()}  ${file}`)
}
console.log(todo ? (upload ? `${todo} done` : `${todo} to upload: run again with --upload`) : 'The bucket is up to date')
