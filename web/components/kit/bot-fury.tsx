'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Bot Fury · StackD Kit (Pro)
 * The StackD Bot as a real 3D solid with a short coat of fur, like a cat's. Ten bodies (the 2D Bot's shapes as round
 * solids, plus a dodecahedron and an icosahedron with edges rounded just a little), six colours.
 *
 * How the fur works: the body is drawn FUR_N more times, each shell a little further out. Each shell keeps only the
 * strands that are still that long, and each strand gets thinner towards its tip. The coat is combed down and back,
 * each strand has its own length and shade, slow patches make some areas longer and lighter, roots are dark and tips
 * light, with a highlight stretched across the strands.
 *
 * The eyes are flat, painted into the coat like the 2D Bot's: no hair on them, and the hair gets shorter at their
 * edge. It looks at the cursor with critically damped springs (no wobble, no lag), leans a little as it turns, hops
 * when clicked and blinks now and then. Nothing is drawn while it is still: the loop stops at rest and when off screen.
 *
 * `createBotFury(canvas)` is the whole thing without React (the StackD Bot Mac app runs this same code).
 */

export const FURY_SHAPES = ['sphere', 'dodeca', 'icosa', 'squircle', 'pill', 'arch', 'drop', 'triangle', 'cloud', 'clover'] as const
export type FuryShape = (typeof FURY_SHAPES)[number]
/** Cat grey, then the StackD palette */
export const FURY_COLORS = ['#A9AEB6', '#04CA73', '#1183FF', '#FE9903', '#01BCA7', '#FF329E'] as const

export type FuryOptions = {
  shape?: FuryShape
  /** Any CSS colour. Default the StackD blue. */
  color?: string
  /** Look around by itself (and hop now and then) when nobody is pointing at it. Default false. */
  wander?: boolean
  /** Blink now and then. Default true. */
  blink?: boolean
  /** A soft contact shadow on the floor under it. Off to float it over anything, like on the Mac desktop. Default true. */
  shadow?: boolean
}

export type Fury = {
  set(o: FuryOptions): void
  /** Look at a point given in the canvas's own CSS pixels (it may be far outside the canvas). null = look ahead. */
  look(x: number | null, y?: number): void
  hop(): void
  /** true if (x, y), in canvas CSS pixels, is on the bot */
  hit(x: number, y: number): boolean
  resize(w: number, h: number, pixelRatio?: number): void
  /** Stop and start drawing (e.g. off screen). */
  pause(on: boolean): void
  dispose(): void
}

type V3 = THREE.Vector3
type Implicit = (p: V3) => number

const R = 1.05
const FUR_N = 32
const FUR_LEN = 0.075

// ── Bodies ────────────────────────────────────────────────────────────────────────────────────────────────────────
// All sit with their lowest point at y = -R, about the size of the sphere, and come with an implicit function
// (negative inside) used to put the eyes on the surface.

function grad(f: Implicit, p: V3, e = 0.002) {
  const a = new THREE.Vector3(), d = (dx: number, dy: number, dz: number) => f(a.set(p.x + dx, p.y + dy, p.z + dz))
  return new THREE.Vector3(d(e, 0, 0) - d(-e, 0, 0), d(0, e, 0) - d(0, -e, 0), d(0, 0, e) - d(0, 0, -e)).normalize()
}

