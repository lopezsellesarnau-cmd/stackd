// Builds the sound downloads in ~/StackD/kit/release from kit/src/components/sounds.ts, in one go:
//   node scripts/build-sounds.mjs
// 1. soundsFree.ts again (scripts/build-sounds-free.mjs)
// 2. stackd-sound-<name>/ + .zip for every sound: README, sounds.ts (the free five for a free sound, all of them
//    for a Pro one) and its WAV, rendered here with node-web-audio-api (same as the browser's OfflineAudioContext)
// 3. stackd-sounds/ (all, with wav/), stackd-sounds-free/ and stackd-bot-paywall/ (it carries the free sounds), + zips
// 4. the same folders inside pro/stackd-pro.zip
// Then: node scripts/build-registry.mjs, node scripts/sync-zips.mjs --upload, and the Pro zip to Polar.
// A new sound also needs its entry in SoundCard.tsx (label, about) and SoundOrb.tsx (look), here and in the kit,
// in lib/catalog.ts (sound-<name>), and a page picture (release/snd-<name>-thumb.png, then build-page-images.mjs).
// Needs Node 23.6+ (it loads sounds.ts as it is).
import { OfflineAudioContext } from 'node-web-audio-api'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

globalThis.OfflineAudioContext = OfflineAudioContext
globalThis.window = {} // sounds.ts only touches window when it plays
// The same bytes on every run, so sync-zips only uploads what really changed: a fixed seed for the noise (and
// Babble's vowel) while rendering, and a fixed date on every file before zipping.
let seed = 20261204
Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const DATE = new Date('2026-12-04T12:00:00Z')
const stamp = (p) => { if (fs.statSync(p).isDirectory()) for (const f of fs.readdirSync(p)) stamp(join(p, f)); fs.utimesSync(p, DATE, DATE) }
const K = join(homedir(), 'StackD/kit'), R = join(K, 'release'), C = join(K, 'src/components')
execFileSync('node', [new URL('./build-sounds-free.mjs', import.meta.url).pathname], { stdio: 'inherit' })
// a copy outside the kit, so Node reads it as a plain ES module whatever the kit's package.json says
const copy = join(fs.mkdtempSync(join(tmpdir(), 'stackd-sounds-')), 'sounds.ts')
fs.copyFileSync(join(C, 'sounds.ts'), copy)
const { sounds, SOUND_NAMES } = await import(copy)
// the free five: the same list as FREE_SOUNDS in SoundCard.tsx
const FREE = [...fs.readFileSync(join(C, 'SoundCard.tsx'), 'utf8').match(/FREE_SOUNDS: SoundName\[\] = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1])
const card = fs.readFileSync(join(C, 'SoundCard.tsx'), 'utf8')
const NOTES = [...card.match(/PLAYS_NOTES: SoundName\[\] = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) // the ones that play any note
const BAND = [...card.match(/BAND: SoundName\[\] = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1])
const INFO = Object.fromEntries([...card.matchAll(/^  (\w+): \{ label: '([^']+)', about: '([^']+)' \},$/gm)].map(([, n, label, about]) => [n, { label, about }]))
const full = fs.readFileSync(join(C, 'sounds.ts'), 'utf8'), free = fs.readFileSync(join(C, 'soundsFree.ts'), 'utf8')
const wav = (buf) => {
  const d = buf.getChannelData(0), sr = buf.sampleRate, b = Buffer.alloc(44 + d.length * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + d.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22)
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(d.length * 2, 40)
  for (let i = 0; i < d.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, d[i])) * 32767), 44 + i * 2)
  return b
}
const WAVS = {}
for (const n of SOUND_NAMES) WAVS[n] = wav(await sounds.render(n))
const fresh = (dir) => { fs.rmSync(join(R, dir), { recursive: true, force: true }); fs.mkdirSync(join(R, dir), { recursive: true }); return join(R, dir) }
const zip = (dir) => { const z = join(R, `${dir}.zip`); fs.rmSync(z, { force: true }); stamp(join(R, dir)); execFileSync('zip', ['-qrX', z, dir, '-x', '*.DS_Store'], { cwd: R }) }
const LICENCE = `## Licence\n\nUse the sound, the code and the WAV in personal and commercial projects. Don't resell or share them on their own.\n`
const API = `| | What it does |\n| --- | --- |\n| \`sounds.play(name, { volume, pitch, force })\` | Plays a sound. \`volume\` 0 to 1, \`pitch\` around 1 (1.2 is higher). \`force\` plays it even when sounds are off (for previews). |\n| \`sounds.setEnabled(on)\` / \`sounds.isEnabled()\` | Turns sounds on or off; remembered in localStorage (\`stackd:sound\`). |\n| \`sounds.setVolume(v)\` | The master volume, 0 to 1. |\n| \`sounds.subscribe(fn)\` | Called when sounds are turned on or off (to update your switch). |\n| \`sounds.render(name)\` | Renders a sound offline to an AudioBuffer (to draw its waveform or save it). |\n`

