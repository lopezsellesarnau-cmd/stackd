// The free StackD Sounds (5 of the 27): kit/src/components/soundsFree.ts, made from sounds.ts: node scripts/build-sounds-free.mjs
// Same API and the same file name once installed (sounds.ts), so moving up to the pack is just replacing the file.
import { readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const DIR = join(homedir(), 'StackD/kit/src/components')
const FREE = ['boop', 'blink', 'blob', 'yep', 'nope']
let s = readFileSync(join(DIR, 'sounds.ts'), 'utf8')

// the header and the type
s = s.replace(' * StackD Sounds · StackD Kit\n', ' * StackD Sounds (free) · StackD Kit\n * The five free sounds: boop, blink, blob, yep, nope. StackD Pro has all 27 (stackd.codes).\n *\n')
s = s.replace(/export type SoundName =[\s\S]*?\n\n/, `export type SoundName = ${FREE.map((n) => `'${n}'`).join(' | ')}\n\n`)

// the band is Pro: its parts, its notes and its options don't belong here
s = s.replace(/\/\/ ── the band ──[\s\S]*?(?=\/\/ ── the sounds ──)/, '')
s = s.replace(/ \*\n \* And a band:[\s\S]*?drums\.\n/, '').replace(" *   sounds.play('pluck', { note: 'A3' })\n", '')
s = s.replace(/  \/\*\* The band's voices: the note[\s\S]*?duration\?: number\n/, '')
s = s.replace(/\/\/ The note each playing voice[\s\S]*?(?=export const SOUND_NAMES)/, '')
s = s.replaceAll(', hertz(name, pitch, note), Math.max(0.05, duration)', '').replaceAll(', hertz(name, pitch, note), duration', '').replace(' note, duration = 0.35,', '').replace(' note, duration = 0.35,', '').replace(' note?: string | number; duration?: number;', '')
s = s.replace(/, f: number, d: number\) => number \/\/ p: pitch; f, d: .*? Returns how/, ') => number // returns how')
if (/hertz|BASE|\bnote[,?]|Karplus/.test(s)) throw new Error('something of the band is left in the free sounds')

// the sounds: keep the free entries (with the comment above each)
const start = s.indexOf('const SOUNDS: Record<SoundName, Make> = {\n') 
const body0 = s.indexOf('\n', start) + 1, end = s.indexOf('\n}\n', body0)
const chunks = []; let cur = []
for (const line of s.slice(body0, end).split('\n')) {
  cur.push(line)
  // an entry ends on a line that closes it at the top level ("},"), or a one-line entry
  if (/^  [a-zA-Z]+: \(.*\},?$/.test(line) || /^  \},?$/.test(line)) { chunks.push(cur); cur = [] }
}
if (cur.length) chunks.push(cur)
const keep = chunks.filter((c) => { const k = c.find((l) => /^  [a-zA-Z]+: \(/.test(l)); return k && FREE.includes(k.trim().split(':')[0]) })
if (keep.length !== FREE.length) throw new Error(`found ${keep.length} of ${FREE.length} free sounds`)
s = s.slice(0, body0) + keep.flat().join('\n') + s.slice(end)

// the levels
s = s.replace(/const LEVEL: Record<SoundName, number> = \{[\s\S]*?\n\}/, (m) => {
  const vals = Object.fromEntries([...m.matchAll(/(\w+): ([\d.]+)/g)].map((x) => [x[1], x[2]]))
  return `const LEVEL: Record<SoundName, number> = {\n  ${FREE.map((n) => `${n}: ${vals[n]}`).join(', ')},\n}`
})
writeFileSync(join(DIR, 'soundsFree.ts'), s)
console.log('soundsFree.ts:', FREE.join(', '))
