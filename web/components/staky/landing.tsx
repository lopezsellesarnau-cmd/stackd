'use client'

// The Staky landing (/staky): white, blue, big type. The 3D Staky in the hero (eyes follow you), the weekly
// pack from the app (swipe to cut it open), six of Staky's own screens in a star, a 3D Staky you can turn
// around with what it is made of, and the waitlist. Design source: ~/staky/design/landing-v2.html
import { useEffect, useState } from 'react'

const B = '#2b4cff'

/** The waitlist: email + a blue pill. Remembers on this device that you joined, and your place */
function Join({ source }: { source: string }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [place, setPlace] = useState<number | null>(null)
  useEffect(() => {
    const s = localStorage.getItem('staky.waitlist')
    if (s) { setState('done'); setPlace(Number(s) || null) }
    const on = (e: Event) => { setState('done'); setPlace((e as CustomEvent).detail ?? null) }
    window.addEventListener('staky-joined', on)
    return () => window.removeEventListener('staky-joined', on)
  }, [])
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending'); setMsg('')
    const company = (e.currentTarget.elements.namedItem('company') as HTMLInputElement).value
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source, company }) })
      const j = await r.json()
      if (!r.ok) { setState('error'); setMsg(j.error ?? 'Something went wrong.'); return }
      localStorage.setItem('staky.waitlist', String(j.place ?? 1))
      window.dispatchEvent(new CustomEvent('staky-joined', { detail: j.place }))
    } catch { setState('error'); setMsg('No connection. Try again.') }
  }
  if (state === 'done')
    return (
      <div className="sk-done">
        <span className="sk-btn">you’re in{place ? ` · #${place}` : ''}</span>
        <p>we’ll write once, when drop 01 is ready.</p>
      </div>
    )
  return (
    <form className="sk-join" onSubmit={send}>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="sk-hp" aria-hidden />
      <label className="sr-only" htmlFor={`em-${source}`}>Email</label>
      <input id={`em-${source}`} type="email" required placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
      <button className="sk-btn" disabled={state === 'sending'}>{state === 'sending' ? 'saving…' : 'get in line'}</button>
      {msg && <p className="sk-err">{msg}</p>}
    </form>
  )
}

// the blue TPU ring around each of the six device screens, lit like in the app. Ring = 18% of the screen
// radius, the same as the real case (screen r 24.5 mm, case r 29 mm)
const TPU = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 280 280" width="600" height="600"><defs><filter id="t" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="h"/><feDiffuseLighting in="h" surfaceScale="5" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="46"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.25" k2="0" k3="0" k4="0" result="lit"/><feSpecularLighting in="h" surfaceScale="5" specularConstant=".38" specularExponent="9" lighting-color="#dfe6ff" result="s"><feDistantLight azimuth="235" elevation="58"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feMerge><feMergeNode in="lit"/><feMergeNode in="s2"/></feMerge></filter><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#0a145a" flood-opacity=".3"/></filter></defs><g filter="url(#sh)"><circle cx="120" cy="120" r="74" fill="#000"/><circle cx="120" cy="120" r="80.7" fill="none" stroke="#3352ff" stroke-width="13.5" filter="url(#t)"/></g></svg>`
const TPU_URL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TPU)
const DV: [string, string][] = [['weather', 'weather'], ['timer', 'focus timer'], ['music', 'music'], ['messages', 'messages'], ['clock', 'clock'], ['battery', 'battery']]

// faces that can come out of the pack: [name, eye colour, rarity]
const F: Record<string, [string, string, string]> = {
  'mountain-brown': ['Snow peaks', '#d2c9ad', 'rare'], 'puffer-check': ['Check puffer', '#f5f1e8', 'rare'], thermal: ['Thermal', '#ffd3e4', 'rare'], checker: ['Melted check', '#f4efe6', 'rare'],
  leopard: ['Leopard mohair', '#141210', 'rare'], 'rib-navy': ['Navy rib', '#f5f1e8', 'common'], 'stripe-brown': ['Choc stripe', '#f5f1e8', 'common'], 'cricket-black': ['Cricket cable', '#141414', 'common'],
  'ombre-berry': ['Berry ombré', '#f5f1e8', 'rare'], 'puffer-green': ['Green puffer', '#f5f1e8', 'common'],
}
const RC: Record<string, string> = { common: '#fff', rare: '#9fd0ff', secret: '#ffe14d' }