// Polyhedra with edges rounded just a little: the solid is shrunk by `round`, and every point of a dense mesh of the
// sharp solid is moved to (closest point on the shrunk solid) + round · (direction to it). Faces stay flat, edges and
// corners become a thin rounded band, and the normal there is exact.
function roundedPoly(base: THREE.BufferGeometry, circ: number, round: number) {
  const pos = base.getAttribute('position'), tris: V3[][] = []
  const V = (i: number) => new THREE.Vector3().fromBufferAttribute(pos, i)
  for (let i = 0; i < pos.count; i += 3) tris.push([V(i), V(i + 1), V(i + 2)])
  const nOf = (t: V3[]) => new THREE.Triangle(t[0], t[1], t[2]).getNormal(new THREE.Vector3())
  // one face straight to the front, turned so a corner of it points down
  const q = new THREE.Quaternion().setFromUnitVectors(nOf(tris[0]), new THREE.Vector3(0, 0, 1))
  for (const t of tris) for (const v of t) v.applyQuaternion(q)
  const front = tris.filter((t) => nOf(t).z > 0.999).flat()
  const c = front.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(front.length)
  const far = front.reduce((a, v) => (v.distanceTo(c) > a.distanceTo(c) ? v : a))
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2 - Math.atan2(far.y - c.y, far.x - c.x))
  for (const t of tris) for (const v of t) v.applyQuaternion(qz).multiplyScalar(circ)
  const planes: { n: V3; d: number }[] = []
  for (const t of tris) {
    const n = nOf(t), d = n.dot(t[0])
    if (!planes.some((p) => p.n.dot(n) > 0.999)) planes.push({ n, d })
  }
  const k = (planes[0].d - round) / planes[0].d
  const inner = tris.map((t) => new THREE.Triangle(...(t.map((v) => v.clone().multiplyScalar(k)) as [V3, V3, V3])))
  const g = new THREE.IcosahedronGeometry(1, 44), P = g.getAttribute('position'), N = new Float32Array(P.count * 3)
  const u = new THREE.Vector3(), p = new THREE.Vector3(), qq = new THREE.Vector3(), best = new THREE.Vector3()
  for (let i = 0; i < P.count; i++) {
    u.fromBufferAttribute(P, i).normalize()
    let t = Infinity
    for (const pl of planes) { const cs = pl.n.dot(u); if (cs > 1e-6) t = Math.min(t, pl.d / cs) }
    p.copy(u).multiplyScalar(t)
    let bd = Infinity
    for (const tr of inner) { tr.closestPointToPoint(p, qq); const d = qq.distanceToSquared(p); if (d < bd) { bd = d; best.copy(qq) } }
    const n = p.clone().sub(best).normalize()
    p.copy(best).addScaledVector(n, round)
    P.setXYZ(i, p.x, p.y, p.z); N[i * 3] = n.x; N[i * 3 + 1] = n.y; N[i * 3 + 2] = n.z
  }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3))
  const m = mergeVertices(g) // shared vertices: the fur draws the mesh 33 times
  return { g: m, f: ((x: V3) => Math.max(...planes.map((pl) => pl.n.dot(x) - pl.d))) as Implicit }
}

// The 2D Bot's bodies as round solids, from the same circles and sizes (100 svg units = 2.1 here)
const S = 0.021, X = (v: number) => (v - 50) * S, Y = (v: number) => (50 - v) * S
const smin = (k: number, ...d: number[]) => -k * Math.log(d.reduce((a, v) => a + Math.exp(-v / k), 0))
const len2 = Math.hypot
const balls = (list: number[][], zs: number, k: number): Implicit => (p) =>
  smin(k, ...list.map(([cx, cy, rr]) => Math.hypot(p.x - X(cx), p.y - Y(cy), p.z / zs) - rr * S))
