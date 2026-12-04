/**
 * StackD Sounds · StackD Kit
 * Small interface sounds, made in the browser with Web Audio: no files to load, no licences, and each one can be
 * tuned (pitch, volume) where it's used. Most of them are the Bot saying something tiny: a boop, an "mm-hm", a
 * puzzled "hmm", a "yay". Plus a jelly wobble, a page and a rainbow. Soft, never shrill.
 *
 * Off by default: nobody wants a page that beeps by itself. Turn them on with `sounds.setEnabled(true)` (from a
 * switch the user flips); the choice is remembered. `play` from a click or a key press, so the browser allows audio.
 *
 *   import { sounds } from './sounds'
 *   sounds.play('boop')
 *   sounds.play('blob', { pitch: 1.2, volume: 0.5 })
 *
 * No dependencies.
 */

export type SoundName =
  | 'boop' | 'blink' | 'babble' | 'blob' | 'yep' | 'nope'
  | 'jelly' | 'whee' | 'fly' | 'oof' | 'page' | 'yay' | 'hmm' | 'psst' | 'rainbow'

export type PlayOptions = {
  /** 0 to 1, on top of the master volume. */
  volume?: number
  /** 1 is the sound as made; 1.2 is a little higher, 0.8 lower. */
  pitch?: number
  /** Play even when sounds are off (for a sound board or a preview the user asked for). */
  force?: boolean
}

type Make = (c: BaseAudioContext, out: AudioNode, t: number, p: number) => number // returns how long it lasts, s

// ── the pieces every sound is made of ──
const envelope = (c: BaseAudioContext, out: AudioNode, t: number, peak: number, attack: number, decay: number) => {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  g.connect(out)
  return g
}
const tone = (c: BaseAudioContext, out: AudioNode, t: number, type: OscillatorType, from: number, to: number, glide: number, peak: number, attack: number, decay: number) => {
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + glide)
  o.connect(envelope(c, out, t, peak, attack, decay))
  o.start(t)
  o.stop(t + attack + decay + 0.02)
  return o
}
let noiseBuf: AudioBuffer | null = null
const noise = (c: BaseAudioContext, out: AudioNode, t: number, filter: BiquadFilterType, freq: number, q: number, peak: number, attack: number, decay: number, sweepTo?: number) => {
  if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
    noiseBuf = c.createBuffer(1, Math.round(c.sampleRate * 0.6), c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const s = c.createBufferSource()
  s.buffer = noiseBuf
  const f = c.createBiquadFilter()
  f.type = filter; f.Q.value = q
  f.frequency.setValueAtTime(freq, t)
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay)
  s.connect(f); f.connect(envelope(c, out, t, peak, attack, decay))
  s.start(t, Math.random() * 0.3)
  s.stop(t + attack + decay + 0.02)
}

// ── the Bot's voice ──
// Most StackD sounds are the Bot saying something tiny: a soft buzz (its voice) through two resonances that shape it
// into a vowel (its mouth), the way a voice does. "mm", "oo", "ah", "ee". Short enough to stay a sound, not a word.
type Vowel = 'mm' | 'u' | 'o' | 'a' | 'e' | 'i'
const VOWELS: Record<Vowel, [number, number]> = { mm: [280, 900], u: [330, 820], o: [480, 860], a: [760, 1220], e: [480, 1900], i: [310, 2250] }
type Say = {
  /** the voice's pitch at the start and the end, Hz */
  from: number; to: number
  /** how long the syllable lasts, s */
  dur: number
  /** the mouth: a vowel, or a vowel moving to another */
  vowel: Vowel | [Vowel, Vowel]
  peak?: number
  /** a little breath in the voice, 0 to 1 */
  breath?: number
}
const say = (c: BaseAudioContext, out: AudioNode, t: number, p: number, { from, to, dur, vowel, peak = 0.5, breath = 0 }: Say) => {
  const [v0, v1] = Array.isArray(vowel) ? vowel : [vowel, vowel]
  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.012, dur * 0.25))
  env.gain.setValueAtTime(peak, t + dur * 0.55)
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = v0 === 'mm' || v1 === 'mm' ? 1400 : 3800
  soft.connect(env); env.connect(out)
  const osc = c.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(from * p, t)
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to * p, t + dur)
  VOWELS[v0].forEach((f, k) => {
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = k ? 11 : 7
    bp.frequency.setValueAtTime(f, t)
    bp.frequency.linearRampToValueAtTime(VOWELS[v1][k], t + dur * 0.8)
    const g = c.createGain(); g.gain.value = k ? 0.55 : 1
    osc.connect(bp); bp.connect(g); g.connect(soft)
  })
  osc.start(t); osc.stop(t + dur + 0.02)
  if (breath) noise(c, soft, t, 'bandpass', VOWELS[v0][1], 2, breath * 0.4, 0.01, dur * 0.8)
}

