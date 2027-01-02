// @ts-nocheck
// Staky in 3D for the blog: same stone, light and measurements as /staky, from small binary meshes (see loadMesh).
// Same file as the portfolio's brands/js/staky.js, without the electronics.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export { THREE }

export const MM = 3 / 118                       // 118 mm tall = 3 units
export const CENTER = new THREE.Vector3(0, 8.2, 10.9)   // middle of the closed stone, in mm

const cache = {}
// [u32 vertices, u32 triangles, 3×f32 min, 3×f32 size] + u16 positions + u16 or u32 indices
export const loadMesh = (name) => cache[name] ??= fetch(`/staky/brand/3d/${name}.bin`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer() }).then((b) => {
  const [nv, nt] = new Uint32Array(b, 0, 2), f = new Float32Array(b, 8, 6), q = new Uint16Array(b, 32, nv * 3), pos = new Float32Array(nv * 3)
  for (let i = 0; i < pos.length; i++) pos[i] = f[i % 3] + q[i] / 65535 * f[3 + i % 3]
  const at = 32 + Math.ceil(nv * 6 / 4) * 4, g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(b, at, nt * 3) : new Uint32Array(b, at, nt * 3), 1))
  return toCreasedNormals(g, Math.PI / 4)
})

function studio() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x191919)
  const strip = (w, h, x, y, z, ry, rx = 0, c = 0xffffff) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); s.add(p) }
  strip(1.2, 14, -6, 0, 2, Math.PI / 2.4); strip(.6, 14, 6, 0, 1, -Math.PI / 2.2); strip(16, 1, 0, 6, -2, 0, Math.PI / 2.3); strip(16, 2.5, 0, -6, 3, 0, -Math.PI / 2.5, 0xb4b4b4)
  strip(14, 1.8, 0, 1.4, 9, Math.PI); strip(.5, 12, -2.2, 0, 9, Math.PI); strip(3, 10, -7, 0, 7, Math.PI * .8); strip(3, 10, 7, 0, 7, -Math.PI * .8, 0, 0xb4b4b4)
  return s
}

export function makeRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setClearColor(0, 0); renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2)); renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(studio(), .02).texture; pm.dispose()
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b8b8, 1.3))
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-3, 4, 5); scene.add(key)
  const rim = new THREE.DirectionalLight(0xffffff, 2.6); rim.position.set(4, 2, -3); scene.add(rim)
  return { renderer, scene }
}

let grain
function grainTexture() {      // stone pores, tiled
  if (grain) return grain
  const W = 512, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); let r = 99
  const rnd = () => ((r = Math.imul(r ^ (r >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967296)
  x.fillStyle = '#808080'; x.fillRect(0, 0, W, W)
  for (let i = 0; i < 2600; i++) { x.fillStyle = rnd() < .8 ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(rnd() * W, rnd() * W, .5 + rnd() * rnd() * 1.6, 0, 7); x.fill() }
  grain = new THREE.CanvasTexture(c); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; return grain
}
const FINISH = { white: [0xf3f1ec, .55], black: [0x0b0c0f, 1.6] }
export function stone(finish) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: .38, clearcoat: 1, clearcoatRoughness: .06, bumpMap: grainTexture(), bumpScale: 1.6 })
  m.onBeforeCompile = (sh) => {      // the pores are projected from three sides: the mesh has no UVs
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;')
    const tri = `float triH(vec3 p){ vec3 w = pow(abs(normalize(vON)), vec3(4.)); w /= w.x + w.y + w.z; float s = 1. / 40.;
      return texture2D(bumpMap, p.yz * s + vec2(.13, .71)).x * w.x + texture2D(bumpMap, p.zx * s + vec2(.57, .29)).x * w.y + texture2D(bumpMap, p.xy * s).x * w.z; }
      vec2 dHdxy_fwd(){ float H = triH(vOP); return bumpScale * vec2(triH(vOP + dFdx(vOP)) - H, triH(vOP + dFdy(vOP)) - H); }`
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;').replace('#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace(/vec2 dHdxy_fwd\(\) \{[\s\S]*?return vec2\( dBx, dBy \);\s*\}/, tri))
  }
  m.setFinish = (f) => { m.color.set(FINISH[f][0]); m.envMapIntensity = FINISH[f][1] }; m.setFinish(finish)
  return m
}

// round screen: fabric disc + two eyes. Faces -z like the case, so a half turn looks at the camera
export function makeFace() {
  const g = new THREE.Group(); g.rotation.y = Math.PI; g.position.z = .6
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }), disc = new THREE.Mesh(new THREE.CircleGeometry(21.9, 96), mat); g.add(disc)
  const eyeMat = new THREE.MeshBasicMaterial({ toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), W = 5.2, H = 10.3
  const s = new THREE.Shape(); s.absarc(0, H / 2 - W / 2, W / 2, 0, Math.PI); s.absarc(0, -H / 2 + W / 2, W / 2, Math.PI, Math.PI * 2); s.closePath()
  const eyes = [-1, 1].map((k) => { const e = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), eyeMat); e.position.set(k * 6.23, -.6, .12); e.renderOrder = 1; e.userData.x = k * 6.23; g.add(e); return e })
  // a few faces wear stars instead of pills: two, or one star and one pill
  const pillGeo = eyes[0].geometry, star = new THREE.Shape(), v = Array.from({ length: 10 }, (_, i) => new THREE.Vector2(0, i % 2 ? 2.75 : 5.7).rotateAround(new THREE.Vector2(), -i * Math.PI / 5))
  v.forEach((p, i) => { const to = (q) => p.clone().lerp(q, Math.min(.48, 1.3 / p.distanceTo(q))), a = to(v[(i + 9) % 10]), b = to(v[(i + 1) % 10]); i ? star.lineTo(a.x, a.y) : star.moveTo(a.x, a.y); star.quadraticCurveTo(p.x, p.y, b.x, b.y) }); star.closePath()
  const starGeo = new THREE.ShapeGeometry(star, 8), STARS = { 'ombre-berry': [1, 1], 'mohair-star': [1, 1], glow: [1, 0] }
  let want = ''
  return {
    group: g,
    wear(file, eye) { want = file; new THREE.TextureLoader().load(`/staky/brand/fabric/${file}.webp`, (t) => { if (want !== file) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map?.dispose(); mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true; eyes.forEach((e, i) => { e.visible = eye !== 'own'; e.geometry = STARS[file]?.[i] ? starGeo : pillGeo }); if (eye !== 'own') eyeMat.color.set(eye) }) },
    look(x, y, lid) { for (const e of eyes) { e.position.x = e.userData.x + x * 2.5; e.position.y = -.6 + y * 2.1; e.scale.y = lid } },
  }
}