/** the pack from the app: swipe across the top to cut it, the card slides out and flips. Returns a cleanup */
function startPack() {
  const $ = (id: string) => document.getElementById(id) as HTMLElement
  const stage = $('sk-stage'), pk = $('sk-pk'), strip = $('sk-strip'), body = $('sk-body'), card = $('sk-card'), cut = $('sk-cut'), rays = $('sk-rays')
  const S = { cut: 0, lo: null as number | null, hi: 0, open: false, t0: 0, rx: 0, ry: 0, last: null as number | null, vis: false, prev: '' }
  const reset = () => {
    Object.assign(S, { cut: 0, lo: null, hi: 0, open: false, last: null }); stage.classList.remove('done'); cut.style.width = '0'; strip.style.opacity = body.style.opacity = '1'; rays.style.opacity = '0'
    const ks = Object.keys(F).filter(k => k !== S.prev), k = ks[Math.floor(Math.random() * ks.length)]; S.prev = k
    $('sk-fc').style.backgroundImage = `url(/staky/f/${k}.webp)`; $('sk-fc').querySelectorAll('i').forEach(i => (i.style.background = F[k][1]))
    $('sk-cn').textContent = F[k][0]; $('sk-cr').textContent = F[k][2]; $('sk-cr').style.background = RC[F[k][2]]
  }
  reset(); $('sk-again').onclick = reset
  const shred = (x: number) => { for (let i = 0; i < 2; i++) { const d = document.createElement('span'); d.className = 'sk-shred'; d.style.left = x + 'px'; d.style.top = '42px'; d.style.background = ['#d8ff3a', '#ff2bd6', '#9fd0ff', B][i * 2 + Math.floor(Math.random() * 2)]; pk.append(d)
    d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 60}px, ${60 + Math.random() * 50}px) rotate(${(Math.random() - .5) * 720}deg)`, opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.3,.1,.7,1)' }).onfinish = () => d.remove() } }
  const move = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); S.ry = ((e.clientX - r.left) / r.width - .5) * 30; S.rx = -((e.clientY - r.top) / r.height - .5) * 22
    if (S.lo !== null && !S.open) { const sr = pk.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - sr.left) / sr.width)); S.lo = Math.min(S.lo, f); S.hi = Math.max(S.hi, f); S.cut = S.hi - S.lo
      cut.style.left = S.lo * 236 + 'px'; cut.style.width = S.cut * 236 + 'px'; if (Math.abs(f - (S.last ?? f)) > .025) { S.last = f; shred(f * 236) } if (S.cut > .9) { S.open = true; S.t0 = performance.now() / 1000 } } }
  const down = (e: PointerEvent) => { const sr = pk.getBoundingClientRect(); if (!S.open && e.clientY < sr.top + sr.height * .4) { stage.setPointerCapture(e.pointerId); S.lo = S.hi = (e.clientX - sr.left) / sr.width } }
  const up = () => { if (!S.open) S.lo = null }
  stage.addEventListener('pointermove', move); stage.addEventListener('pointerdown', down); stage.addEventListener('pointerup', up)
  const io = new IntersectionObserver(es => { S.vis = es[0].isIntersecting }); io.observe(stage)
  const easeB = (k: number) => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2), easeO = (k: number) => 1 - Math.pow(1 - k, 3), cl = (x: number) => Math.max(0, Math.min(1, x))
  let raf = 0
  const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!S.vis) return; const t = now / 1000, sway = S.open ? 0 : 1
    const rx = S.rx * sway + Math.sin(t * 1.1) * 3 * sway, ry = S.ry * sway + Math.sin(t * .8) * 6 * sway
    pk.style.setProperty('--ry', ry + 'deg'); pk.style.transform = `scale(var(--pks, 1.25)) rotateX(${rx}deg) rotateY(${ry}deg) translateY(${Math.sin(t * 1.5) * 4 * sway}px)`
    if (!S.open) { const hr = (S.lo ?? 0) < .5; strip.style.transformOrigin = hr ? '100% 100%' : '0 100%'; strip.style.transform = `translateZ(1px) rotate(${(hr ? -1 : 1) * S.cut * 7}deg)`; body.style.transform = 'translateZ(1px)'; card.style.transform = 'translateZ(-3px)'; return }
    const u = t - S.t0, s1 = Math.min(u, 1.2)
    strip.style.transform = `translateZ(1px) translate(${120 * s1}px, ${-260 * s1 + 520 * s1 * s1}px) rotateZ(${s1 * 160}deg) rotateX(${s1 * 220}deg)`; strip.style.opacity = String(1 - cl((u - .6) / .4))
    const sh = u < .6 ? Math.sin(u * 50) * (.6 - u) * 5 : 0, puff = 1 + Math.sin(cl(u / .4) * Math.PI) * .03, fd = Math.max(0, u - 1.5)
    body.style.transform = `translateZ(1px) translateY(${520 * fd * fd}px) rotateZ(${sh + fd * 24}deg) rotateX(${fd * 50}deg) scale(${puff})`; body.style.opacity = String(1 - cl((u - 2.1) / .3))
    const out = cl((u - .45) / 1), slide = out < .5 ? 2 * out * out : 1 - Math.pow(-2 * out + 2, 2) / 2, c = cl((u - 1.6) / .8), cE = easeB(c), fl = cl((u - 1.8) / .7), fE = fl ? easeB(fl) : 0
    card.style.transform = `translateZ(${c ? -3 + 40 * cE : -3}px) translateY(${-slide * 150 + (c ? easeO(c) * 160 : 0)}px) rotateZ(${Math.sin(u * 9) * (1 - out) * 1.5}deg) rotateY(${fE * 180}deg) scale(${1 + .2 * (c ? cE : 0)})`
    rays.style.opacity = String(cl((u - 2.1) / .4)); rays.style.transform = `rotate(${t * 20}deg)`
    if (u > 2.6) stage.classList.add('done') }
  raf = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(raf); io.disconnect(); stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerdown', down); stage.removeEventListener('pointerup', up) }
}

export function StakyLanding() {
  useEffect(() => {
    const stopPack = startPack()
    const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
    document.querySelectorAll('.sk .rv').forEach(el => rv.observe(el))
    // the two 3D Stakys load after the page (three.js is only fetched here)
    let dead = false; const stakys: { destroy(): void }[] = []
    import('./staky3d.js').then(({ mountStaky }) => {
      if (dead) return
      const hero = document.getElementById('sk-3d') as HTMLCanvasElement, turn = document.getElementById('sk-3d-turn') as HTMLCanvasElement
      stakys.push(mountStaky(hero, { face: 'mountain-brown', distance: 150, lift: 0, restYaw: -0.38, restPitch: -0.2, lite: true }))
      stakys.push(mountStaky(turn, { face: 'puffer-check', distance: 165, lift: 0, restYaw: 0.5, restPitch: -0.15, lite: true, drag: true }))
    })
    return () => { dead = true; stopPack(); rv.disconnect(); stakys.forEach(s => s.destroy()) }
  }, [])

  return (
    <main id="contenido" className="sk">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <nav className="sk-nav">
        <a href="#" className="sk-logo" aria-label="staky">st<i />ky</a>
        <a href="#join" className="sk-btn">join the waitlist</a>
      </nav>

      <div className="sk-wrap sk-hero">
        <div>
          <h1 className="sk-big rv"><span>a tiny</span><span>friend</span><span>you wear.</span></h1>
          <p className="rv">a round screen with a fabric face and two eyes that follow you. it doesn’t talk. it does things.</p>
          <div className="rv"><Join source="staky-hero" /></div>
        </div>
        <canvas className="sk-3d" id="sk-3d" aria-label="Staky in 3D: a round blue device with a knitted snow-peaks face, looking at you" />
      </div>
      <hr className="sk-rule" />

      <section><div className="sk-wrap sk-packsec">
        <div className="rv">
          <h2 className="sk-mid"><span>a new face</span><span>every week.</span></h2>
          <p style={{ marginTop: 26 }}>every monday a pack lands in the app. cut it open and a new face slides out for your staky. 24 to collect, two of them secret.</p>
          <p className="sk-lbl" style={{ marginTop: 18 }}>try it → swipe across the top of the pack</p>
        </div>
        <div className="sk-stage rv" id="sk-stage">
          <div className="sk-rays" id="sk-rays" />
          <div className="sk-pk" id="sk-pk">
            <div className="sk-card" id="sk-card">
              <div className="sk-cb"><b>staky</b></div>
              <div className="sk-cf"><div className="sk-fc" id="sk-fc"><i /><i /></div><div className="sk-cn" id="sk-cn" /><div className="sk-cr" id="sk-cr" /></div>
            </div>
            <div className="sk-body" id="sk-body"><div className="sk-foil" /><div className="sk-crimp" style={{ bottom: 0 }} /><div className="sk-art">?<small>drop 01</small></div><div className="sk-sheen" /></div>
            <div className="sk-strip" id="sk-strip"><div className="sk-foil" /><div className="sk-crimp" style={{ top: 0 }} /><div className="sk-sheen" /></div>
            <div className="sk-cutline" /><div className="sk-cut" id="sk-cut" />
          </div>
          <div className="sk-pkhint sk-lbl">swipe to cut <i>→</i></div>
          <button className="sk-btn sk-again" id="sk-again">open another</button>
        </div>
      </div></section>
      <hr className="sk-rule" />

      <section><div className="sk-wrap">
        <h2 className="sk-mid rv" style={{ textAlign: 'center' }}><span>it doesn’t talk.</span><span>it does things.</span></h2>
        <div className="sk-star rv">
          <div className="sk-mid2"><p className="sk-lbl" style={{ margin: '0 auto' }}>on staky’s own screen</p><p style={{ margin: '10px auto 0' }}>the weather, a focus timer, the song that’s playing, who wrote you. drawn in fur, right on its face.</p></div>
          {DV.map(([k, n], i) => { const a = (-90 + i * 60) * Math.PI / 180, r = i % 2 ? 1.07 : 1
            return (
              <div key={k} className="sk-dv" style={{ ['--x' as string]: (Math.cos(a) * r).toFixed(3), ['--y' as string]: (Math.sin(a) * r).toFixed(3), animationDelay: `-${i * .9}s` }}>
                <img className="sk-ring" src={TPU_URL} alt="" />
                <div className="sk-scr"><img src={`/staky/dev/${k}.webp`} alt={`${n} on staky’s screen`} loading="lazy" /></div>
                <div className="sk-lbl sk-dvl">{n}</div>
              </div>
            ) })}
        </div>
      </div></section>
      <hr className="sk-rule" />

      <section><div className="sk-wrap">
        <h2 className="sk-mid rv"><span>your answers</span><span>brew its face.</span></h2>
        <div className="sk-steps">
          <div className="rv"><b>1</b><h3>seven questions</h3><p>morning or night, your season, cat or dog. nothing about faces.</p></div>
          <div className="rv"><b>2</b><h3>it brews on the device</h3><p>every answer becomes an orb. they spin, collide, flash, and the eyes open.</p></div>
          <div className="rv"><b>3</b><h3>meet yours</h3><p>common, rare, or one of the secret ones. with its own serial.</p></div>
        </div>
      </div></section>
      <hr className="sk-rule" />

      <section><div className="sk-wrap">
        <h2 className="sk-mid rv" style={{ textAlign: 'center' }}><span>turn it around.</span></h2>
        <div className="sk-turn">
          <div className="rv sk-r"><h3 className="sk-lbl">made of</h3><ul>
            <li><b>blue tpu case</b><span>soft rubber, 1.6 mm, grips your hand</span></li>
            <li><b>aluminium body</b><span>55 mm across, 15 mm thin</span></li>
            <li><b>1.75″ round amoled</b><span>466 × 466, under glass</span></li>
            <li><b>lanyard loops</b><span>wear it, clip it, hang it</span></li></ul></div>
          <div className="rv"><canvas id="sk-3d-turn" aria-label="Staky in 3D. Drag to turn it around." /><p className="sk-lbl sk-hint">drag to turn it ↻</p></div>
          <div className="rv"><h3 className="sk-lbl">it can</h3><ul>
            <li><b>look at you</b><span>a fabric face, eyes that follow and blink</span></li>
            <li><b>show what matters</b><span>weather, timer, music, messages</span></li>
            <li><b>feel motion</b><span>picks it up, shakes, taps</span></li>
            <li><b>make little sounds</b><span>a small speaker, never a voice</span></li>
            <li><b>charge over usb-c</b><span>talks to your iphone over bluetooth</span></li></ul></div>
        </div>
      </div></section>
      <hr className="sk-rule" />

      <section id="join"><div className="sk-wrap">
        <p className="sk-lbl">drop 01 · 2027</p>
        <h2 className="sk-big rv" style={{ marginBottom: 30 }}><span>get in</span><span>line.</span></h2>
        <Join source="staky-end" />
        <p className="sk-soft" style={{ marginTop: 16 }}>one email when it’s ready. no spam.</p>
      </div></section>
      <hr className="sk-rule" />
      <footer className="sk-foot sk-lbl"><span>staky is made by <a href="/">stackd</a></span><span>© 2026</span></footer>
    </main>
  )
}

const CSS = `
.sk { --b: ${B}; background: #fff; color: var(--b); font: 500 17px/1.5 var(--f-grotesk), sans-serif; overflow-x: hidden; }
.sk * { box-sizing: border-box; }
.sk-wrap { width: min(1200px, 100% - 48px); margin: 0 auto; position: relative; }
.sk-big { font: 400 clamp(64px, 10.5vw, 168px)/.86 var(--f-bagel); letter-spacing: -.02em; margin: 0; }
.sk-mid { font: 400 clamp(46px, 6.4vw, 104px)/.9 var(--f-bagel); letter-spacing: -.02em; margin: 0; }
.sk-big span, .sk-mid span { display: block; }
.sk-lbl { font: 400 12px/1 var(--f-silk); letter-spacing: .02em; }
.sk p { max-width: 440px; }
.sk-soft { color: rgba(43,76,255,.75); }
.sk-nav { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; padding: 16px 28px; background: rgba(255,255,255,.88); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
.sk-logo { font: 400 30px/1 var(--f-bagel); text-decoration: none; color: var(--b); display: flex; align-items: center; }
.sk-logo i { display: inline-block; width: 26px; height: 26px; margin: 0 1px; border-radius: 50%; background: url(/staky/f/mountain-brown.webp) center / 118%; box-shadow: 0 0 0 4px var(--b); position: relative; top: 2px; }
.sk-btn { display: inline-flex; align-items: center; justify-content: center; height: 44px; padding: 0 20px; border-radius: 22px; background: var(--b); color: #fff; font: 400 13px var(--f-silk); text-decoration: none; border: 0; cursor: pointer; }
.sk-btn:hover { background: #1a36f5; } .sk-btn:disabled { opacity: .6; }
.sk-hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; min-height: calc(100vh - 76px); padding: 20px 0 60px; }
.sk-hero p { margin: 28px 0 22px; font-size: 19px; }
.sk-3d { width: 100%; aspect-ratio: 1; max-height: 74vh; display: block; }
.sk-join { display: flex; flex-wrap: wrap; gap: 8px; max-width: 460px; }
.sk-join input[type=email] { flex: 1; min-width: 0; height: 56px; padding: 0 22px; border: 2px solid var(--b); border-radius: 28px; font: 500 16px var(--f-grotesk); color: var(--b); background: #fff; outline: none; }
.sk-join input::placeholder { color: rgba(43,76,255,.45); } .sk-join input:focus { box-shadow: 0 0 0 4px rgba(43,76,255,.15); }
.sk-join .sk-btn { height: 56px; border-radius: 28px; padding: 0 24px; font-size: 15px; }
.sk-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.sk-err { width: 100%; margin: 4px 0 0; color: #e0245e; font-size: 14px; }
.sk-done p { margin: 12px 0 0; color: rgba(43,76,255,.75); } .sk-done .sk-btn { cursor: default; height: 56px; border-radius: 28px; padding: 0 24px; font-size: 15px; }
.sk-rule { height: 2px; background: var(--b); margin: 0; border: 0; }
.sk section { padding: 120px 0; }
.sk-packsec { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; }
.sk-stage { position: relative; height: 560px; perspective: 900px; display: grid; place-items: center; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.sk-pk { position: relative; width: 236px; height: 330px; transform-style: preserve-3d; }
.sk-card { position: absolute; left: 30px; top: 58px; width: 176px; height: 240px; transform-style: preserve-3d; }
.sk-card > div { position: absolute; inset: 0; border-radius: 18px; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.sk-cb { background: var(--b); border: 6px solid #fff; background-image: radial-gradient(rgba(255,255,255,.35) 2px, transparent 2.5px); background-size: 14px 14px; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(10,20,90,.25); }
.sk-cb b { font: 400 38px/1 var(--f-bagel); color: #fff; transform: rotate(-8deg); }
.sk-cf { background: #fff; transform: rotateY(180deg); display: flex; flex-direction: column; align-items: center; padding-top: 20px; box-shadow: 0 0 0 3px var(--b), 0 14px 30px rgba(10,20,90,.25); }
.sk-fc { width: 134px; height: 134px; border-radius: 50%; background-size: 118%; background-position: center; position: relative; box-shadow: 0 0 0 4px var(--b); }
.sk-fc i { position: absolute; top: 37%; width: 14.8%; height: 29.5%; border-radius: 99px; } .sk-fc i:first-child { left: 24.8%; } .sk-fc i:last-child { left: 60.4%; }
.sk-cn { margin-top: 14px; font: 700 18px var(--f-grotesk); color: #111; text-transform: lowercase; }
.sk-cr { margin-top: 6px; padding: 3px 8px 2px; font: 400 10px/1 var(--f-silk); color: #111; box-shadow: 0 0 0 2px #111; }
.sk-body, .sk-strip { position: absolute; left: 0; width: 236px; overflow: hidden; }
.sk-body { top: 44px; height: 286px; } .sk-strip { top: 0; height: 46px; transform-origin: 0 100%; }
.sk-foil { position: absolute; inset: 0; background: conic-gradient(from calc(200deg + var(--ry, 0deg) * 3), #2b4cff, #6f8bff, #ff2bd6, #2b4cff, #9fd0ff, #d8ff3a, #2b4cff); }
.sk-crimp { position: absolute; left: 0; right: 0; height: 22px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.5) 0 3px, rgba(255,255,255,.1) 3px 7px); }
.sk-sheen { position: absolute; inset: -40%; background: linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.55) 48%, rgba(255,255,255,0) 60%); transform: translateX(calc(var(--ry, 0deg) * -4)); }
.sk-art { position: absolute; inset: 0; display: grid; place-items: center; font: 400 92px/1 var(--f-bagel); color: #fff; text-shadow: 0 4px 0 rgba(0,0,0,.18); }
.sk-art small { position: absolute; bottom: 34px; font: 400 12px var(--f-silk); text-shadow: none; }
.sk-cutline { position: absolute; left: 0; right: 0; top: 44px; border-top: 2px dashed rgba(255,255,255,.9); z-index: 2; }
.sk-cut { position: absolute; left: 0; top: 42px; height: 5px; width: 0; background: #d8ff3a; box-shadow: 0 0 10px #d8ff3a; border-radius: 3px; z-index: 3; }
.sk-shred { position: absolute; width: 6px; height: 9px; z-index: 6; pointer-events: none; border-radius: 1px; }
.sk-rays { position: absolute; left: 50%; top: 50%; width: 620px; height: 620px; margin: -310px; border-radius: 50%; opacity: 0; pointer-events: none; background: repeating-conic-gradient(rgba(43,76,255,.18) 0 7deg, rgba(43,76,255,0) 7deg 18deg); -webkit-mask: radial-gradient(circle, #000 18%, transparent 62%); mask: radial-gradient(circle, #000 18%, transparent 62%); }
.sk-pkhint { position: absolute; left: 0; right: 0; bottom: 18px; text-align: center; } .sk-pkhint i { display: inline-block; font-style: normal; animation: sk-nudge 1.2s ease-in-out infinite; }
@keyframes sk-nudge { 50% { transform: translateX(8px) } }
.sk-again { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); opacity: 0; pointer-events: none; transition: opacity .4s; }
.sk-stage.done .sk-again { opacity: 1; pointer-events: auto; } .sk-stage.done .sk-pkhint { opacity: 0; }
.sk-star { position: relative; height: 760px; margin-top: 30px; }
.sk-mid2 { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); text-align: center; width: 300px; }
.sk-star { --R: 280px; --sx: 1.18; --sy: 1; --oy: 0px; }
.sk-dv { position: absolute; left: calc(50% + var(--x) * var(--R) * var(--sx)); top: calc(50% + var(--oy) + var(--y) * var(--R) * var(--sy)); width: 210px; height: 210px; margin: -105px; animation: sk-fl 6s ease-in-out infinite; }
.sk-ring { position: absolute; left: -32px; top: -32px; width: 274px; height: 274px; max-width: none; pointer-events: none; }
.sk-scr { position: absolute; left: 50%; top: 50%; width: 140px; height: 140px; margin: -70px; border-radius: 50%; overflow: hidden; background: #000; }
.sk-scr img { width: 100%; height: 100%; display: block; }
.sk-dvl { position: absolute; left: 0; right: 0; top: 232px; text-align: center; }
@keyframes sk-fl { 50% { translate: 0 -10px } }
.sk-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; margin-top: 60px; }
.sk-steps b { display: block; font: 400 56px/1 var(--f-bagel); } .sk-steps h3 { margin: 14px 0 6px; font: 700 22px var(--f-grotesk); } .sk-steps p { margin: 0; color: rgba(43,76,255,.8); }
.sk-turn { display: grid; grid-template-columns: 1fr 1.25fr 1fr; gap: 24px; align-items: center; margin-top: 40px; }
.sk-turn canvas { width: 100%; aspect-ratio: 1; display: block; }
.sk-turn ul { list-style: none; margin: 0; padding: 0; } .sk-turn li { padding: 14px 0; border-top: 2px solid var(--b); } .sk-turn li:last-child { border-bottom: 2px solid var(--b); }
.sk-turn li b { display: block; font: 700 18px/1.2 var(--f-grotesk); } .sk-turn li span { font-size: 15px; color: rgba(43,76,255,.75); }
.sk-turn h3 { margin: 0 0 12px; } .sk-r { text-align: right; } .sk-hint { text-align: center; margin: 4px auto 0; }
.sk-foot { display: flex; justify-content: space-between; padding: 26px 28px; } .sk-foot a { color: var(--b); }
.sk .rv { opacity: 0; transform: translateY(24px); transition: opacity .7s, transform .7s cubic-bezier(.2,.8,.2,1); } .sk .rv.in { opacity: 1; transform: none; }
@media (max-width: 900px) {
  .sk-hero, .sk-packsec { grid-template-columns: 1fr; } .sk-3d { order: -1; max-height: 52vh; } .sk-steps { grid-template-columns: 1fr; gap: 30px; }
  .sk-turn { grid-template-columns: 1fr; } .sk-turn canvas { max-width: 420px; margin: 0 auto; } .sk-turn > div:nth-child(2) { order: -1; } .sk-r { text-align: left; }
  .sk-star { --R: 112px; --sx: 1; --sy: 1.28; --oy: 36px; height: 540px; margin-top: 28px; } .sk-mid2 { position: static; transform: none; width: 100%; margin: 0 auto 10px; } .sk-dv { scale: .5; } .sk-dvl { font-size: 22px; top: 222px; }
  .sk-stage { height: 460px; --pks: .95; } .sk-join { flex-direction: column; } .sk-join input[type=email] { flex: none; width: 100%; } .sk-join .sk-btn { width: 100%; } .sk section { padding: 80px 0; }
}
@media (prefers-reduced-motion: reduce) { .sk-dv, .sk-pkhint i { animation: none; } .sk .rv { opacity: 1; transform: none; transition: none; } }
`
