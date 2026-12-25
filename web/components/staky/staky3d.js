// Staky in 3D: the real TPU case (from case/staky-case.scad → 3d/case.stl), the aluminium device and the real
// fabric face with eyes that look at the pointer. Reusable: the landing hero, a product page, anywhere.
//   const s = await mountStaky(canvas, { face: 'mountain-brown', size: 1 })   s.setFace(k)  s.setMode('look'|'spin'|'back')
// Copy of ~/staky/design/staky3d.js for the site: fabrics from /staky/f/*.webp, the case from /staky/3d/case.stl.
import * as THREE from 'three'
import { STLLoader } from 'three/addons/loaders/STLLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

const D = 55, H = 15.05, GLASS_D = 48.96, R = D / 2, RB = 4, RF = 1.2   // mm, from the SCAD (Waveshare 1.75" AMOLED)
export const FACES = { 'mountain-brown': ['snow peaks', '#d2c9ad'], 'puffer-check': ['check puffer', '#f5f1e8'], thermal: ['thermal', '#ffd3e4'], checker: ['melted check', '#f4efe6'], leopard: ['leopard', '#141210'], 'cricket-black': ['cricket', '#141414'], 'ombre-berry': ['berry ombré', '#f5f1e8'], 'mohair-star': ['brushed star', '#f5f1e8'] }

