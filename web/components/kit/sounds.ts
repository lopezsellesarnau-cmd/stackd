/**
 * StackD Sounds · StackD Kit
 * Small interface sounds, made in the browser with Web Audio: no files to load, no licences, and each one can be
 * tuned (pitch, volume) where it's used. Most of them are the Bot saying something tiny: a boop, an "mm-hm", a
 * puzzled "hmm", a "yay". Plus a jelly wobble, a page and a rainbow. Soft, never shrill.
 *
 * And a band: twelve Bots that play music. Pluck, choir, bwah, growl, glass, tok, whistle, drop and zap play any note
 * (`note: 'A3'`), and boots, kah and tss are the drums.
 *
 * Off by default: nobody wants a page that beeps by itself. Turn them on with `sounds.setEnabled(true)` (from a
 * switch the user flips); the choice is remembered. `play` from a click or a key press, so the browser allows audio.
 *
 *   import { sounds } from './sounds'
 *   sounds.play('boop')
 *   sounds.play('blob', { pitch: 1.2, volume: 0.5 })
 *   sounds.play('pluck', { note: 'A3' })
 *
 * No dependencies.
 */

export type SoundName =
  | 'boop' | 'blink' | 'babble' | 'blob' | 'yep' | 'nope'
  | 'jelly' | 'whee' | 'fly' | 'oof' | 'page' | 'yay' | 'hmm' | 'psst' | 'rainbow'
  | 'pluck' | 'choir' | 'bwah' | 'growl' | 'glass' | 'tok' | 'whistle' | 'drop' | 'boots' | 'kah' | 'tss' | 'zap'

export type PlayOptions = {
  /** 0 to 1, on top of the master volume. */
  volume?: number
  /** 1 is the sound as made; 1.2 is a little higher, 0.8 lower. */
  pitch?: number
  /** The band's voices: the note to play, 'C4', 'F#3', 'Bb2' or a MIDI number. The other sounds ignore it. */
  note?: string | number
  /** The band's voices: how long the note is held, s. Default 0.35. */
  duration?: number
  /** Play even when sounds are off (for a sound board or a preview the user asked for). */
  force?: boolean
}

type Make = (c: BaseAudioContext, out: AudioNode, t: number, p: number, f: number, d: number) => number // p: pitch; f, d: the note in Hz and how long it's held (the band). Returns how long it lasts, s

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