function box2(qx: number, qy: number, hx: number, hy: number) {
  const dx = Math.abs(qx) - hx, dy = Math.abs(qy) - hy
  return len2(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0)
}
function roundCone(qx: number, qy: number, r1: number, r2: number, h: number) { // two spheres joined by a cone
  const b = (r1 - r2) / h, a = Math.sqrt(1 - b * b), k = -b * qx + a * qy
  if (k < 0) return len2(qx, qy) - r1
  if (k > a * h) return len2(qx, qy - h) - r2
  return qx * a + qy * b - r1
}
function cappedCone(qx: number, qy: number, h: number, r1: number, r2: number) { // a cone cut flat at both ends
  const k1x = r2, k1y = h, k2x = r2 - r1, k2y = 2 * h
  const cax = qx - Math.min(qx, qy < 0 ? r1 : r2), cay = Math.abs(qy) - h
  const t = Math.min(1, Math.max(0, ((k1x - qx) * k2x + (k1y - qy) * k2y) / (k2x * k2x + k2y * k2y)))
  const cbx = qx - k1x + k2x * t, cby = qy - k1y + k2y * t
  return (cbx < 0 && cay < 0 ? -1 : 1) * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby))
}
const IMPLICIT: Partial<Record<FuryShape, { f: Implicit; c?: [number, number] }>> = {
  sphere: { f: (p) => p.length() - R },
  squircle: { f: (p) => Math.pow((p.x / 0.97) ** 4 + (p.y / 0.97) ** 4 + (p.z / 0.9) ** 4, 0.25) - 1 },
  pill: { f: (p) => Math.hypot(p.x - Math.min(0.3, Math.max(-0.3, p.x)), p.y, p.z) - 0.67 },
  arch: { f: (p) => { const q = len2(p.x, p.z); return smin(0.04, len2(q, p.y - 0.11) - 0.84, box2(q, p.y + 0.42, 0.62, 0.31) - 0.22) } },
  drop: { c: [0, -0.15], f: (p) => roundCone(len2(p.x, p.z), p.y + 0.25, 0.756, 0.1, 1.03) },
  triangle: { c: [0, -0.2], f: (p) => cappedCone(len2(p.x, p.z), p.y + 0.02, 0.76, 0.7, 0.05) - 0.2 },
  cloud: { c: [0, -0.1], f: balls([[30, 58, 24], [52, 40, 28], [74, 56, 22], [46, 70, 22], [70, 72, 18]], 0.82, 0.05) },
  clover: { f: balls([[32, 32, 24], [68, 32, 24], [32, 68, 24], [68, 68, 24], [50, 50, 34]], 0.78, 0.05) },
}
// Rays from the centre through a fine icosphere, stopping at the outermost crossing; normals from the gradient
function radialMesh(f: Implicit, c: [number, number] = [0, 0]) {
  const g = new THREE.IcosahedronGeometry(1, 48), P = g.getAttribute('position'), N = new Float32Array(P.count * 3)
  const o = new THREE.Vector3(c[0], c[1], 0), u = new THREE.Vector3(), q = new THREE.Vector3(), memo = new Map<string, [V3, V3]>()
  const F = (t: number) => f(q.copy(u).multiplyScalar(t).add(o))
  for (let i = 0; i < P.count; i++) {
    u.fromBufferAttribute(P, i).normalize()
    const key = `${u.x.toFixed(5)},${u.y.toFixed(5)},${u.z.toFixed(5)}`
    let m = memo.get(key)
    if (!m) {
      let last = 0.02, prevIn = true
      for (let t = 0.03; t <= 2.6; t += 0.03) { const inside = F(t) < 0; if (prevIn && !inside) last = t; prevIn = inside }
      let lo = last - 0.03, hi = last
      for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (F(mid) < 0) lo = mid; else hi = mid }
      const pt = u.clone().multiplyScalar(lo).add(o)
      memo.set(key, (m = [pt, grad(f, pt)]))
    }
    P.setXYZ(i, m[0].x, m[0].y, m[0].z); N.set([m[1].x, m[1].y, m[1].z], i * 3)
  }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3))
  return { g: mergeVertices(g), f }
}
// where the eyes go on each body, seen from the front: half the gap between them, height, size
const EYES: Partial<Record<FuryShape, [number, number, number?]>> = {
  dodeca: [0.26, 0.08], icosa: [0.19, 0.05, 0.88], triangle: [0.2, -0.22, 0.9], drop: [0.25, -0.18], pill: [0.3, 0.06], cloud: [0.27, 0.02], clover: [0.27, 0], arch: [0.28, 0.12],
}

type Body = { g: THREE.BufferGeometry; f: Implicit; dy: number; hull: V3[] }
const BODIES = new Map<FuryShape, Body>() // built once per page, shared by every bot
function body(k: FuryShape): Body {
  const had = BODIES.get(k)
  if (had) return had
  const raw = k === 'dodeca' ? roundedPoly(new THREE.DodecahedronGeometry(1, 0), 1.22, 0.07)
    : k === 'icosa' ? roundedPoly(new THREE.IcosahedronGeometry(1, 0), 1.2, 0.07)
    : radialMesh(IMPLICIT[k]!.f, IMPLICIT[k]!.c)
  raw.g.computeBoundingBox()
  const dy = -R - raw.g.boundingBox!.min.y
  raw.g.translate(0, dy, 0)
  const sh = new THREE.Vector3(), f0 = raw.f
  // a few hundred points of the hull, to keep the lowest point on the floor while it turns
  const P = raw.g.getAttribute('position'), hull: V3[] = [], step = Math.max(1, Math.floor(P.count / 600))
  for (let i = 0; i < P.count; i += step) hull.push(new THREE.Vector3().fromBufferAttribute(P, i))
  const b = { g: raw.g, f: (p: V3) => f0(sh.set(p.x, p.y - dy, p.z)), dy, hull }
  BODIES.set(k, b)
  return b
}

