'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'

/**
 * Model sheet · StackD Kit (Pro)
 * Any 3D model (.glb / .gltf) on an architect's drawing sheet: a thin black frame, the sheet number in the corner and a
 * title block with the name, place, date and notes, like a printed plan. The model turns slowly by itself; drag to turn
 * it, scroll or pinch to zoom. Touching it stops the turn.
 *
 * Unlit by default: only the model's own painted colours, no lights on it, like the "Unlit" view of Tripo, Meshy and
 * other AI 3D tools. Those models come with their light already painted into the texture, so lighting them again makes
 * the roof look washed out and the corners dirty. A soft contact shadow sits under the model so it rests on the paper.
 *
 * Nothing is drawn while it is still: the loop stops when the model stops moving and when the sheet is off screen.
 *
 * `createModelSheet(canvas)` is the 3D part without React. `turn(t)` puts the model at an exact point of one full turn
 * (0 → 1), to record a video frame by frame that loops without a seam.
 */

export type ModelSheetOptions = {
  /** URL of a .glb or .gltf file */
  src?: string
  /** Only the model's own colours, no lights (the Unlit view of AI 3D tools). false = lit, with soft studio light. Default true. */
  unlit?: boolean
  /** Turn slowly by itself until someone touches it. Default true. */
  spin?: boolean
  /** Seconds for one full turn. Default 50. */
  period?: number
  /** Soft contact shadow under the model. Default true. */
  shadow?: boolean
  /** Where the Draco decoder lives, for compressed models. Default Google's CDN. */
  draco?: string
  /** Called once the model is on screen (or with the error). */
  onLoad?: (error?: unknown) => void
}

export type Sheet = {
  set(o: ModelSheetOptions): void
  resize(w: number, h: number, pixelRatio?: number): void
  /** Put the model at t of one full turn (0 → 1) and draw it now. Stops the spin. */
  turn(t: number): void
  /** Stop and start drawing (e.g. off screen). */
  pause(on: boolean): void
  dispose(): void
}

const DRACO_CDN = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'