// ── the band ──
// What the twelve playing Bots are made of: a held envelope, plain oscillators and filters, a plucked string worked out
// sample by sample, and a warm overdrive for the bass.
const held = (c: BaseAudioContext, o: AudioNode, t: number, peak: number, attack: number, hold: number, release: number) => {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.setValueAtTime(peak, t + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release)
  g.connect(o)
  return g
}
const osc = (c: BaseAudioContext, o: AudioNode, type: OscillatorType, t: number, len: number, f: number, to = f, glide = 0.05) => {
  const x = c.createOscillator()
  x.type = type
  x.frequency.setValueAtTime(f, t)
  if (to !== f) x.frequency.exponentialRampToValueAtTime(to, t + glide)
  x.connect(o); x.start(t); x.stop(t + len)
  return x
}
const filter = (c: BaseAudioContext, o: AudioNode, type: BiquadFilterType, f: number, q = 1) => {
  const x = c.createBiquadFilter()
  x.type = type; x.frequency.value = f; x.Q.value = q
  x.connect(o)
  return x
}
const made = new Map<string, AudioBuffer>() // worked out once per note, then remembered
const buffer = (c: BaseAudioContext, key: string, len: number, fill: (d: Float32Array, rate: number) => void) => {
  const k = `${key}@${c.sampleRate}`
  let b = made.get(k)
  if (!b) { b = c.createBuffer(1, Math.ceil(len * c.sampleRate), c.sampleRate); fill(b.getChannelData(0), c.sampleRate); made.set(k, b) }
  return b
}
const air = (c: BaseAudioContext, o: AudioNode, t: number, len: number) => {
  const s = c.createBufferSource()
  s.buffer = buffer(c, 'air', 1.2, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 })
  s.connect(o); s.start(t, Math.random() * 0.4, len)
}
const vibrato = (c: BaseAudioContext, voices: OscillatorNode[], t: number, len: number, rate: number, depth: number) => {
  const l = c.createOscillator(), g = c.createGain()
  l.frequency.value = rate
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + 0.27)
  l.connect(g); voices.forEach((v) => g.connect(v.frequency))
  l.start(t); l.stop(t + len)
}
let curve: Float32Array<ArrayBuffer> | null = null
const drive = (c: BaseAudioContext, o: AudioNode) => {
  const w = c.createWaveShaper()
  if (!curve) { curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 511.5 - 1) * 2.6) }
  w.curve = curve; w.oversample = '2x'; w.connect(o)
  return w
}
// a plucked string (Karplus–Strong): a burst of soft noise going round and round a loop as long as the note's wave
const string = (d: Float32Array, rate: number, f: number) => {
  const period = rate / f - 0.5, n = Math.floor(period), part = period - n, m = n + 2
  const at = (i: number) => (i >= 0 ? d[i] : 0)
  let soft = 0, top = 0
  for (let i = 0; i < d.length; i++) {
    if (i < m) { soft += (Math.random() * 2 - 1 - soft) * 0.45; d[i] = soft }
    else d[i] = 0.497 * (at(i - n) * (1 - part) + at(i - n - 1) * part + at(i - n - 1) * (1 - part) + at(i - n - 2) * part)
    top = Math.max(top, Math.abs(d[i]))
  }
  for (let i = 0; i < d.length; i++) d[i] *= (0.8 / (top || 1)) * Math.min(1, (d.length - i) / 2000)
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
  // the band. A string pulled by a tiny hand
  pluck: (c, o, t, _p, f) => {
    const s = c.createBufferSource()
    s.buffer = buffer(c, `string ${f.toFixed(2)}`, 0.9, (d, rate) => string(d, rate, f))
    s.connect(filter(c, o, 'highpass', 90)); s.start(t)
    return 0.9
  },
  // a room full of Bots singing "aah": three voices a hair apart, through the vowel
  choir: (c, o, t, _p, f, d) => {
    const g = held(c, o, t, 0.5, 0.07, Math.max(0.02, d - 0.07), 0.28), sum = c.createGain()
    for (const [q, at, k] of [[6, 730, 1.5], [9, 1150, 0.9], [10, 2700, 0.33]]) { const e = c.createGain(); e.gain.value = k; e.connect(g); sum.connect(filter(c, e, 'bandpass', at, q)) }
    const body = c.createGain(); body.gain.value = 0.1; sum.connect(body); body.connect(g)
    vibrato(c, [0.993, 1, 1.008].map((k) => osc(c, sum, 'sawtooth', t, d + 0.4, f * k)), t, d + 0.4, 5.3, f * 0.008)
    return d + 0.35
  },
  // brass with its mouth opening: "bwah"
  bwah: (c, o, t, _p, f, d) => {
    const l = filter(c, held(c, o, t, 0.5, 0.018, d * 0.7, 0.14), 'lowpass', 300, 3.5)
    l.frequency.setValueAtTime(f * 1.5, t); l.frequency.exponentialRampToValueAtTime(Math.min(6500, f * 11), t + 0.07); l.frequency.exponentialRampToValueAtTime(f * 4, t + 0.08 + d)
    for (const k of [0.995, 1.005]) osc(c, l, 'sawtooth', t, d + 0.3, f * 0.97 * k, f * k, 0.04)
    osc(c, l, 'square', t, d + 0.3, f / 2)
    return d * 0.7 + 0.16
  },
  // a bass that chews on its notes
  growl: (c, o, t, _p, f, d) => {
    const g = held(c, o, t, 0.55, 0.006, d * 0.75, 0.1), l = filter(c, drive(c, g), 'lowpass', 200, 9)
    l.frequency.setValueAtTime(1500, t); l.frequency.exponentialRampToValueAtTime(220, t + Math.max(0.12, d * 0.8))
    osc(c, l, 'sawtooth', t, d + 0.2, f); osc(c, l, 'square', t, d + 0.2, f * 1.005)
    const sub = c.createGain(); sub.gain.value = 1.1; sub.connect(g); osc(c, sub, 'sine', t, d + 0.2, f)
    return d * 0.75 + 0.11
  },
  // a Bot made of glass, touched once
  glass: (c, o, t, _p, f) => { for (const [k, a, d] of [[1, 0.42, 0.9], [2.01, 0.12, 0.5], [2.76, 0.14, 0.32], [5.4, 0.06, 0.12]]) if (f * k < 15000) osc(c, held(c, o, t, a, 0.002, 0, d), 'sine', t, d + 0.05, f * k); return 0.9 },
  // a knock on a wooden head
  tok: (c, o, t, _p, f) => { osc(c, held(c, o, t, 0.6, 0.002, 0, 0.2), 'sine', t, 0.25, f); osc(c, held(c, o, t, 0.2, 0.001, 0, 0.045), 'sine', t, 0.08, f * 3.93); air(c, filter(c, held(c, o, t, 0.22, 0.001, 0, 0.014), 'bandpass', 2400, 1.4), t, 0.03); return 0.21 },
  // a whistle, with lips it doesn't have
  whistle: (c, o, t, _p, f, d) => {
    const g = held(c, o, t, 0.36, 0.035, Math.max(0.01, d - 0.04), 0.09), breath = c.createGain()
    vibrato(c, [osc(c, g, 'sine', t, d + 0.2, f * 0.94, f, 0.05)], t, d + 0.2, 5.8, f * 0.012)
    breath.gain.value = 0.35; breath.connect(g); air(c, filter(c, breath, 'bandpass', f, 9), t, Math.min(1, d + 0.15))
    return d + 0.1
  },
  // one drop of water, and the small one after it
  drop: (c, o, t, _p, f) => { osc(c, held(c, o, t, 0.5, 0.003, 0.02, 0.11), 'sine', t, 0.2, f * 0.55, f, 0.05); osc(c, held(c, o, t + 0.075, 0.13, 0.003, 0, 0.09), 'sine', t + 0.075, 0.12, f * 1.4, f * 2, 0.03); return 0.18 },
  // the kick: "boots", from beatboxing
  boots: (c, o, t, p) => { osc(c, held(c, o, t, 0.95, 0.002, 0.02, 0.24), 'sine', t, 0.32, 190 * p, 46 * p, 0.09); air(c, filter(c, held(c, o, t, 0.5, 0.001, 0, 0.022), 'lowpass', 1600, 0.8), t, 0.04); return 0.27 },
  // the snare: a "kah" with a lot of air
  kah: (c, o, t, p) => { air(c, filter(c, held(c, o, t, 0.75, 0.001, 0.012, 0.13), 'bandpass', 1750 * p, 1.1), t, 0.2); air(c, filter(c, held(c, o, t, 0.3, 0.001, 0, 0.17), 'highpass', 4200 * p, 0.7), t, 0.22); osc(c, held(c, o, t, 0.4, 0.001, 0, 0.08), 'triangle', t, 0.12, 250 * p, 165 * p, 0.05); return 0.18 },
  // the hi-hat, through the teeth (held for more than 0.4 s, it stays open)
  tss: (c, o, t, p, _f, d) => { const r = d > 0.4 ? 0.26 : 0.045; air(c, filter(c, filter(c, held(c, o, t, 0.42, 0.002, 0, r), 'highpass', 7000 * p, 0.8), 'peaking', 9200 * p, 3), t, 0.32); return r + 0.01 },
  // "pew": for when something disappears
  zap: (c, o, t, _p, f) => {
    const l = filter(c, held(c, o, t, 0.5, 0.002, 0.03, 0.2), 'lowpass', 5000, 8)
    l.frequency.setValueAtTime(8000, t); l.frequency.exponentialRampToValueAtTime(300, t + 0.2)
    osc(c, l, 'sawtooth', t, 0.3, f * 7, f * 0.5, 0.19); osc(c, l, 'square', t, 0.3, f * 7.06, f * 0.5, 0.19)
    return 0.24
  },
}

