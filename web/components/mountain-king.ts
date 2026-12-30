import type { SoundName } from './kit/sounds'

// "In the Hall of the Mountain King" (Grieg, 1875; public domain) for the Bot band: who plays what, and when.
// The same score made public/sounds/mountain-king.m4a (~/StackD/kit/src/drafts/band/band.ts, renderKing), so the
// Bots on /sounds move on their own notes. Change one and the other has to follow.
// t: when, s · v: which Bot · midi: the note (0 for the drums) · d: how long, s · vel: how hard · pan: where, -1 to 1
export type Note = { t: number; v: SoundName; midi: number; d: number; vel: number; pan: number }
export function mountainKing() {
  const T1 = [[0, 59, .5], [.5, 61, .5], [1, 62, .5], [1.5, 64, .5], [2, 66, .5], [2.5, 62, .5], [3, 66, 1], [4, 65, .5], [4.5, 61, .5], [5, 65, 1], [6, 64, .5], [6.5, 60, .5], [7, 64, 1], [8, 59, .5], [8.5, 61, .5], [9, 62, .5], [9.5, 64, .5], [10, 66, .5], [10.5, 62, .5], [11, 66, .5], [11.5, 71, .5], [12, 69, .5], [12.5, 66, .5], [13, 62, .5], [13.5, 66, .5], [14, 69, 2]]
  const T2 = [[0, 66, .5], [.5, 68, .5], [1, 70, .5], [1.5, 71, .5], [2, 73, .5], [2.5, 70, .5], [3, 73, 1], [4, 74, .5], [4.5, 70, .5], [5, 74, 1], [6, 73, .5], [6.5, 70, .5], [7, 73, 1], [8, 66, .5], [8.5, 68, .5], [9, 70, .5], [9.5, 71, .5], [10, 73, .5], [10.5, 70, .5], [11, 73, 1], [12, 74, .5], [12.5, 70, .5], [13, 74, 1], [14, 73, 2]]
  const LEN = 64, bpm = (b: number) => 118 * (232 / 118) ** Math.min(1, Math.max(0, (b - 8) / 52)), tab = [0]; for (let i = 0; i < 2000; i++) tab.push(tab[i] + 60 / bpm(i / 25) / 25)
  const at = (b: number) => .15 + tab[Math.floor(b * 25)] + (tab[Math.floor(b * 25) + 1] - tab[Math.floor(b * 25)]) * (b * 25 % 1), N: Note[] = []
  const add = (b: number, v: SoundName, midi: number, len: number, vel: number, pan = 0) => N.push({ t: at(b), v, midi, d: Math.max(.05, (at(b + len) - at(b)) * .85), vel, pan })
  for (let r = 0; r < 4; r++) { const B = r * 16, dom = r === 1
    for (const [b, m, l] of dom ? T2 : T1) {
      if (r === 0) add(B + b, 'pluck', m - 12, l, .75, -.2)
      if (r === 1) { add(B + b, 'pluck', m - 12, l, .8, -.25); add(B + b, 'tok', m, l, .45, .3) }
      if (r === 2) { add(B + b, 'bwah', m - 12, l, .6, -.15); add(B + b, 'tok', m, l, .6, .3); add(B + b, 'glass', m + 12, l, .28, .45) }
      if (r === 3) { add(B + b, 'bwah', m, l, .72); add(B + b, 'pluck', m - 12, l, .7, -.3); add(B + b, 'whistle', m + 12, l, .42, .35) } }
    for (let b = 0; b < 16; b++) { const root = dom ? 42 : b >= 4 && b < 6 ? 37 : b >= 6 && b < 8 ? 36 : b >= 12 ? 38 : 35, lo = b % 2 ? root + 7 : root
      if (r === 0) { if (b % 2 === 0) add(B + b, 'drop', 71, .5, .28, .4); if (b % 4 === 0) add(B + b, 'growl', root, .5, .35) } else add(B + b, 'growl', lo, .5, [0, .5, .8, .85][r])
      if (r > 0) { if (b % 2 === 0) add(B + b, 'boots', 0, .5, [0, .5, .85, 1][r]); else add(B + b, 'kah', 0, .5, [0, .28, .7, .85][r], .1) }
      if (r > 0) add(B + b + .5, 'tss', 0, .1, [0, .3, .4, .5][r], .35); if (r === 3) { add(B + b, 'tss', 0, .1, .3, -.35); if (b % 4 === 3) add(B + b + .75, 'boots', 0, .2, .7) }
      if (r >= 2 && b % 4 === 0) for (const [i, k] of Array.from([0, 3, 7].entries())) add(B + b, 'choir', root + 24 + k + (dom && k === 3 ? 1 : 0) - (b === 12 && k === 3 ? -1 : 0), 3.6, r === 2 ? .3 : .42, (i - 1) * .4) } }
  // the end: two sudden chords, a silence, and the last one
  for (const [i, b] of Array.from([LEN, LEN + 1, LEN + 3].entries())) { const big = i === 2; for (const m of [47, 54, 59, 62, 66]) { add(b, 'bwah', m, big ? 2.2 : .4, .5, (m % 5 - 2) * .2); if (m > 53) add(b, 'choir', m + 12, big ? 3.5 : .4, .4, (m % 3 - 1) * .4) } add(b, 'growl', 35, big ? 2.5 : .4, 1); add(b, 'boots', 0, .5, 1.1); add(b, 'kah', 0, .5, .9); if (big) { add(b, 'tss', 0, 1, .8); add(b, 'glass', 83, 1, .6, .3) } else add(b + .5, 'zap', 60, .5, .35, .3) }
  N.sort((a, b) => a.t - b.t); return { notes: N, length: at(LEN + 3) + 3.2 }
}