export function createModelSheet(canvas: HTMLCanvasElement, opts: ModelSheetOptions = {}): Sheet {
  let o: Required<Omit<ModelSheetOptions, 'src' | 'onLoad'>> & Pick<ModelSheetOptions, 'src' | 'onLoad'> = {
    unlit: true, spin: true, period: 50, shadow: true, draco: DRACO_CDN, ...opts,
  }
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100)

  // light, only used when unlit is false
  const lights = new THREE.Group()
  const sun = new THREE.DirectionalLight(0xfff3e2, 2)
  sun.position.set(-2, 3.2, 2.6)
  lights.add(sun, new THREE.HemisphereLight(0xffffff, 0xe8e0d2, 1.2))
  scene.add(lights)

  // soft contact shadow: a blurred ellipse, no shadow maps
  const sc = document.createElement('canvas'); sc.width = sc.height = 256
  const g = sc.getContext('2d')!, grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(40,30,20,0.40)'); grd.addColorStop(0.45, 'rgba(40,30,20,0.14)'); grd.addColorStop(0.8, 'rgba(40,30,20,0.03)'); grd.addColorStop(1, 'rgba(40,30,20,0)')
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256)
  const shadowTex = new THREE.CanvasTexture(sc)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002
  shadow.visible = false // shown with the model, not under 'Loading'
  scene.add(shadow)

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minPolarAngle = 0.15
  controls.maxPolarAngle = Math.PI / 2 - 0.04
  controls.minDistance = 1.1

  let model: THREE.Object3D | null = null
  let originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
  let height = 0.8
  // one loop only: `raf` stays set while a frame runs, so the controls' change event (fired inside update) can't start a second one
  let aspect = 1, paused = false, raf = 0, idle = 0, last = 0, dead = false
  let spinning = o.spin && !still
  let base: THREE.Spherical | null = null

  const draw = () => renderer.render(scene, camera)

  const frame = (now: number) => {
    if (paused || dead) { raf = 0; return }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (spinning) {
      const off = camera.position.clone().sub(controls.target)
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), (dt * Math.PI * 2) / o.period)
      camera.position.copy(controls.target).add(off)
    }
    const moved = controls.update()
    if (moved || spinning) { draw(); idle = 0 } else idle++
    if (spinning || idle < 3) raf = requestAnimationFrame(frame)
    else { raf = 0; last = 0 }
  }
  const wake = () => { if (!raf && !paused && !dead) raf = requestAnimationFrame(frame) }

  const stopSpin = () => { spinning = false }
  canvas.addEventListener('pointerdown', stopSpin)
  canvas.addEventListener('wheel', stopSpin, { passive: true })
  controls.addEventListener('change', wake)
  controls.addEventListener('start', wake)

  const frameCamera = () => {
    // fit the model's footprint across the width and its height up the canvas, seen from a 3/4 view above
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const d = Math.max(0.7 / (half * aspect), (height * 0.9 + 0.3) / half, 2.2)
    controls.target.set(0, height * 0.45, 0)
    const az = -0.55, up = 0.22
    camera.position.set(d * Math.sin(az), height * 0.55 + d * up, d * Math.cos(az))
    controls.maxDistance = d * 2
    camera.lookAt(controls.target)
    controls.update()
    base = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  }

  const applyLook = () => {
    lights.visible = !o.unlit
    shadow.visible = o.shadow && !!model
    renderer.toneMapping = o.unlit ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping
    originals.forEach((mat, mesh) => {
      if (!o.unlit) { mesh.material = mat; return }
      const src = (Array.isArray(mat) ? mat[0] : mat) as THREE.MeshStandardMaterial
      mesh.material = new THREE.MeshBasicMaterial({ map: src.map ?? null, color: src.map ? 0xffffff : src.color, transparent: src.transparent, opacity: src.opacity, side: src.side })
    })
  }
  const dropUnlit = () => {
    originals.forEach((mat, mesh) => { if (mesh.material !== mat) (mesh.material as THREE.Material).dispose() })
  }

  const draco = new DRACOLoader().setDecoderPath(o.draco)
  const loader = new GLTFLoader().setDRACOLoader(draco)
  let token = 0
  const load = (src?: string) => {
    const mine = ++token
    if (model) { dropUnlit(); scene.remove(model); disposeTree(model); model = null; originals = new Map() }
    shadow.visible = false
    if (!src) { draw(); return }
    loader.load(src, (gltf) => {
      if (mine !== token || dead) { disposeTree(gltf.scene); return }
      const m = gltf.scene
      const box = new THREE.Box3().setFromObject(m)
      const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3())
      const s = 1 / Math.max(size.x, size.z, 1e-6)
      m.scale.setScalar(s)
      m.position.set(-c.x * s, -box.min.y * s, -c.z * s)
      height = size.y * s
      m.traverse((x) => { if ((x as THREE.Mesh).isMesh) originals.set(x as THREE.Mesh, (x as THREE.Mesh).material) })
      model = m
      scene.add(m)
      applyLook()
      frameCamera()
      draw()
      wake()
      o.onLoad?.()
    }, undefined, (e) => { if (mine === token) o.onLoad?.(e) })
  }

  const api: Sheet = {
    set(n) {
      const prev = o
      o = { ...o, ...n }
      if (n.draco && n.draco !== prev.draco) draco.setDecoderPath(n.draco)
      if ('src' in n && n.src !== prev.src) { load(o.src); return }
      if (n.unlit !== undefined && n.unlit !== prev.unlit) { dropUnlit(); applyLook() }
      if (n.spin !== undefined && n.spin !== prev.spin) spinning = n.spin && !still
      shadow.visible = o.shadow && !!model
      draw(); wake()
    },
    resize(w, h, pr = Math.min(devicePixelRatio || 1, 2)) {
      if (w < 1 || h < 1) return
      renderer.setPixelRatio(pr)
      renderer.setSize(w, h, false)
      aspect = w / h
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      if (model) frameCamera()
      draw()
    },
    turn(t) {
      spinning = false
      if (!base) return
      const s = base.clone(); s.theta = base.theta + t * Math.PI * 2
      camera.position.setFromSpherical(s).add(controls.target)
      camera.lookAt(controls.target)
      draw()
    },
    pause(on) { paused = on; if (on) { cancelAnimationFrame(raf); raf = 0; last = 0 } else { draw(); wake() } },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', stopSpin); canvas.removeEventListener('wheel', stopSpin)
      controls.dispose()
      if (model) { dropUnlit(); disposeTree(model) }
      shadow.geometry.dispose(); (shadow.material as THREE.Material).dispose(); shadowTex.dispose()
      draco.dispose()
      renderer.dispose()
    },
  }
  load(o.src)
  return api
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((x) => {
    const m = x as THREE.Mesh
    if (!m.isMesh) return
    m.geometry.dispose()
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose()
      mat.dispose()
    }
  })
}