// The note each playing voice has by itself (MIDI: 60 is middle C)
const BASE: Partial<Record<SoundName, number>> = { pluck: 59, choir: 62, bwah: 50, growl: 35, glass: 83, tok: 71, whistle: 83, drop: 74, zap: 60 }
const STEPS: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }
const midi = (n: string | number) => {
  if (typeof n === 'number') return n
  const m = /^([a-g])([#b]?)(-?\d)$/i.exec(n.trim())
  return m ? STEPS[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + (Number(m[3]) + 1) * 12 : 60 // not a note: middle C
}
const hertz = (name: SoundName, pitch: number, note?: string | number) => 440 * 2 ** ((midi(note ?? BASE[name] ?? 60) - 69) / 12) * pitch

export const SOUND_NAMES = Object.keys(SOUNDS) as SoundName[]

// Each sound's level, measured (RMS) and evened out so they sit together: the small ones that repeat a lot
// (tick, type) a little under the rest, nothing much louder than a tap.
const LEVEL: Record<SoundName, number> = {
  boop: 1.32, blink: 3.76, babble: 0.66, blob: 1.16, yep: 0.44, nope: 0.56, jelly: 0.63,
  whee: 0.56, fly: 0.67, oof: 0.56, page: 1.8, yay: 0.48, hmm: 0.44, psst: 0.68, rainbow: 1,
  pluck: 0.29, choir: 0.33, bwah: 0.11, growl: 0.12, glass: 0.27, tok: 0.32, whistle: 0.2, drop: 0.28, boots: 0.23, kah: 0.33, tss: 0.45, zap: 0.13,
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
  play(name: SoundName, { volume: v = 1, pitch = 1, note, duration = 0.35, force = false }: PlayOptions = {}) {
    if ((!enabled && !force) || typeof window === 'undefined') return
    const { c, o } = out()
    const g = c.createGain(); g.gain.value = Math.max(0, Math.min(1, v)) * LEVEL[name]; g.connect(o)
    SOUNDS[name](c, g, c.currentTime + 0.005, pitch, hertz(name, pitch, note), Math.max(0.05, duration))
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
  async render(name: SoundName, { pitch = 1, note, duration = 0.35, sampleRate = 48000 }: { pitch?: number; note?: string | number; duration?: number; sampleRate?: number } = {}) {
    const probe = new OfflineAudioContext(1, sampleRate, sampleRate)
    const length = SOUNDS[name](probe, probe.destination, 0, pitch, hertz(name, pitch, note), duration) + 0.05
    const c = new OfflineAudioContext(1, Math.ceil(length * sampleRate), sampleRate)
    const g = c.createGain(); g.gain.value = 0.9 * LEVEL[name]; g.connect(c.destination)
    SOUNDS[name](c, g, 0.002, pitch, hertz(name, pitch, note), duration)
    return c.startRendering()
  },
}
