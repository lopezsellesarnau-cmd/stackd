// The big picture on each product page: public/components/<registry-name>.webp, 720 px, from the Gumroad
// thumbnail (~/StackD/kit/release/<store-id>-thumb.png). Run after adding a component: node scripts/build-page-images.mjs
import { readFileSync, mkdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'

const RELEASE = join(homedir(), 'StackD/kit/release')
const OUT = new URL('../public/components/', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })
const src = readFileSync(new URL('../lib/catalog.ts', import.meta.url), 'utf8')
const THUMB = { 'stackd-sounds': 'sounds', 'stackd-sounds-free': 'soundsfree' } // the two sound products have their own thumbnails
let n = 0
for (const [, name, id] of src.matchAll(/'([a-z0-9-]+)': \{ id: '([a-z0-9-]+)'/g)) {
  const png = join(RELEASE, `${THUMB[name] ?? id}-thumb.png`)
  if (!existsSync(png)) { console.log('missing', png); continue }
  execFileSync('cwebp', ['-quiet', '-resize', '720', '0', '-q', '84', png, '-o', join(OUT, `${name}.webp`)])
  n++
}
console.log(`${n} page images → public/components/`)
