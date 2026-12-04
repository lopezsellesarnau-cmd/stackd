/**
 * StackD Sounds · StackD Kit
 * Small interface sounds, made in the browser with Web Audio: no files to load, no licences, and each one can be
 * tuned (pitch, volume) where it's used. Soft and tactile, like the components: taps, pops, a jelly wobble, paper,
 * a swoosh. Never shrill.
 *
 * Off by default: nobody wants a page that beeps by itself. Turn them on with `sounds.setEnabled(true)` (from a
 * switch the user flips); the choice is remembered. `play` from a click or a key press, so the browser allows audio.
 *
 *   import { sounds } from './sounds'
 *   sounds.play('tap')
 *   sounds.play('pop', { pitch: 1.2, volume: 0.5 })
 *
 * No dependencies.
 */

export type SoundName =
  | 'tap' | 'tick' | 'type' | 'pop' | 'toggleOn' | 'toggleOff'
  | 'jelly' | 'swoosh' | 'send' | 'thud' | 'paper' | 'success' | 'error' | 'notify' | 'rainbow'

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

// ── the sounds ──
const SOUNDS: Record<SoundName, Make> = {
  // a soft click, like a fingertip on a good button
  tap: (c, o, t, p) => { noise(c, o, t, 'bandpass', 3200 * p, 1.4, 0.35, 0.001, 0.025); tone(c, o, t, 'sine', 1500 * p, 900 * p, 0.03, 0.12, 0.002, 0.04); return 0.06 },
  // the tiniest tick, for a wheel passing an option
  tick: (c, o, t, p) => { tone(c, o, t, 'sine', 2600 * p, 2200 * p, 0.01, 0.08, 0.001, 0.012); noise(c, o, t, 'highpass', 5000, 0.7, 0.06, 0.001, 0.008); return 0.03 },
  // a key going down: a little thock and its click
  type: (c, o, t, p) => { const v = 0.9 + Math.random() * 0.2; noise(c, o, t, 'bandpass', 1900 * p * v, 1.2, 0.22, 0.001, 0.018); tone(c, o, t, 'sine', 320 * p * v, 180 * p, 0.02, 0.1, 0.001, 0.03); return 0.05 },
  // a bubble popping
  pop: (c, o, t, p) => { tone(c, o, t, 'sine', 620 * p, 170 * p, 0.08, 0.35, 0.002, 0.1); noise(c, o, t, 'bandpass', 2400 * p, 2, 0.08, 0.001, 0.015); return 0.12 },
  // two notes going up, and down
  toggleOn: (c, o, t, p) => { tone(c, o, t, 'triangle', 520 * p, 520 * p, 0, 0.16, 0.004, 0.07); tone(c, o, t + 0.06, 'triangle', 780 * p, 780 * p, 0, 0.16, 0.004, 0.11); return 0.2 },
  toggleOff: (c, o, t, p) => { tone(c, o, t, 'triangle', 780 * p, 780 * p, 0, 0.14, 0.004, 0.07); tone(c, o, t + 0.06, 'triangle', 500 * p, 500 * p, 0, 0.14, 0.004, 0.11); return 0.2 },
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
  // air moving past: something sliding away
  swoosh: (c, o, t, p) => { noise(c, o, t, 'bandpass', 450 * p, 1.1, 0.3, 0.09, 0.2, 2600 * p); return 0.3 },
  // sent: a short rising whoosh with a lift at the end
  send: (c, o, t, p) => { noise(c, o, t, 'bandpass', 700 * p, 1.6, 0.2, 0.04, 0.12, 3200 * p); tone(c, o, t + 0.02, 'sine', 520 * p, 1040 * p, 0.12, 0.1, 0.01, 0.13); return 0.18 },
  // something landing softly, like a file in a folder
  thud: (c, o, t, p) => { tone(c, o, t, 'sine', 150 * p, 52 * p, 0.14, 0.5, 0.003, 0.18); noise(c, o, t, 'lowpass', 500 * p, 0.8, 0.14, 0.002, 0.05); return 0.2 },
  // paper: two or three quick rustles
  paper: (c, o, t, p) => { [0, 0.045, 0.085].forEach((d, i) => noise(c, o, t + d, 'bandpass', (2400 + i * 900) * p, 0.9, 0.16 - i * 0.03, 0.004, 0.035)); return 0.14 },
  // done: two bright notes, a fifth apart
  success: (c, o, t, p) => { tone(c, o, t, 'sine', 1046 * p, 1046 * p, 0, 0.18, 0.004, 0.22); tone(c, o, t + 0.09, 'sine', 1568 * p, 1568 * p, 0, 0.18, 0.004, 0.32); tone(c, o, t + 0.09, 'sine', 3136 * p, 3136 * p, 0, 0.03, 0.004, 0.2); return 0.45 },
  // not quite: two soft low notes going down, never harsh
  error: (c, o, t, p) => { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(o); tone(c, lp, t, 'triangle', 330 * p, 330 * p, 0, 0.22, 0.006, 0.12); tone(c, lp, t + 0.11, 'triangle', 247 * p, 240 * p, 0.15, 0.22, 0.006, 0.2); return 0.35 },
  // something new: a small bell, struck twice
  notify: (c, o, t, p) => {
    for (const [d, f] of [[0, 1320], [0.13, 1760]] as const) {
      tone(c, o, t + d, 'sine', f * p, f * p, 0, 0.16, 0.003, 0.5)
      tone(c, o, t + d, 'sine', f * 2.76 * p, f * 2.76 * p, 0, 0.025, 0.002, 0.18) // the bell's bright partial
    }
    return 0.65
  },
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
  tap: 1.3, tick: 1.6, type: 1.2, pop: 0.7, toggleOn: 1.18, toggleOff: 1.33, jelly: 0.63,
  swoosh: 2.5, send: 1.38, thud: 0.44, paper: 2.4, success: 0.9, error: 0.9, notify: 0.87, rainbow: 1,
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
