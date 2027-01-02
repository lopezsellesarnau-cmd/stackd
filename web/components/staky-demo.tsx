'use client'

import { useEffect, useRef, useState } from 'react'

// Staky, live inside a blog post. `wear`: the stone with a face you can change. `cases`: the three cases it went through.
// three.js loads only when the demo gets close, and it draws only while it is on screen.
const FACES: [string, string, string][] = [
  ['sunset', 'Sunset rib', '#f7f3ea'], ['leopard', 'Leopard', '#141210'], ['ombre-berry', 'Berry ombre', '#f5f1e8'], ['glow', 'Glow stripes', '#fbf4ea'],
  ['mountain-brown', 'Snow peaks', '#d2c9ad'], ['checker', 'Melted check', '#f4efe6'], ['swirl-red', 'Red swirl', '#f5f1e8'], ['puffer-green', 'Green puffer', '#f5f1e8'],
]
const CASES = [['pill', 'Pill'], ['oval', 'Oval'], ['shell', 'Stone']] as const
type Api = { set: (s: { face: number; finish: 'black' | 'white'; mesh: number }) => void; stop: () => void }

async function start(canvas: HTMLCanvasElement, cases: boolean, still: boolean): Promise<Api> {
  const { THREE, MM, CENTER, loadMesh, makeRenderer, stone, makeFace } = await import('@/lib/staky-3d')
  const { renderer, scene } = makeRenderer(canvas), camera = new THREE.PerspectiveCamera(26, 1, 0.05, 100), turn = new THREE.Group()
  turn.scale.setScalar(MM); scene.add(turn)
  const mat = cases ? new THREE.MeshStandardMaterial({ color: 0xb9b9b5, roughness: 0.75, envMapIntensity: 0.5 }) : stone('black')
  const face = makeFace(), mouse = { x: 0, y: 0 }
  let token = 0, ry = -0.4, rx = 0.06, spin = 0, raf = 0, last = 0, seen = false, blink = 2, lid = 0, shown = { face: -1, finish: 'black', mesh: -1 }

  const build = async (i: number) => {
    const me = ++token, name = cases ? CASES[i][0] : 'shell', rock = name === 'shell'
    const geos = await Promise.all([loadMesh(name), rock ? loadMesh('lid') : null]); if (me !== token) return
    const inner = new THREE.Group(); geos.forEach((g: any) => g && inner.add(new THREE.Mesh(g, mat)))
    if (rock) { inner.position.copy(CENTER).negate(); face.group.position.y = 0 } else { geos[0].computeBoundingBox(); geos[0].boundingBox.getCenter(inner.position).negate() ; const b = geos[0].boundingBox; face.group.position.y = name === 'pill' ? b.max.y - (b.max.x - b.min.x) / 2 : 0 }
    inner.add(face.group)   // in the cases view the screen is black, with plain eyes
    turn.clear(); turn.add(inner); once()
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return
    renderer.setSize(w, h, false); const a = w / h, vh = Math.max(3 / 0.82, 1.9 / a)
    camera.aspect = a; camera.position.set(0, 0, vh / 2 / Math.tan(THREE.MathUtils.degToRad(13)) + 0.4); camera.updateProjectionMatrix(); once()
  }
  const ease = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
  const draw = (dt: number, t: number) => {
    const r = canvas.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (mouse.x - r.left - r.width / 2) / (innerWidth / 2))), y = Math.max(-1, Math.min(1, -(mouse.y - r.top - r.height / 2) / (innerHeight / 2)))
    if (cases) ry = still ? -0.5 : Math.sin(t * 0.6) * 0.75
    else { ry = ease(ry, -0.28 + x * 0.6, 4, dt); rx = ease(rx, 0.06 - y * 0.22, 4, dt) }
    spin = ease(spin, 0, 3.4, dt); turn.rotation.set(rx, Math.PI + ry + spin, 0.05, 'YXZ'); if (!still) turn.position.y = Math.sin(t * 0.9) * 0.03
    blink -= dt; if (blink < 0) { lid = 0.16; blink = 2.4 + Math.random() * 3 } lid = Math.max(0, lid - dt)
    face.look(x, y, lid && !still ? 0.1 + 0.9 * Math.abs(lid / 0.16 - 0.5) * 2 : 1); renderer.render(scene, camera)
  }
  const loop = (now: number) => { raf = seen ? requestAnimationFrame(loop) : 0; const dt = Math.min((now - last) / 1000, 0.05); last = now; draw(dt, now / 1000) }
  function once() { if (!raf) draw(0, 0) }
  const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }
  const r0 = canvas.getBoundingClientRect(); mouse.x = r0.left + r0.width / 2; mouse.y = r0.top + r0.height / 2
  addEventListener('pointermove', move, { passive: true })
  const ro = new ResizeObserver(size); ro.observe(canvas); size()
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }); io.observe(canvas)

  return {
    set(s) {
      if (s.mesh !== shown.mesh) build(s.mesh)
      if (!cases && s.face !== shown.face) { const [f, , eye] = FACES[s.face]; face.wear(f, eye); if (shown.face >= 0 && !still) spin = Math.PI * 2 }
      if (!cases && s.finish !== shown.finish) { (mat as any).setFinish(s.finish); if (!still) spin = Math.PI * 2 }
      shown = { ...s }
    },
    stop() { token++; cancelAnimationFrame(raf); seen = false; io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); renderer.dispose() },
  }
}