function surfaceAlong(f: Implicit, o: V3, d: V3, maxT: number) {
  const q = new THREE.Vector3()
  let t = 0, prev = 0
  for (; t <= maxT; t += 0.01) { if (f(q.copy(d).multiplyScalar(t).add(o)) < 0) break; prev = t }
  let lo = prev, hi = Math.min(t, maxT)
  for (let k = 0; k < 16; k++) { const mid = (lo + hi) / 2; if (f(q.copy(d).multiplyScalar(mid).add(o)) < 0) hi = mid; else lo = mid }
  return q.copy(d).multiplyScalar(hi).add(o).clone()
}

// ── Fur material ──────────────────────────────────────────────────────────────────────────────────────────────────
type Uniforms = Record<string, { value: unknown }>
function furMaterial(layer: number, shared: Uniforms) {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.62, metalness: 0, specularIntensity: 0.55,
    anisotropy: 0.75, anisotropyRotation: Math.PI / 2, // highlight stretched across the strands
    sheen: 1, sheenRoughness: 0.35, envMapIntensity: 1.2,
  })
  const u = { ...shared, uLayer: { value: layer } }
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uLayer, uLen, uComb; uniform vec3 uSway; varying vec3 vDir, vObj, vDrawn;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vDir = normalize(position); vObj = position;
        vec3 down = normalize(vec3(0., -1., -.4));
        vec3 nn = normalize(normal);
        vec3 comb = down - dot(down, nn) * nn;
        float t = uLayer;
        transformed += normal * uLen * t + (comb * uComb * uLen + uSway) * t * t;
        vDrawn = transformed;`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uLayer, uFreq, uLid; uniform vec3 uEye[2], uEyeX[2], uEyeY[2]; uniform vec2 uEyeR; varying vec3 vDir, vObj, vDrawn;
        float h31(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float vn(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + 1.), f.x), f.y), f.z);
        }
        float eyeD(vec3 p) {
          float d = 1e3;
          for (int i = 0; i < 2; i++) {
            vec3 q = p - uEye[i];
            float px = dot(q, uEyeX[i]), py = dot(q, uEyeY[i]) / max(uLid, .06);
            float pz = abs(dot(q, cross(uEyeX[i], uEyeY[i]))) - .3;
            d = min(d, max(length(vec2(px, py - clamp(py, -uEyeR.y, uEyeR.y))) - uEyeR.x, pz));
          }
          return d;
        }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float eD = eyeD(vObj);
        if (uLayer > 0.0 && uLayer > smoothstep(0., .045, min(eD, eyeD(vDrawn)))) discard;
        float patchN = vn(vDir * 7.) * .65 + vn(vDir * 17.) * .35;
        float furTone = .92 + .16 * patchN;
        if (uLayer > 0.0) {
          vec3 g = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * vDir * uFreq, c = floor(g), f = fract(g) - .5;
          f += (vec3(h31(c + 1.7), h31(c + 4.3), h31(c + 9.1)) - .5) * .4;
          f -= dot(f, vDir) * vDir;
          float len = (.45 + .55 * h31(c)) * (.75 + .35 * patchN);
          if (uLayer > len) discard;
          if (length(f) > .56 * (1. - pow(uLayer / len, 1.4)) + .03) discard;
          furTone *= .86 + .28 * h31(c + 7.7);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= furTone * mix(.38, 1.18, pow(uLayer, .75));`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float aa = clamp(fwidth(eD) * .8, 1e-4, .006);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.985), 1. - smoothstep(-aa, aa, eD));`)
  }
  m.customProgramCacheKey = () => 'stackd-fury'
  return m
}

// The light the fur sees: a soft studio (bright above, a darker band at the horizon, two strip lights)
function studio() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 0, 512)
  const stops: [number, string][] = [[0, '#ffffff'], [0.16, '#f4f7fb'], [0.3, '#c9d0da'], [0.4, '#7d8591'], [0.465, '#2b2f36'], [0.488, '#16181c'],
    [0.495, '#eef3fa'], [0.503, '#eef3fa'], [0.51, '#1a1c20'], [0.56, '#5c6169'], [0.7, '#9aa0a8'], [1, '#c4c8ce']]
  for (const [o, col] of stops) g.addColorStop(o, col)
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512)
  const strip = (cx: number, w: number, a: number) => { x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(cx - w / 2, 70, w, 170) }
  strip(226, 34, 1); strip(808, 54, 0.95); strip(512, 22, 0.55)
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ── The bot ───────────────────────────────────────────────────────────────────────────────────────────────────────
export function createBotFury(canvas: HTMLCanvasElement, opts: FuryOptions = {}): Fury {
  const st = { shape: 'sphere' as FuryShape, color: FURY_COLORS[2] as string, wander: false, blink: true, shadow: true, ...opts }
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100)
  camera.position.set(0, 0.35, 9); camera.lookAt(0, 0.05, 0)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = studio()
  scene.environment = pmrem.fromEquirectangular(env).texture
  const key = new THREE.DirectionalLight('#ffffff', 0.6); key.position.set(-3, 5, 4); scene.add(key)

  const U = {
    uLen: { value: FUR_LEN }, uFreq: { value: 84 }, uComb: { value: 1.1 }, uSway: { value: new THREE.Vector3() }, uLid: { value: 1 },
    uEye: { value: [new THREE.Vector3(0, 0, -9), new THREE.Vector3(0, 0, -9)] },
    uEyeX: { value: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, 0, 0)] },
    uEyeY: { value: [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0)] },
    uEyeR: { value: new THREE.Vector2(0.1, 0.13) },
  }
  const mats = Array.from({ length: FUR_N + 1 }, (_, i) => furMaterial(i / FUR_N, U))

  const root = new THREE.Group(); scene.add(root) // squash + hop
  const turn = new THREE.Group(); root.add(turn) // looks at the cursor
  let B = body(st.shape)
  const meshes = mats.map((m) => { const x = new THREE.Mesh(B.g, m); turn.add(x); return x })

  // contact shadow: a soft blot, smaller and lighter while it is in the air
  const sc = document.createElement('canvas'); sc.width = sc.height = 256
  { const x = sc.getContext('2d')!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.45, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g; x.fillRect(0, 0, 256, 256) }
  const shadowTex = new THREE.CanvasTexture(sc)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -R - 0.001; shadow.visible = st.shadow; scene.add(shadow)

  function placeEyes() {
    const [gap, h, size = 1] = EYES[st.shape] ?? [0.28, 0.2]
    const back = new THREE.Vector3(0, 0, -1)
    ;[-1, 1].forEach((side, i) => {
      const c = surfaceAlong(B.f, new THREE.Vector3(side * gap, h + B.dy, 3), back, 4)
      const n = grad(B.f, c), x = new THREE.Vector3(0, 1, 0).cross(n).normalize(), y = n.clone().cross(x)
      U.uEye.value[i].copy(c); U.uEyeX.value[i].copy(x); U.uEyeY.value[i].copy(y)
    })
    U.uEyeR.value.set(0.1, 0.13).multiplyScalar(size)
  }
  function paint() {
    const col = new THREE.Color(st.color), sheen = col.clone().lerp(new THREE.Color('#ffffff'), 0.55)
    for (const m of mats) { m.color.copy(col); m.sheenColor.copy(sheen) }
  }
  placeEyes(); paint()

  // ── motion: critically damped springs, frame-rate independent
  type Spring = { x: number; v: number; to: number; w: number }
  const spring = (w: number): Spring => ({ x: 0, v: 0, to: 0, w })
  const step = (s: Spring, dt: number) => {
    const w = s.w, d = s.x - s.to, e = Math.exp(-w * dt), j = (s.v + w * d) * dt
    s.x = s.to + (d + j) * e; s.v = (s.v - w * j) * e
  }
  const yaw = spring(17), pitch = spring(17), shift = spring(9)
  const sq = { x: 0, v: 0 }, hopS = { x: 0, v: 0 }
  let blink = 1, blinkTimer = 0, w = 1, h = 1, pointed = false
  let wanderNext = 0, wanderHop = 4
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), aim = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6), hitP = new THREE.Vector3(), tmp = new THREE.Vector3()

  let raf = 0, paused = false, last = 0, gone = false
  const wake = () => { if (!raf && !paused && !gone) raf = requestAnimationFrame(frame) }
  const scheduleBlink = () => {
    clearTimeout(blinkTimer)
    if (st.blink && !gone) blinkTimer = window.setTimeout(() => { blink = 0; wake() }, (2.4 + Math.random() * 3.6) * 1000)
  }

  function frame(now: number) {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    if (st.wander && !pointed && !still) {
      wanderNext -= dt; wanderHop -= dt
      if (wanderNext <= 0) {
        const a = Math.random() * Math.PI * 2, m = Math.random() < 0.25 ? 0 : 0.3 + Math.random() * 0.45
        yaw.to = Math.cos(a) * m; pitch.to = Math.sin(a) * m * 0.55; shift.to = yaw.to * 0.1
        wanderNext = 0.9 + Math.random() * 1.6
      }
      if (wanderHop <= 0) { api.hop(); wanderHop = 3.5 + Math.random() * 4 }
    }
    for (const s of [yaw, pitch, shift]) step(s, dt)
    turn.rotation.set(pitch.x, yaw.x, still ? 0 : Math.max(-0.12, Math.min(0.12, -yaw.v * 0.025)), 'YXZ')
    root.position.x = shift.x
    turn.updateMatrix()
    let lo = Infinity
    for (const v of B.hull) lo = Math.min(lo, tmp.copy(v).applyMatrix4(turn.matrix).y - turn.position.y)
    turn.position.y = -R - lo
    U.uSway.value.set(-yaw.v * 0.012, pitch.v * 0.012 - hopS.v * 0.006, 0).clampLength(0, 0.03)

    sq.v += (-sq.x * 520 - sq.v * 22) * dt; sq.x += sq.v * dt
    hopS.v -= 26 * dt; hopS.x += hopS.v * dt
    if (hopS.x < 0) { hopS.x = 0; hopS.v = Math.abs(hopS.v) > 1.2 ? -hopS.v * 0.28 : 0 }
    const s = Math.max(-0.14, Math.min(0.14, sq.x * 0.12))
    root.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5)
    root.position.y = hopS.x * 0.55 - s * R
    const up = hopS.x * 0.55
    shadow.scale.setScalar(1 - up * 0.35); (shadow.material as THREE.MeshBasicMaterial).opacity = 1 - up * 0.6; shadow.position.x = shift.x

    if (blink < 1) { blink = Math.min(1, blink + dt * 7.5); if (blink === 1) scheduleBlink() }
    U.uLid.value = blink < 0.35 ? 1 - (blink / 0.35) * 0.92 : 0.08 + ((blink - 0.35) / 0.65) * 0.92

    renderer.render(scene, camera)
    const rest = [yaw, pitch, shift].every((k) => Math.abs(k.x - k.to) < 1e-4 && Math.abs(k.v) < 1e-3)
      && Math.abs(sq.x) < 1e-3 && Math.abs(sq.v) < 1e-2 && hopS.x === 0 && blink === 1
    if (!rest || (st.wander && !pointed && !still)) wake()
    else last = 0
  }

  const toNdc = (x: number, y: number) => ndc.set((x / w) * 2 - 1, -(y / h) * 2 + 1)
  const api: Fury = {
    set(o) {
      const was = { ...st }
      Object.assign(st, o)
      if (o.shape && o.shape !== was.shape) { B = body(st.shape); for (const m of meshes) m.geometry = B.g; placeEyes() }
      if (o.color && o.color !== was.color) paint()
      shadow.visible = st.shadow
      if (o.blink !== undefined && o.blink !== was.blink) { if (st.blink) scheduleBlink(); else clearTimeout(blinkTimer) }
      wake()
    },
    look(x, y = 0) {
      if (x === null) { pointed = false; yaw.to = pitch.to = shift.to = 0; wake(); return }
      pointed = true
      toNdc(x, y); ray.setFromCamera(ndc, camera)
      if (!ray.ray.intersectPlane(aim, hitP)) return
      const dx = hitP.x, dy = hitP.y - root.position.y, dz = hitP.z
      yaw.to = Math.max(-0.8, Math.min(0.8, Math.atan2(dx, dz)))
      pitch.to = Math.max(-0.55, Math.min(0.55, -Math.atan2(dy, Math.hypot(dx, dz))))
      shift.to = Math.max(-0.12, Math.min(0.12, dx * 0.035))
      wake()
    },
    hop() { if (still) { blink = 0 } else { sq.v += 7; hopS.v += 5.2; blink = 0 } wake() },
    hit(x, y) { toNdc(x, y); ray.setFromCamera(ndc, camera); return ray.intersectObject(meshes[0]).length > 0 },
    resize(cw, ch, pr = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 2)) {
      w = Math.max(1, cw); h = Math.max(1, ch)
      renderer.setPixelRatio(pr); renderer.setSize(w, h, false)
      const ar = w / h
      // keep the whole bot in view: in tall boxes the width decides
      camera.aspect = ar
      camera.fov = ar >= 1 ? 22 : (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(11)) / ar) * 180) / Math.PI
      camera.updateProjectionMatrix()
      wake()
    },
    pause(on) { paused = on; if (on) { cancelAnimationFrame(raf); raf = 0; last = 0 } else wake() },
    dispose() {
      gone = true; cancelAnimationFrame(raf); clearTimeout(blinkTimer)
      for (const m of mats) m.dispose()
      shadow.geometry.dispose(); (shadow.material as THREE.Material).dispose(); shadowTex.dispose()
      env.dispose(); scene.environment?.dispose(); pmrem.dispose()
      renderer.dispose()
    },
  }
  scheduleBlink()
  return api
}

// ── React ─────────────────────────────────────────────────────────────────────────────────────────────────────────
type Props = FuryOptions & {
  /** What it looks at: the cursor anywhere on the page, only over its own box, or nothing. Default 'page'. */
  follow?: 'page' | 'box' | 'none'
  /** Hop when clicked. Default true. */
  hopOnClick?: boolean
  className?: string
  style?: React.CSSProperties
}

/** Fills its parent (give the parent a size). Transparent: put any background behind it. */
export function BotFury({ shape = 'sphere', color = FURY_COLORS[2], wander = false, blink = true, shadow = true, follow = 'page', hopOnClick = true, className, style }: Props) {
  const cvs = useRef<HTMLCanvasElement>(null)
  const bot = useRef<Fury | null>(null)

  useEffect(() => {
    const canvas = cvs.current
    if (!canvas) return
    const b = createBotFury(canvas, { shape, color, wander, blink, shadow })
    bot.current = b
    const fit = () => { const r = canvas.getBoundingClientRect(); b.resize(r.width, r.height) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => b.pause(!e.isIntersecting)); io.observe(canvas)
    return () => { ro.disconnect(); io.disconnect(); b.dispose(); bot.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { bot.current?.set({ shape, color, wander, blink, shadow }) }, [shape, color, wander, blink, shadow])

  useEffect(() => {
    const canvas = cvs.current
    if (!canvas || follow === 'none') return
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (follow === 'box' && (x < 0 || y < 0 || x > r.width || y > r.height)) bot.current?.look(null)
      else bot.current?.look(x, y)
    }
    const away = () => bot.current?.look(null)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', away)
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', away) }
  }, [follow])

  const click = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hopOnClick) return
    const r = e.currentTarget.getBoundingClientRect()
    if (bot.current?.hit(e.clientX - r.left, e.clientY - r.top)) bot.current.hop()
  }

  return <canvas ref={cvs} onPointerDown={click} aria-label="Bot" role="img" className={className} style={{ display: 'block', width: '100%', height: '100%', ...style }} />
}