// ── the sounds ──
const SOUNDS: Record<SoundName, Make> = {
  // a boop on the Bot's nose: a tiny "oo", for buttons
  boop: (c, o, t, p) => { say(c, o, t, p, { from: 560, to: 430, dur: 0.07, vowel: ['u', 'o'] }); tone(c, o, t, 'sine', 1200 * p, 800 * p, 0.02, 0.05, 0.001, 0.02); return 0.08 },
  // the Bot blinking: the smallest "i", for a wheel passing an option
  blink: (c, o, t, p) => { say(c, o, t, p, { from: 980, to: 900, dur: 0.028, vowel: 'i', peak: 0.4 }); return 0.035 },
  // every key a different little syllable, like the Bot mumbling along as you type
  babble: (c, o, t, p) => {
    const vs: Vowel[] = ['a', 'e', 'o', 'u', 'i'], v = vs[Math.floor(Math.random() * vs.length)], f = 330 + Math.random() * 110
    say(c, o, t, p, { from: f, to: f * 0.92, dur: 0.045, vowel: v, peak: 0.42 }); return 0.05
  },
  // a blob of ink landing: "bwop", for likes and chips
  blob: (c, o, t, p) => { say(c, o, t, p, { from: 240, to: 520, dur: 0.085, vowel: ['o', 'u'] }); return 0.09 },
  // "mm-hm": yes, on
  yep: (c, o, t, p) => { say(c, o, t, p, { from: 300, to: 300, dur: 0.075, vowel: 'mm', peak: 0.55 }); say(c, o, t + 0.1, p, { from: 400, to: 470, dur: 0.11, vowel: ['mm', 'o'], peak: 0.55 }); return 0.22 },
  // "mm-mm": no, off
  nope: (c, o, t, p) => { say(c, o, t, p, { from: 420, to: 420, dur: 0.075, vowel: 'mm', peak: 0.55 }); say(c, o, t + 0.1, p, { from: 330, to: 280, dur: 0.11, vowel: 'mm', peak: 0.55 }); return 0.22 },
  // a jelly wobble: a low note that bends down and shivers as it settles
  jelly: (c, o, t, p) => {
    const osc = c.createOscillator(), lfo = c.createOscillator(), depth = c.createGain(), lp = c.createBiquadFilter()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(360 * p, t); osc.frequency.exponentialRampToValueAtTime(210 * p, t + 0.12)
    lfo.frequency.value = 13; depth.gain.setValueAtTime(26 * p, t); depth.gain.exponentialRampToValueAtTime(0.5, t + 0.38)
    lfo.connect(depth); depth.connect(osc.frequency)
    lp.type = 'lowpass'; lp.frequency.value = 1400
    osc.connect(lp); lp.connect(envelope(c, o, t, 0.32, 0.008, 0.38))
    osc.start(t); lfo.start(t); osc.stop(t + 0.42); lfo.stop(t + 0.42)
    return 0.42
  },
  // "wheee": the Bot sliding away, to dismiss or slide
  whee: (c, o, t, p) => { say(c, o, t, p, { from: 380, to: 900, dur: 0.26, vowel: ['e', 'i'], peak: 0.45, breath: 0.4 }); noise(c, o, t + 0.05, 'bandpass', 700 * p, 1.2, 0.08, 0.06, 0.18, 3000 * p); return 0.3 },
  // off it flies: "oo-ee" going up, for a message sent
  fly: (c, o, t, p) => { say(c, o, t, p, { from: 330, to: 720, dur: 0.17, vowel: ['u', 'i'], peak: 0.45 }); noise(c, o, t, 'bandpass', 900 * p, 1.4, 0.07, 0.03, 0.12, 3200 * p); return 0.2 },
  // "oof": something heavy, like a file dropped in a folder
  oof: (c, o, t, p) => { say(c, o, t, p, { from: 230, to: 150, dur: 0.13, vowel: ['o', 'u'], peak: 0.55, breath: 0.3 }); tone(c, o, t, 'sine', 120 * p, 50 * p, 0.12, 0.35, 0.003, 0.14); return 0.16 },
  // a page flicked over: one quick brush and the paper settling
  page: (c, o, t, p) => { noise(c, o, t, 'bandpass', 1500 * p, 0.8, 0.2, 0.03, 0.06, 5200 * p); noise(c, o, t + 0.075, 'lowpass', 700 * p, 0.7, 0.12, 0.004, 0.05); return 0.14 },
  // "ya-ay!": it worked
  yay: (c, o, t, p) => {
    say(c, o, t, p, { from: 440, to: 460, dur: 0.09, vowel: 'a', peak: 0.5 })
    say(c, o, t + 0.12, p, { from: 560, to: 720, dur: 0.22, vowel: ['a', 'e'], peak: 0.5 })
    tone(c, o, t + 0.13, 'sine', 1440 * p, 1440 * p, 0, 0.05, 0.004, 0.3)
    return 0.4
  },
  // "hmm?": not quite, puzzled rather than cross; never harsh
  hmm: (c, o, t, p) => { say(c, o, t, p, { from: 270, to: 200, dur: 0.34, vowel: 'mm', peak: 0.6 }); return 0.36 },
  // "psst, hey": something new
  psst: (c, o, t, p) => { noise(c, o, t, 'highpass', 4200, 0.7, 0.12, 0.02, 0.1); say(c, o, t + 0.15, p, { from: 480, to: 640, dur: 0.12, vowel: ['e', 'i'], peak: 0.5 }); return 0.3 },
  // paid, sent, all done: seven notes climbing like the bands of a rainbow, then a warm chord that glows and fades
  rainbow: (c, o, t, p) => {
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.5; lp.connect(o)
    // C major pentatonic, two octaves up: each band a little brighter and a little longer than the last
    ;[523.25, 659.25, 783.99, 880, 1046.5, 1318.5, 1568].forEach((f, i) => {
      const d = i * 0.05
      tone(c, lp, t + d, 'sine', f * p, f * p, 0, 0.13 - i * 0.008, 0.003, 0.3 + i * 0.05)
      tone(c, lp, t + d, 'triangle', f * 2 * p, f * 2 * p, 0, 0.018, 0.002, 0.08) // a glassy edge on each note
    })
    // the glow: a soft major chord (with the ninth) swelling under the last notes, each voice doubled a hair apart
    // so it shimmers
    const glow = t + 0.26
    for (const f of [261.63, 392, 523.25, 587.33, 659.25]) for (const k of [0.997, 1.003]) tone(c, lp, glow, 'sine', f * k * p, f * k * p, 0, 0.026, 0.09, 0.85)
    // and a little air sparkling on top
    noise(c, lp, t + 0.3, 'bandpass', 5000 * p, 3, 0.025, 0.04, 0.24, 8000 * p)
    return 1.25
  },
}