// one folder per sound
for (const n of SOUND_NAMES) {
  const isFree = FREE.includes(n), { label, about } = INFO[n], dir = `stackd-sound-${n}`, d = fresh(dir)
  fs.writeFileSync(join(d, 'sounds.ts'), isFree ? free : full)
  fs.writeFileSync(join(d, `stackd-${n}.wav`), WAVS[n])
  fs.writeFileSync(join(d, 'README.md'), `# ${label} · a StackD sound

${about.replace(/^./, (c) => c.toUpperCase())}. Made in the browser with Web Audio: nothing to load, no licences to track, and you can tune its pitch and volume where you use it. ${BAND.includes(n) ? 'It belongs to the band: twelve Bots that play music, nine with any note and three drums.' : 'Most StackD sounds are the Bot saying something tiny, a soft voice shaped into a vowel.'}

${isFree ? 'Free. `sounds.ts` holds the five free sounds (boop, blink, blob, yep, nope), so the other four come with it.' : 'Part of StackD Pro. `sounds.ts` holds every StackD sound, so the others come with it.'}

## Use

1. Copy \`sounds.ts\` into your project (for example \`components/\`).
2. Turn sounds on from a switch the user flips, and play it from a click or a key press:

\`\`\`ts
import { sounds } from './components/sounds'

sounds.setEnabled(true)                       // from your sound switch; the choice is remembered
sounds.play('${n}')                       // on a click
${NOTES.includes(n) ? `sounds.play('${n}', { note: 'A3', duration: 0.4 }) // any note, held as long as you want` : `sounds.play('${n}', { pitch: 1.2, volume: 0.5 }) // tuned where you use it`}
\`\`\`

Sounds are off by default: nobody wants a page that beeps by itself. Browsers only allow audio that starts from a click or a key press, so call \`play\` there (Safari is strict about it).

## API

${API}${NOTES.includes(n) ? `| \`sounds.play('${n}', { note, duration })\` | The note (\`'C4'\`, \`'F#3'\`, \`'Bb2'\` or a MIDI number) and how long it is held, in seconds. |
` : ''}
## The WAV

\`stackd-${n}.wav\` is the same sound as a file (48 kHz, mono), for apps, videos or tools that need audio files.

${LICENCE}`)
  zip(dir)
}