// ── React ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export const SHEET_THEMES = {
  paper: { bg: '#F6F3EE', ink: '#1B1A17', muted: '#8A857C' },
  white: { bg: '#FFFFFF', ink: '#111111', muted: '#8C8C8C' },
  ink: { bg: '#151513', ink: '#EDEAE3', muted: '#8F8A80' },
} as const
export type SheetTheme = keyof typeof SHEET_THEMES

type Props = ModelSheetOptions & {
  /** Sheet number, top left. Default '001'. */
  number?: string
  /** Name in the title block, in bold */
  title?: string
  /** Second line under the title, e.g. the place */
  subtitle?: string
  /** Top of the title block, e.g. the owner or project */
  owner?: string
  /** Under the owner, e.g. '28 / 07 / 2026' */
  date?: string
  /** Paragraphs of notes. The last one goes in its own box at the bottom, like a plan's legend. */
  notes?: string[]
  /** Paper, white or ink (dark). Default 'paper'. */
  theme?: SheetTheme
  /** Title block at the side, at the bottom, or hidden. 'auto' = side when the sheet is wider than 640 px. Default 'auto'. */
  card?: 'auto' | 'side' | 'bottom' | 'none'
  /** Small line bottom left. Default 'Drag to turn · scroll or pinch to zoom'; '' hides it. */
  hint?: string
  /** Gets the 3D part, e.g. to call turn(t) when recording a video */
  onReady?: (sheet: Sheet) => void
  className?: string
  style?: React.CSSProperties
}