export function mountStaky(canvas, opt = {}) {
  let faceK = opt.face ?? 'mountain-brown', mode = opt.mode ?? 'look', swap = 0
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const lite = opt.lite ?? false
  renderer.setPixelRatio(Math.min(lite ? 1.5 : 2, devicePixelRatio)); renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = !lite; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  const cam = new THREE.PerspectiveCamera(opt.fov ?? 26, 1, 1, 2000)

  // light: a strong key from the top-left (same side as all the 2D lighting), cool rim from behind-right, dim blue bounce
  const key = new THREE.DirectionalLight(0xffffff, 3.0); key.position.set(-70, 90, 110); key.castShadow = true
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 400 }); key.shadow.radius = 6; key.shadow.bias = -0.0005
  const rim = new THREE.DirectionalLight(0xbfe0ff, 2.2); rim.position.set(90, 30, -80)
  const rim2 = new THREE.DirectionalLight(0xff9be8, 0.8); rim2.position.set(-90, -50, -60)
  scene.add(key, rim, rim2, new THREE.HemisphereLight(0xdfe6ff, 0x0a145a, 0.35))

  const staky = new THREE.Group(), body = new THREE.Group(); staky.add(body); scene.add(staky); body.position.z = -H / 2
  // the device: aluminium, lathe of the SCAD profile
  const prof = [new THREE.Vector2(0, 0)]
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(R - RB + Math.cos(a) * RB, RB + Math.sin(a) * RB)) }
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(new THREE.Vector2(R - RF + Math.cos(a) * RF, H - RF + Math.sin(a) * RF)) }
  prof.push(new THREE.Vector2(0, H))
  const devGeo = new THREE.LatheGeometry(prof, 120); devGeo.rotateX(Math.PI / 2)
  const dev = new THREE.Mesh(devGeo, new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, metalness: 0.9, roughness: 0.32 })); dev.castShadow = true; body.add(dev)
  // the screen: face drawn in a canvas, under glass
  const SC = lite ? 512 : 1024, sc = document.createElement('canvas'); sc.width = sc.height = SC; const sg = sc.getContext('2d')
  const tex = new THREE.CanvasTexture(sc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const imgs = {}; const img = k => imgs[k] ??= Object.assign(new Image(), { src: `/staky/f/${k}.webp` })
  const screen = new THREE.Mesh(new THREE.CircleGeometry(GLASS_D / 2, 128), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.z = H + 0.02; body.add(screen)
  const glass = new THREE.Mesh(new THREE.CircleGeometry(GLASS_D / 2, 128), new THREE.MeshPhysicalMaterial({ color: 0, transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5 }))
  glass.position.z = H + 0.06; body.add(glass)
  // the TPU case, electric blue matte rubber
  const tpu = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#1a36f5'), roughness: 0.55, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color('#6f8bff'), clearcoat: 0.05, clearcoatRoughness: 0.7, envMapIntensity: 0.45 })
  const ready = new Promise(res => new STLLoader().load('/staky/3d/case.stl', g => { const m = new THREE.Mesh(toCreasedNormals(g, Math.PI / 5), tpu); m.castShadow = m.receiveShadow = true; body.add(m); res() }))
  // floor shadow
  const shc = document.createElement('canvas'); shc.width = shc.height = 256; { const g = shc.getContext('2d'), gr = g.createRadialGradient(128, 128, 8, 128, 128, 128); gr.addColorStop(0, 'rgba(10,20,90,.6)'); gr.addColorStop(1, 'rgba(10,20,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256) }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(96, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shc), transparent: true, depthWrite: false })); shadow.position.set(0, -46, -10); scene.add(shadow)

  // pointer (whole window) → tilt + eyes
  let px = 0, py = 0, ex = 0, ey = 0, blinkT = 0, nextBlink = 2, yaw = 0, intro = 0
  const onMove = e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1 }
  addEventListener('pointermove', onMove, { passive: true })
  let dy = 0, dp = 0, vy = 0, vp = 0, drag = null
  if (opt.drag) {
    canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y'
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; vy = vp = 0 })
    canvas.addEventListener('pointermove', e => { if (!drag) return; const mx = e.clientX - drag.x, my = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }
      vy = mx * 0.012; vp = my * 0.01; dy += vy; dp = Math.max(-0.9, Math.min(0.9, dp + vp)) })
    const up = () => { drag = null; canvas.style.cursor = 'grab' }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up)
  }
  const idle = matchMedia('(hover: none)').matches ? setInterval(() => { px = Math.random() * 1.6 - .8; py = Math.random() * 1.2 - .6 }, 2200) : 0

  function drawFace(dt) {
    const im = img(faceK); sg.fillStyle = '#000'; sg.fillRect(0, 0, SC, SC)
    if (im.complete && im.naturalWidth) { const s = SC * 1.18; sg.drawImage(im, (SC - s) / 2, (SC - s) / 2, s, s) }
    const tx = mode === 'back' ? 0 : px, ty = mode === 'back' ? 0 : py; ex += (tx - ex) * Math.min(1, dt * 8); ey += (ty - ey) * Math.min(1, dt * 8)
    nextBlink -= dt; if (nextBlink <= 0 && !blinkT) { blinkT = 0.001; nextBlink = 2.5 + Math.random() * 3 }
    let lid = 1; if (blinkT) { blinkT += dt; const b = blinkT / 0.16; lid = b < .5 ? 1 - b * 1.8 : b < 1 ? .1 + (b - .5) * 1.8 : 1; if (b >= 1) blinkT = 0 }
    const w = SC * .148, h = SC * .295 * lid, ox = ex * SC * .07, oy = ey * SC * .06
    sg.fillStyle = FACES[faceK]?.[1] ?? '#fff'; sg.shadowColor = 'rgba(0,0,0,.35)'; sg.shadowBlur = SC * .018; sg.shadowOffsetY = SC * .006
    for (const s of [-1, 1]) { const cx = SC / 2 + s * SC * .178 + ox, cy = SC * (.37 + .295 / 2) + oy; sg.beginPath(); sg.roundRect(cx - w / 2, cy - h / 2, w, Math.max(6, h), w / 2); sg.fill() }
    sg.shadowColor = 'transparent'
    if (swap > 0) { sg.fillStyle = `rgba(255,255,255,${swap})`; sg.fillRect(0, 0, SC, SC); swap = Math.max(0, swap - dt * 2.5) }
    tex.needsUpdate = true }

  const dist = opt.distance ?? 190
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, opt.lift ?? 0, dist * Math.max(1, 0.75 / Math.min(1, w / h) ** 0.6)); cam.lookAt(0, opt.lift ?? 0, 0); cam.updateProjectionMatrix() }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize()

  let last = performance.now(), visible = true, vc = 0
  const io = { disconnect() {} }
  let raf = 0, alive = true; const loop = now => { if (!alive) return; raf = requestAnimationFrame(loop); frame(now) }; raf = requestAnimationFrame(loop)
  function frame(now) { if (lite && now - last < 31) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (++vc % 20 === 0) { const r = canvas.getBoundingClientRect(); visible = r.bottom > 0 && r.top < innerHeight } if (!visible) return; const t = now / 1000
    if (!intro) intro = now; const ip = Math.min(1, (now - intro) / 1400); const ie = 1 - Math.pow(1 - ip, 4)   // entrance: spins in from the side
    if (mode === 'spin') yaw += dt * 0.6; else { const target = mode === 'back' ? Math.PI : 0; yaw += (target - yaw) * Math.min(1, dt * 3) }
    const k = mode === 'look' ? 1 : 0.3
    if (!drag) { dy += vy; vy *= 0.94; vp = 0; if (opt.drag && Math.abs(vy) < 0.002) dp += (0 - dp) * Math.min(1, dt * 1.5) }
    const lk = opt.drag ? 0.25 : 1
    const ry = yaw + dy + (opt.restYaw ?? 0) + px * 0.45 * k * lk + (1 - ie) * -2.4, rx = (opt.restPitch ?? 0) + dp + py * 0.32 * k * lk
    const ek = ip < 1 ? 1 : Math.min(1, dt * 6); staky.rotation.y += (ry - staky.rotation.y) * ek; staky.rotation.x += (rx - staky.rotation.x) * ek
    staky.position.y = Math.sin(t * 1.4) * 1.6 + (1 - ie) * -30; staky.rotation.z = Math.sin(t * 0.9) * 0.03
    staky.scale.setScalar(0.85 + 0.15 * ie)
    shadow.scale.x = 1 - staky.position.y * 0.02; shadow.material.opacity = (0.9 - staky.position.y * 0.05) * ie
    drawFace(dt); renderer.render(scene, cam) }

  return { ready, setFace(k) { if (k !== faceK) { faceK = k; swap = 1 } }, setMode(m) { mode = m }, blink() { blinkT = 0.001 },
    destroy() { alive = false; cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); clearInterval(idle); ro.disconnect(); io.disconnect(); renderer.dispose() } }
}