export const SOUND_NAMES = Object.keys(SOUNDS) as SoundName[]

// Each sound's level, measured (RMS) and evened out so they sit together: the small ones that repeat a lot
// (tick, type) a little under the rest, nothing much louder than a tap.
const LEVEL: Record<SoundName, number> = {
  boop: 1.32, blink: 3.76, babble: 0.66, blob: 1.16, yep: 0.44, nope: 0.56, jelly: 0.63,
  whee: 0.56, fly: 0.67, oof: 0.56, page: 1.8, yay: 0.48, hmm: 0.44, psst: 0.68, rainbow: 1,
}

// ── the player ──
const KEY = 'stackd:sound'
let ctx: AudioContext | null = null
let master: GainNode | null = null
let volume = 0.7
let enabled = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === 'on'
const listeners = new Set<(on: boolean) => void>()

const out = () => {
  if (!ctx) {
    // Interface sounds follow the iPhone's silent switch and mix with the user's music ("ambient", Safari 16.4+).
    // Without this, Safari can play Web Audio even in silent mode.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'ambient'
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    // a gentle limiter, so stacked sounds never clip
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.002; comp.release.value = 0.12
    master = ctx.createGain(); master.gain.value = volume
    master.connect(comp); comp.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return { c: ctx, o: master! }
}

export const sounds = {
  /** Play a sound now. Silent while sounds are off, unless `force`. */
  play(name: SoundName, { volume: v = 1, pitch = 1, force = false }: PlayOptions = {}) {
    if ((!enabled && !force) || typeof window === 'undefined') return
    const { c, o } = out()
    const g = c.createGain(); g.gain.value = Math.max(0, Math.min(1, v)) * LEVEL[name]; g.connect(o)
    SOUNDS[name](c, g, c.currentTime + 0.005, pitch)
  },
  /** Turn sounds on or off; remembered in this browser. */
  setEnabled(on: boolean) {
    enabled = on
    try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ }
    listeners.forEach((f) => f(on))
  },
  isEnabled: () => enabled,
  /** Master volume, 0 to 1. */
  setVolume(v: number) { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = volume },
  /** Hear when sounds are turned on or off (for a switch). Returns a function to stop listening. */
  subscribe(f: (on: boolean) => void) { listeners.add(f); return () => { listeners.delete(f) } },
  /** Render a sound to an AudioBuffer (to save it as a file, or draw it). */
  async render(name: SoundName, { pitch = 1, sampleRate = 48000 }: { pitch?: number; sampleRate?: number } = {}) {
    const probe = new OfflineAudioContext(1, sampleRate, sampleRate)
    const length = SOUNDS[name](probe, probe.destination, 0, pitch) + 0.05
    const c = new OfflineAudioContext(1, Math.ceil(length * sampleRate), sampleRate)
    const g = c.createGain(); g.gain.value = 0.9 * LEVEL[name]; g.connect(c.destination)
    SOUNDS[name](c, g, 0.002, pitch)
    return c.startRendering()
  },
}