export function StakyDemo({ kind = 'wear' }: { kind?: 'wear' | 'cases' }) {
  const cases = kind === 'cases', canvas = useRef<HTMLCanvasElement>(null), api = useRef<Api | null>(null)
  const [state, setState] = useState({ face: 0, finish: 'black' as 'black' | 'white', mesh: 0 }), now = useRef(state)
  now.current = state

  useEffect(() => {
    const el = canvas.current!; let gone = false, asked = false
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || asked) return
      asked = true; near.disconnect()
      start(el, cases, matchMedia('(prefers-reduced-motion: reduce)').matches).then((a) => { if (gone) return a.stop(); api.current = a; a.set(now.current) }).catch((err) => console.warn('3D not available', err))
    }, { rootMargin: '400px 0px' })
    near.observe(el)
    return () => { gone = true; near.disconnect(); api.current?.stop(); api.current = null }
  }, [cases])
  useEffect(() => { api.current?.set(state) }, [state])

  const pill = (on: boolean) => `rounded-full px-3 py-1.5 text-[13px] ${on ? 'bg-[#0a0a0a] text-white' : 'text-[#0a0a0a] hover:bg-black/5'}`
  return (
    <div className="mt-6 bg-[#f4f4f0] px-4 pb-5 pt-4">
      <canvas ref={canvas} role="img" aria-label={cases ? 'The three cases of Staky in 3D: a pill, an oval and a stone' : 'Staky in 3D: a stone-shaped case with a round fabric face and two eyes that follow the cursor'} className={`mx-auto block w-full ${cases ? 'h-[300px]' : 'h-[420px]'}`} />
      {cases ? (
        <div className="mt-3 flex justify-center gap-1" role="group" aria-label="Case">
          {CASES.map(([id, name], i) => <button key={id} type="button" aria-pressed={state.mesh === i} onClick={() => setState({ ...state, mesh: i })} className={pill(state.mesh === i)}>{name}</button>)}
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Face">
            {FACES.map(([id, name], i) => <button key={id} type="button" title={name} aria-label={name} aria-pressed={state.face === i} onClick={() => setState({ ...state, face: i })} className="h-8 w-8 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(/staky/bw/t/${id}.webp)`, outline: state.face === i ? '2px solid #0a0a0a' : 'none', outlineOffset: 2 }} />)}
          </div>
          <div className="mt-3 flex justify-center gap-1" role="group" aria-label="Stone">
            {(['black', 'white'] as const).map((f) => <button key={f} type="button" aria-pressed={state.finish === f} onClick={() => setState({ ...state, finish: f })} className={`capitalize ${pill(state.finish === f)}`}>{f}</button>)}
          </div>
        </>
      )}
    </div>
  )
}