// all of them, and the free five
{
  const d = fresh('stackd-sounds'); fs.mkdirSync(join(d, 'wav'))
  fs.writeFileSync(join(d, 'sounds.ts'), full)
  for (const n of SOUND_NAMES) fs.writeFileSync(join(d, 'wav', `stackd-${n}.wav`), WAVS[n])
  fs.writeFileSync(join(d, 'README.md'), `# StackD Sounds · all of them

${SOUND_NAMES.length} small interface sounds, made in the browser with Web Audio: no audio files to load, no licences to track, and each one can be tuned (pitch, volume) where you use it. Most of them are the Bot saying something tiny: a boop, an "mm-hm", a puzzled "hmm", a "yay". Plus a jelly wobble, a page and a rainbow. And a band of twelve Bots that play music: nine play any note (\`note: 'A3'\`), three are the drums.

${SOUND_NAMES.join(' · ')}

Also here: a WAV file of every sound (\`wav/\`), for apps, videos or tools that need audio files.

## Use

1. Copy \`sounds.ts\` into your project (for example \`components/\`).
2. Turn sounds on from a switch the user flips, and play one from a click or a key press:

\`\`\`ts
import { sounds } from './components/sounds'

sounds.setEnabled(true)                          // from your sound switch; the choice is remembered
sounds.play('boop')                              // on a click
sounds.play('yay', { pitch: 1.2, volume: 0.5 })  // tuned where you use it
\`\`\`

## API

${API}| \`sounds.play(name, { note, duration })\` | The band only: the note (\`'C4'\`, \`'F#3'\`, \`'Bb2'\` or a MIDI number) and how long it is held, in seconds. |
| \`SOUND_NAMES\` | All the names. |

Every sound is levelled to sit with the others, and a soft limiter on the master keeps them from clipping.

## Coming from the free sounds

The free version (boop, blink, blob, yep, nope) has the same file name and the same API: replace the file and the others are there.

${LICENCE}`)
  zip('stackd-sounds')
}
{
  const d = fresh('stackd-sounds-free')
  fs.writeFileSync(join(d, 'sounds.ts'), free)
  fs.writeFileSync(join(d, 'README.md'), `# StackD Sounds (free) · 5 interface sounds

Five small interface sounds, made in the browser with Web Audio: no audio files, no licences, and each one can be tuned (pitch, volume) where you use it. The Bot saying something tiny.

${FREE.join(' · ')}

## Use

1. Copy \`sounds.ts\` into your project (for example \`components/\`).
2. Turn sounds on from a switch the user flips, and play one from a click or a key press:

\`\`\`ts
import { sounds } from './components/sounds'

sounds.setEnabled(true)                          // from your sound switch; the choice is remembered
sounds.play('boop')                              // on a click
sounds.play('blob', { pitch: 1.2, volume: 0.5 }) // tuned where you use it
\`\`\`

Sounds are off by default. Browsers only allow audio that starts from a click or a key press, so call \`play\` there.

## API

${API}
## All of them

StackD Pro has all ${SOUND_NAMES.length} (${SOUND_NAMES.filter((n) => !FREE.includes(n)).join(', ')}) and a WAV of each, at stackd.codes. Same file name and API: replace \`sounds.ts\` and they're there.

${LICENCE}`)
  zip('stackd-sounds-free')
}
// the paywall carries the free sounds
fs.writeFileSync(join(R, 'stackd-bot-paywall/sounds.ts'), free); fs.writeFileSync(join(R, 'stackd-bot-paywall/BotPaywall.tsx'), "'use client'\n\n" + fs.readFileSync(join(C, 'BotPaywall.tsx'), 'utf8')); zip('stackd-bot-paywall')

// the Pro zip: its sounds and its paywall, replaced
{
  const pro = join(R, 'pro/stackd-pro.zip'), stage = fs.mkdtempSync(join(tmpdir(), 'stackd-pro-'))
  try { execFileSync('zip', ['-q', '-d', pro, 'stackd-pro/components/sounds/*', 'stackd-pro/components/bot-paywall/*']) } catch { /* not there yet */ }
  for (const [dir, folder] of [['stackd-sounds', 'sounds'], ['stackd-bot-paywall', 'bot-paywall']]) {
    fs.mkdirSync(join(stage, 'stackd-pro/components', folder), { recursive: true })
    fs.cpSync(join(R, dir), join(stage, 'stackd-pro/components', folder, dir), { recursive: true })
  }
  stamp(join(stage, 'stackd-pro'))
  execFileSync('zip', ['-qr', pro, 'stackd-pro', '-x', '*.DS_Store'], { cwd: stage })
}
console.log(`${SOUND_NAMES.length} sounds → release (each one, all, the free five, the paywall and the Pro zip)`)