/** Fills its parent (give the parent a size). */
export function ModelSheet({
  src, unlit = true, spin = true, period = 50, shadow = true, draco = DRACO_CDN, onLoad,
  number = '001', title, subtitle, owner, date, notes = [], theme = 'paper', card = 'auto',
  hint = 'Drag to turn · scroll or pinch to zoom', onReady, className, style,
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const sheet = useRef<Sheet | null>(null)
  const [wide, setWide] = useState(true)
  const [tall, setTall] = useState(true)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(src ? 'loading' : 'ready')
  const [touched, setTouched] = useState(false)
  const load = useRef(onLoad); load.current = onLoad
  const c = SHEET_THEMES[theme]
  const side = card === 'side' || (card === 'auto' && wide)
  const bottom = card === 'bottom' || (card === 'auto' && !wide)

  useEffect(() => {
    const canvas = cvs.current, el = box.current
    if (!canvas || !el) return
    const s = createModelSheet(canvas, { src, unlit, spin, period, shadow, draco, onLoad: (e) => { setState(e ? 'error' : 'ready'); load.current?.(e) } })
    sheet.current = s
    const fit = () => { const r = canvas.getBoundingClientRect(); s.resize(r.width, r.height); const b = el.getBoundingClientRect(); setWide(b.width > 640); setTall(b.height > 560) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(canvas); ro.observe(el)
    const io = new IntersectionObserver(([e]) => s.pause(!e.isIntersecting)); io.observe(canvas)
    onReady?.(s)
    return () => { ro.disconnect(); io.disconnect(); s.dispose(); sheet.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { setState(src ? 'loading' : 'ready'); sheet.current?.set({ src }) }, [src])
  useEffect(() => { sheet.current?.set({ unlit, spin, period, shadow, draco }) }, [unlit, spin, period, shadow, draco])

  // a short sheet with the block at the bottom keeps only the title, so the model keeps the room
  const brief = bottom && !tall
  const rest = brief ? [] : notes.length > 1 ? notes.slice(0, -1) : notes
  const legend = !brief && notes.length > 1 ? notes[notes.length - 1] : null
  const line = `1px solid ${c.ink}`
  const cell: React.CSSProperties = { padding: '10px 12px', borderBottom: line }

  const block = (
    <aside style={{ display: 'flex', flexDirection: 'column', fontSize: 11, lineHeight: 1.45, color: c.ink, ...(side ? { width: 240, borderLeft: line } : { borderTop: line }) }}>
      {side && (owner || date) ? (
        <>
          {owner ? <div style={{ ...cell, textAlign: 'right' }}>{owner}</div> : null}
          {date ? <div style={{ ...cell, borderBottom: 'none', color: c.muted }}>{date}</div> : null}
          <div style={{ flex: 1 }} />
        </>
      ) : side ? <div style={{ flex: 1 }} /> : null}
      <div style={{ height: 14, background: c.ink }} />
      {title || subtitle ? (
        <div style={{ ...cell, ...(rest.length || legend ? {} : { borderBottom: 'none' }) }}>
          {title ? <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>{title}</div> : null}
          {subtitle ? <div style={{ fontSize: 15, lineHeight: 1.2 }}>{subtitle}</div> : null}
        </div>
      ) : null}
      {rest.length ? (
        <div style={{ ...cell, ...(legend ? {} : { borderBottom: 'none' }) }}>
          {(side ? rest : rest.slice(0, 1)).map((p, i) => <p key={i} style={{ margin: i ? '9px 0 0' : 0 }}>{p}</p>)}
        </div>
      ) : null}
      {legend ? <div style={{ ...cell, borderBottom: 'none' }}><p style={{ margin: 0 }}>{legend}</p></div> : null}
    </aside>
  )

  return (
    <div
      ref={box}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', background: c.bg, color: c.ink, fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif', WebkitFontSmoothing: 'antialiased', padding: 16, boxSizing: 'border-box', ...style }}
    >
      <div style={{ display: 'flex', flexDirection: bottom ? 'column' : 'row', width: '100%', height: '100%', border: line, boxSizing: 'border-box' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 0 }}>
          <canvas
            ref={cvs}
            role="img"
            aria-label={title ? `3D model: ${title}` : '3D model'}
            onPointerDown={() => setTouched(true)}
            onWheel={() => setTouched(true)}
            style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }}
          />
          <div style={{ position: 'absolute', top: 14, left: 18, fontSize: 20, fontWeight: 700, letterSpacing: '.02em', pointerEvents: 'none' }}>{number}</div>
          {hint ? <div style={{ position: 'absolute', left: 18, bottom: 14, fontSize: 11, color: c.muted, pointerEvents: 'none', opacity: touched || state !== 'ready' ? 0 : 1, transition: 'opacity .6s' }}>{hint}</div> : null}
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: c.muted, pointerEvents: 'none', opacity: state === 'ready' ? 0 : 1, transition: 'opacity .6s' }}>
            {state === 'error' ? 'Could not load the model' : 'Loading the model'}
          </div>
        </div>
        {card === 'none' ? null : block}
      </div>
    </div>
  )
}
