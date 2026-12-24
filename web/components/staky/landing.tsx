'use client'

// The Staky landing (/staky): dark, die-cut stickers, letters made of our own fabrics, and every face with
// the long StackD eyes that look at your pointer and blink. Two waitlist forms (hero and the end).
import { useEffect, useState } from 'react'

const W = '#f4efe6'
type Rarity = 'common' | 'rare' | 'secret'
const FACES: [string, string, string, Rarity][] = [
  ['knit3d-olive', 'Olive rib', W, 'common'], ['mohair-star', 'Brushed star', W, 'rare'], ['mohair-dye', 'Olive tie-dye', W, 'rare'], ['rib-navy', 'Navy rib', W, 'common'],
  ['puffer-green', 'Green puffer', W, 'common'], ['stripe-brown', 'Choc stripe', W, 'common'], ['puffer-check', 'Check puffer', W, 'rare'], ['ombre-berry', 'Berry ombré', W, 'rare'],
  ['cricket-black', 'Cricket cable', '#141414', 'common'], ['mountain-brown', 'Snow peaks', '#d2c9ad', 'rare'], ['spray-cable', 'Sprayed cable', '#6a3c20', 'common'], ['wave-navy', 'Navy wave', W, 'common'],
  ['brushed-turquoise', 'Brushed cow', '#7cb8b4', 'rare'], ['airbrush', 'Airbrush', '#3a3530', 'rare'], ['thermal', 'Thermal', '#ffd3e4', 'rare'], ['swirl-red', 'Red swirl', '#f7f3ec', 'rare'],
  ['boucle-squiggle', 'Bouclé squiggle', W, 'rare'], ['drip-brown', 'Brown drip', '#5c2a17', 'rare'], ['aura', 'Aura', '#d4ea5a', 'secret'], ['jupiter', 'Jupiter rib', W, 'rare'],
  ['shag-staky', 'STAKY shag', '#f4efe6', 'secret'], ['dice', 'Dice & spiral', '#121212', 'rare'], ['checker', 'Melted check', '#f4efe6', 'rare'], ['leopard', 'Leopard mohair', '#141210', 'rare'],
]
const EYE = Object.fromEntries(FACES.map(f => [f[0], f[2]]))
const RB = ['#5ee7ff', '#a78bfa', '#ff7ab6', '#ffc56b', '#5ee7ff']

/** One Staky: the fabric in a circle with the two long eyes on top */
function Face({ k, size, ring = false, children, i = 0 }: { k: string; size: number; ring?: boolean; children?: React.ReactNode; i?: number }) {
  const ew = size * 0.135, eh = size * 0.27, gap = size * 0.2
  return (
    <div className={`sk-face ${ring ? 'sk-ring' : ''}`} style={{ width: size, height: size, backgroundImage: `url(/staky/f/${k}.webp)` }}>
      <div className="sk-eyes" style={{ gap, ['--m' as string]: `${size * 0.05}px`, animationDelay: `-${(i * 1.37) % 5}s` }}>
        <i style={{ width: ew, height: eh, background: EYE[k] ?? W }} />
        <i style={{ width: ew, height: eh, background: EYE[k] ?? W }} />
      </div>
      {children}
    </div>
  )
}

// "several shapes and textures" type: every letter its own material (our fabrics, checker, chrome, outline, serif…)
const BRIGHT = ['checker', 'ombre-berry', 'swirl-red', 'thermal', 'jupiter', 'aura', 'mohair-star', 'brushed-turquoise', 'airbrush', 'puffer-green', 'boucle-squiggle', 'mohair-dye']
const LSTY = ['fab', 'chr', 'fab', 'out', 'fab', 'ser', 'chk', 'fab', 'blb', 'fab', 'pnk']
function Tex({ text, seed = 0 }: { text: string; seed?: number }) {
  let n = seed * 7, i = -1
  return (
    <span className="sk-tw" aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} aria-hidden>{wi > 0 && ' '}<span className="sk-w">
          {Array.from(word).map(ch => {
            i++
            const st = LSTY[(n++ * 5 + i * 3 + seed) % LSTY.length], rot = ((i * 37 + seed * 11) % 9) - 4, dy = ((i * 13 + seed) % 5) - 2
            const bg = st === 'fab' ? { backgroundImage: `url(/staky/t/${BRIGHT[(i * 7 + seed * 5) % BRIGHT.length]}.webp)` } : {}
            return <span key={i} className={`L-${st}`} style={{ ...bg, transform: `rotate(${rot}deg) translateY(${dy}px)`, ['--i' as string]: i }}>{ch}</span>
          })}
        </span></span>
      ))}
    </span>
  )
}

/** The waitlist: email + a white pill. Remembers on this device that you joined, and your place */
function Join({ source, light = false }: { source: string; light?: boolean }) {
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
        <span className="sk-sticker" style={{ background: '#3ddc6a', color: '#0b0b0b', transform: 'rotate(-4deg)' }}>you’re in{place ? ` · #${place}` : ''}</span>
        <p style={{ color: light ? '#0b0b0b' : '#bbb' }}>We’ll write once, when drop 01 is ready. Your answers brew your face then.</p>
      </div>
    )
  return (
    <form className={`sk-form ${light ? 'sk-light' : ''}`} onSubmit={send}>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="sk-hp" aria-hidden />
      <label className="sr-only" htmlFor={`em-${source}`}>Email</label>
      <input id={`em-${source}`} type="email" required placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} className={light ? 'sk-in sk-in-l' : 'sk-in'} />
      <div className="sk-cta">
        <button className="sk-pill" disabled={state === 'sending'}>{state === 'sending' ? 'saving…' : 'get in line'}</button>
        <span className="sk-dot" aria-hidden>?</span>
      </div>
      {msg && <p className="sk-err">{msg}</p>}
    </form>
  )
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }))
    f(); const id = setInterval(f, 15000); return () => clearInterval(id)
  }, [])
  return <b className="sk-time">{t || '12:00'}</b>
}

// stickers around the hero title: [face, left %, top %, size, rotation]
const WALL: [string, number, number, number, number][] = [
  ['checker', 4, 8, 150, -8], ['thermal', 78, 6, 120, 7], ['leopard', 87, 40, 160, -5], ['airbrush', 2, 55, 130, 6], ['ombre-berry', 16, 78, 100, -4],
  ['jupiter', 70, 74, 116, 9], ['mohair-star', 46, 84, 90, -10], ['brushed-turquoise', 26, 3, 86, 12], ['swirl-red', 62, 2, 76, -6], ['puffer-green', 92, 82, 84, 4],
]

// on a phone only five stickers stay, along the top and bottom edges, clear of the text
const MOB: Record<string, string> = { checker: 'm-top', thermal: 'm-top', 'swirl-red': 'm-top', 'ombre-berry': 'm-bot', jupiter: 'm-bot' }

export function StakyLanding() {
  useEffect(() => {
    const root = document.documentElement
    // the eyes follow the pointer with an eased glide; the loop stops when they arrive
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, sy = -1
    const tick = () => {
      cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14
      root.style.setProperty('--lx', cx.toFixed(4)); root.style.setProperty('--ly', cy.toFixed(4))
      const y = Math.min(scrollY, innerHeight * 1.2)
      if (y !== sy) { sy = y; root.style.setProperty('--sy', y.toFixed(1)) }
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; wake() }
    const scroll = () => { if (scrollY < innerHeight * 1.3 || sy < innerHeight * 1.2) wake() }
    addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', scroll, { passive: true })
    const idle = matchMedia('(hover: none)').matches ? setInterval(() => { tx = Math.random() * 1.6 - 0.8; ty = Math.random() * 1.2 - 0.6; wake() }, 2400) : 0
    // things rise in as they come into view, once
    const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
    document.querySelectorAll('.rv').forEach(el => rv.observe(el))
    // sections out of view pause their animations (floating, blinking, the timer, the rainbow)
    const off = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('sk-off', !e.isIntersecting)), { rootMargin: '120px' })
    document.querySelectorAll('.sk section').forEach(el => off.observe(el))
    return () => { clearInterval(idle); removeEventListener('pointermove', move); removeEventListener('scroll', scroll); cancelAnimationFrame(raf); rv.disconnect(); off.disconnect() }
  }, [])

  return (
    <main id="contenido" className="sk">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <nav className="sk-nav">
        <a href="/" className="sk-back">← StackD</a>
        <a href="#join" className="sk-sticker" style={{ background: '#fff', color: '#0b0b0b' }}>join the waitlist</a>
      </nav>

      {/* ── hero ── */}
      <section className="sk-hero">
        <div className="sk-wall" aria-hidden>
          {WALL.map(([k, l, t, s, r], i) => (
            <div key={k} className={`sk-float ${MOB[k] ?? 'm-no'}`} style={{ left: `${l}%`, top: `${t}%`, ['--r' as string]: `${r}deg`, ['--k' as string]: 0.15 + (i % 4) * 0.12, animationDelay: `-${i * 0.7}s` }}>
              <Face k={k} size={s} i={i} />
            </div>
          ))}
          <span className="sk-sticker sk-float" style={{ left: '20%', top: '30%', background: '#ffe94d', color: '#0b0b0b', ['--r' as string]: '-9deg', ['--k' as string]: 0.5 }}>drop 01</span>
          <span className="sk-sticker sk-float" style={{ left: '74%', top: '30%', background: '#5ee7ff', color: '#0b0b0b', ['--r' as string]: '8deg', ['--k' as string]: 0.35, animationDelay: '-2s' }}>??</span>
        </div>
        <div className="sk-hero-c">
          <h1 className="sk-big rv"><Tex text="STAKY" seed={2} /></h1>
          <p className="sk-lead rv" style={{ ['--d' as string]: '.35s' }}>A tiny friend you wear.</p>
          <p className="sk-sub rv" style={{ ['--d' as string]: '.45s' }}>A round screen with a fabric face and two eyes that follow you. It doesn’t talk. It does things.</p>
          <div id="join-top" className="rv" style={{ ['--d' as string]: '.55s' }}><Join source="hero" /></div>
        </div>
      </section>

      {/* ── what it does ── */}
      <section className="sk-blue">
        <div className="sk-frame">
          <div className="sk-blob rv"><span className="sk-pk">no voice</span><h2><Tex text="IT DOESN’T TALK." seed={4} /><br /><Tex text="IT DOES THINGS." seed={7} /></h2></div>
          <div className="sk-acts">
            <article className="sk-card rv">
              <Face k="knit3d-olive" size={150} ring i={1}><Clock /></Face>
              <h3>“What time is it?”</h3><p>It shows you, right there on its face.</p>
            </article>
            <article className="sk-card rv">
              <Face k="rib-navy" size={150} ring i={2}><span className="sk-sun" /></Face>
              <h3>“Do I need a jacket?”</h3><p>The weather, drawn over its fabric.</p>
            </article>
            <article className="sk-card rv">
              <Face k="stripe-brown" size={150} ring i={3}><span className="sk-drain" /></Face>
              <h3>“Ten minutes for the pasta.”</h3><p>A timer that drains its face.</p>
            </article>
            <article className="sk-card rv">
              <Face k="mohair-dye" size={150} ring i={4}><span className="sk-rainbow" /></Face>
              <h3>Little sounds, a rainbow light.</h3><p>That’s how it answers. Shake it, tap it, wave at it.</p>
            </article>
          </div>
        </div>
      </section>

      {/* ── the brew ── */}
      <section className="sk-dark">
        <div className="sk-frame sk-brew">
          <div>
            <div className="sk-blob rv" style={{ transform: 'rotate(2deg)' }}><span className="sk-pk">it’s a mystery</span><h2><Tex text="YOUR ANSWERS" seed={1} /><br /><Tex text="BREW ITS FACE" seed={5} /></h2></div>
            <ol className="sk-steps rv">
              <li><b>1</b><span><strong>Seven questions.</strong> Morning or night, your season, cat or dog. Nothing about faces.</span></li>
              <li><b>2</b><span><strong>It brews on the device.</strong> Every answer drops a colour in; it swirls, flashes and opens its eyes.</span></li>
              <li><b>3</b><span><strong>Meet yours.</strong> Common, rare, or one of the secret ones. With its own serial and its own nerves.</span></li>
            </ol>
          </div>
          <div className="sk-phones rv" aria-hidden>
            <div className="sk-phone" style={{ transform: 'rotate(-7deg) translateY(24px)' }}><img src="/staky/app/quiz.webp" alt="" /></div>
            <div className="sk-phone sk-mid"><img src="/staky/app/reveal.webp" alt="" /></div>
            <div className="sk-phone" style={{ transform: 'rotate(6deg) translateY(30px)' }}><img src="/staky/app/pet.webp" alt="" /></div>
            <img className="sk-pot" src="/staky/app/brew.webp" alt="" />
          </div>
        </div>
      </section>

      {/* ── the faces ── */}
      <section className="sk-dark" style={{ paddingTop: 40 }}>
        <div className="sk-frame">
          <h2 className="sk-h2 rv"><Tex text="25 FACES." seed={3} /> <Tex text="ONE IS YOURS." seed={6} /></h2>
          <div className="sk-grid">
            {FACES.map(([k, name, , r], i) => (
              <figure key={k} className="sk-fc rv" style={{ ['--d' as string]: `${(i % 5) * 0.06}s` }}>
                {r === 'secret' ? <div className="sk-secret" style={{ width: 112, height: 112 }}>?</div> : <Face k={k} size={112} i={i} />}
                <figcaption><span>{r === 'secret' ? '???' : name}</span><em className={`sk-r sk-${r}`}>{r}</em></figcaption>
              </figure>
            ))}
            <figure className="sk-fc rv" style={{ ['--d' as string]: '.24s' }}><div className="sk-secret" style={{ width: 112, height: 112 }}>?</div><figcaption><span>???</span><em className="sk-r sk-secret-t">secret</em></figcaption></figure>
          </div>
        </div>
      </section>

      {/* ── the thing itself ── */}
      <section className="sk-dark" style={{ paddingTop: 20 }}>
        <div className="sk-frame sk-specs">
          <img className="sk-live rv" src="/staky/app/live.webp" alt="Staky with its face on" />
          <div>
            <h2 className="sk-h2 rv" style={{ textAlign: 'left' }}><Tex text="SMALL. ROUND." seed={8} /><br /><Tex text="ALWAYS LOOKING." seed={9} /></h2>
            <div className="sk-pills rv">
              {['1.75″ round AMOLED', 'Feels motion', 'Two mics', 'A speaker', 'USB-C', 'iPhone app', 'Faces you can swap'].map(s => <span key={s}>{s}</span>)}
            </div>
            <p className="sk-sub" style={{ textAlign: 'left', margin: 0 }}>Your iPhone holds the wardrobe: change its face whenever you want, and unlock the secret ones.</p>
          </div>
        </div>
      </section>

      {/* ── join ── */}
      <section className="sk-yellow" id="join">
        <div className="sk-frame" style={{ textAlign: 'center' }}>
          <div className="sk-blob rv" style={{ display: 'inline-block', transform: 'rotate(-2deg)' }}><span className="sk-pk">drop 01 · 2027</span><h2><Tex text="GET IN LINE" seed={10} /></h2></div>
          <p className="sk-sub" style={{ color: '#0b0b0b', margin: '18px auto 22px' }}>Join the waitlist. One email when it’s ready. No spam.</p>
          <div style={{ maxWidth: 460, margin: '0 auto' }}><Join source="footer" light /></div>
        </div>
      </section>
      <footer className="sk-foot"><span>Staky is made by <a href="/">StackD</a>.</span><span>© 2026</span></footer>
    </main>
  )
}

const CSS = `
.sk { background: #0b0b0b; color: #fff; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.45; overflow: hidden; }
.sk-frame { max-width: 1120px; margin: 0 auto; padding: 0 20px; }
.sk-nav { position: absolute; top: 0; left: 0; right: 0; z-index: 5; display: flex; justify-content: space-between; align-items: center; padding: 18px 22px; }
.sk-back { color: #fff; font-weight: 700; font-size: 14px; opacity: .8; text-decoration: none; } .sk-back:hover { opacity: 1; }
.sk-sticker { display: inline-block; padding: 8px 14px 9px; border-radius: 99px; font: 900 14px/1 'Helvetica Neue', Arial; text-transform: uppercase; letter-spacing: -.01em; box-shadow: 0 0 0 3px #fff, 0 10px 24px rgba(0,0,0,.4); text-decoration: none; }
.sk-face { position: relative; border-radius: 50%; background-size: 142%; background-position: center; box-shadow: 0 0 0 5px #fff, 0 18px 40px rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none; }
.sk-ring { box-shadow: 0 0 0 6px #b9bcc4, 0 0 0 8px #6d7078, 0 14px 30px rgba(0,0,0,.3); }
.sk-eyes { display: flex; transform: translate3d(calc(var(--lx, 0) * var(--m)), calc(var(--ly, 0) * var(--m)), 0); animation: sk-bl 5.2s infinite; z-index: 1; }
.sk-eyes i { display: block; border-radius: 99px; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
@keyframes sk-bl { 0%, 94%, 100% { scale: 1 1; } 96% { scale: 1 .08; } }
.sk-hero { position: relative; min-height: 100svh; display: flex; align-items: center; justify-content: center; padding: 90px 20px 70px; }
.sk-wall { position: absolute; inset: 0; pointer-events: none; }
.sk-float { position: absolute; animation: sk-fl 7s ease-in-out infinite; transform: translate3d(0, calc(var(--sy, 0) * var(--k, .2) * -1px), 0) rotate(var(--r, 0deg)); will-change: transform; }
@keyframes sk-fl { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }
.sk-hero-c { position: relative; z-index: 2; text-align: center; max-width: 560px; }
.sk-big { font: 900 clamp(88px, 17vw, 210px)/.9 'Helvetica Neue', Arial; letter-spacing: -.05em; margin: 0 0 14px; }
.sk-lead { font: 900 clamp(26px, 4vw, 38px)/1 'Helvetica Neue', Arial; text-transform: uppercase; letter-spacing: -.035em; margin: 0 0 12px; }
.sk-sub { color: #bbb; font-size: 17px; max-width: 460px; margin: 0 auto 26px; }
.sk-form { display: flex; flex-direction: column; gap: 10px; position: relative; }
.sk-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.sk-in { height: 58px; border-radius: 29px; border: 2px solid rgba(255,255,255,.25); background: rgba(255,255,255,.06); color: #fff; padding: 0 24px; font: 600 17px 'Helvetica Neue', Arial; outline: none; text-align: center; }
.sk-in:focus { border-color: #fff; } .sk-in-l { background: #fff; color: #0b0b0b; border-color: #0b0b0b; }
.sk-cta { display: flex; gap: 10px; }
.sk-pill { flex: 1; height: 62px; border: 0; border-radius: 31px; background: #fff; color: #0b0b0b; font: 900 21px/1 'Helvetica Neue', Arial; letter-spacing: -.02em; cursor: pointer; box-shadow: 0 0 0 3px #0b0b0b inset; transition: transform .15s; }
 .sk-pill:disabled { opacity: .6; }
.sk-dot { width: 62px; height: 62px; flex: none; border-radius: 50%; background: #ffe94d; color: #0b0b0b; display: flex; align-items: center; justify-content: center; font: 900 24px 'Helvetica Neue', Arial; }
.sk-light .sk-dot { background: #0b0b0b; color: #ffe94d; }
.sk-err { color: #ff7ab6; font-size: 14px; margin: 2px 0 0; }
.sk-done { display: flex; flex-direction: column; align-items: center; gap: 14px; } .sk-done p { margin: 0; font-size: 15px; max-width: 360px; }
.sk-blue { background: radial-gradient(120% 70% at 50% 40%, #2a35ff, #1520e8 70%, #0d16c4); padding: 90px 0; }
.sk-dark { padding: 90px 0; }
.sk-yellow { background: #ffe94d; padding: 90px 0; color: #0b0b0b; }
.sk-blob { position: relative; background: #0d0d0d; color: #fff; border-radius: 46px 74px 52px 84px / 62px 46px 74px 54px; box-shadow: 0 0 0 6px #fff, 0 20px 40px rgba(0,0,0,.35); padding: 22px 30px 28px; transform: rotate(-2deg); max-width: 640px; margin: 0 auto 50px; }
.sk-blob h2 { font: 900 clamp(34px, 5.6vw, 60px)/1 'Helvetica Neue', Arial; letter-spacing: -.045em; margin: 0; }
.sk-pk { display: inline-block; border: 2px solid #fff; border-radius: 99px; padding: 5px 12px 6px; font: 600 13px/1 'Helvetica Neue', Arial; margin-bottom: 12px; transform: rotate(-5deg); }
.sk-acts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.sk-card { background: #ececec; color: #111; border-radius: 30px; padding: 26px 20px 24px; display: flex; flex-direction: column; align-items: center; text-align: center; box-shadow: 0 14px 30px rgba(0,30,120,.3); }
.sk-card:nth-child(odd) { transform: rotate(-1.5deg); } .sk-card:nth-child(2) { --d: .08s; } .sk-card:nth-child(3) { --d: .16s; } .sk-card:nth-child(4) { --d: .24s; } .sk-card:nth-child(even) { transform: rotate(1.5deg) translateY(14px); }
.sk-card h3 { font: 900 18px/1.05 'Helvetica Neue', Arial; text-transform: uppercase; letter-spacing: -.02em; margin: 26px 0 6px; } .sk-card p { margin: 0; color: #555; font-size: 15px; }
.sk-time { position: absolute; bottom: 14%; left: 50%; translate: -50% 0; z-index: 2; background: rgba(0,0,0,.72); color: #fff; border-radius: 99px; padding: 4px 10px; font: 800 17px/1 'Helvetica Neue', Arial; font-variant-numeric: tabular-nums; }
.sk-sun { position: absolute; top: 9%; right: 13%; width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff1b8, #f0a83a); box-shadow: 0 0 0 5px rgba(255,197,107,.35), 0 0 22px #ffc56b; z-index: 2; animation: sk-spin 12s linear infinite; }
@property --sk-p { syntax: '<percentage>'; inherits: false; initial-value: 0%; }
.sk-drain { position: absolute; inset: 0; background: conic-gradient(rgba(8,8,10,.82) var(--sk-p), transparent 0); animation: sk-dr 8s linear infinite; }
@keyframes sk-dr { from { --sk-p: 0%; } to { --sk-p: 100%; } }
.sk-rainbow { position: absolute; inset: 6px; border-radius: 50%; background: conic-gradient(${RB.join(',')}); -webkit-mask: radial-gradient(closest-side, transparent 86%, #000 88%); mask: radial-gradient(closest-side, transparent 86%, #000 88%); animation: sk-spin 2.4s linear infinite; will-change: rotate; }
.sk-card .sk-face:has(.sk-rainbow) { box-shadow: 0 0 0 6px #b9bcc4, 0 0 0 8px #6d7078, 0 0 26px 6px rgba(167,139,250,.55), 0 14px 30px rgba(0,0,0,.3); }
@keyframes sk-spin { to { rotate: 360deg; } }
.sk-brew { display: grid; grid-template-columns: 1fr 1.1fr; gap: 40px; align-items: center; } .sk-brew .sk-blob { margin: 0 0 40px; }
.sk-steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 18px; }
.sk-steps li { display: flex; gap: 16px; align-items: flex-start; color: #bbb; font-size: 17px; } .sk-steps strong { color: #fff; }
.sk-steps b { flex: none; width: 40px; height: 40px; border-radius: 50%; background: #fff; color: #0b0b0b; display: flex; align-items: center; justify-content: center; font: 900 18px 'Helvetica Neue', Arial; transform: rotate(-8deg); }
.sk-phones { position: relative; display: flex; justify-content: center; align-items: flex-start; height: 560px; }
.sk-phone { width: 210px; flex: none; border-radius: 34px; border: 7px solid #1d1d1f; background: #000; overflow: hidden; box-shadow: 0 0 0 1.5px #444, 0 30px 60px rgba(0,0,0,.6); margin: 0 -24px; }
.sk-phone img { display: block; width: 100%; } .sk-mid { z-index: 2; width: 232px; }
.sk-pot { position: absolute; z-index: 3; width: 170px; height: 170px; border-radius: 50%; object-fit: cover; right: 2%; bottom: 0; box-shadow: 0 20px 50px rgba(167,139,250,.5); }
.sk-h2 { font: 900 clamp(38px, 6vw, 72px)/1 'Helvetica Neue', Arial; letter-spacing: -.045em; text-align: center; margin: 0 0 50px; }
.sk-grid { display: grid; grid-template-columns: repeat(5, 1fr); max-width: 900px; margin: 0 auto; gap: 30px 14px; }
.sk-fc { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.sk-fc:nth-child(3n) { transform: rotate(4deg); } .sk-fc:nth-child(3n+1) { transform: rotate(-3deg); }
.sk-fc figcaption { display: flex; flex-direction: column; align-items: center; gap: 6px; font: 800 13px/1 'Helvetica Neue', Arial; text-transform: uppercase; }
.sk-secret { border-radius: 50%; background: #161616; box-shadow: 0 0 0 5px #fff; display: flex; align-items: center; justify-content: center; font: 900 46px 'Helvetica Neue', Arial; color: #ffe94d; }
.sk-r { font-style: normal; font-size: 10px; letter-spacing: .08em; padding: 3px 8px; border-radius: 99px; border: 1.5px solid rgba(255,255,255,.35); color: #aaa; }
.sk-rare { border-color: #a78bfa; color: #c9b8ff; } .sk-secret-t, .sk-r.sk-secret { border-color: #ffe94d; color: #ffe94d; }
.sk-specs { display: grid; grid-template-columns: 1fr 1.2fr; gap: 50px; align-items: center; }
.sk-live { width: 100%; max-width: 420px; aspect-ratio: 1; object-fit: cover; border-radius: 50%; justify-self: center; }
.sk-pills { display: flex; flex-wrap: wrap; gap: 10px; margin: -20px 0 24px; }
.sk-pills span { border: 2px solid #fff; border-radius: 99px; padding: 8px 14px; font: 700 14px/1 'Helvetica Neue', Arial; }
.sk-pills span:nth-child(3n) { background: #fff; color: #0b0b0b; } .sk-pills span:nth-child(4n+1) { transform: rotate(-3deg); }
.sk-foot { display: flex; justify-content: space-between; padding: 26px 22px; color: #777; font-size: 14px; } .sk-foot a { color: #fff; }
.sk-tw { display: inline; } .sk-w { display: inline-block; white-space: nowrap; } .sk-w > span { display: inline-block; }
.L-fab { color: transparent; background-size: cover; background-position: center; background-repeat: no-repeat; font-weight: 900; -webkit-text-stroke: 1.5px #fff; -webkit-background-clip: text; background-clip: text; }
.L-chk { color: transparent; background: conic-gradient(#fff 25%, #8fe3a8 0 50%, #fff 0 75%, #8fe3a8 0) 0 0/9px 9px; -webkit-text-stroke: 1px #fff; -webkit-background-clip: text; background-clip: text; }
.L-chr { color: transparent; background: linear-gradient(#ffffff, #b8c2d6 45%, #6f7a92 50%, #e9eef8 56%, #ffffff); -webkit-text-stroke: 1px rgba(255,255,255,.8); -webkit-background-clip: text; background-clip: text; }
.L-out { color: transparent; -webkit-text-stroke: 2px #fff; }
.L-ser { color: #fff; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 700; }
.L-blb { color: #a9b8ff; font-family: 'Arial Rounded MT Bold', 'Helvetica Neue', Arial; text-shadow: 0 3px 0 #5b6cff, 0 0 10px rgba(160,180,255,.6); }
.L-pnk { color: #ff7ab6; }
/* smooth: rise in once, letters pop one after another, springs on hover, nothing animates off screen */
.rv { opacity: 0; translate: 0 46px; transition: opacity .8s cubic-bezier(.2,.7,.2,1) var(--d, 0s), translate 1s cubic-bezier(.16,1,.3,1) var(--d, 0s); }
.rv.in { opacity: 1; translate: 0 0; }
.rv .L-fab, .rv .L-chk, .rv .L-chr, .rv .L-out, .rv .L-ser, .rv .L-blb, .rv .L-pnk { opacity: 0; scale: .4; translate: 0 .35em; transition: opacity .35s ease calc(var(--i) * 45ms + var(--d, 0s) + .1s), scale .7s cubic-bezier(.34,1.7,.5,1) calc(var(--i) * 45ms + var(--d, 0s) + .1s), translate .7s cubic-bezier(.34,1.6,.5,1) calc(var(--i) * 45ms + var(--d, 0s) + .1s); }
.rv.in .L-fab, .rv.in .L-chk, .rv.in .L-chr, .rv.in .L-out, .rv.in .L-ser, .rv.in .L-blb, .rv.in .L-pnk { opacity: 1; scale: 1; translate: 0 0; }
.sk-fc .sk-face, .sk-fc .sk-secret, .sk-card { transition: scale .5s cubic-bezier(.34,1.56,.64,1), opacity .8s cubic-bezier(.2,.7,.2,1) var(--d, 0s), translate 1s cubic-bezier(.16,1,.3,1) var(--d, 0s); }
.sk-fc:hover .sk-face, .sk-fc:hover .sk-secret { scale: 1.1; } .sk-card:hover { scale: 1.03; }
.sk-pill, .sk-sticker { transition: scale .4s cubic-bezier(.34,1.56,.64,1); } .sk-pill:hover, a.sk-sticker:hover { scale: 1.04; } .sk-pill:active { scale: .97; }
.sk-off *, .sk-off { animation-play-state: paused !important; }
@media (max-width: 900px) {
  .sk-brew > *, .sk-specs > * { min-width: 0; } .sk-blob { max-width: 100%; }
  .sk-grid .sk-face, .sk-grid .sk-secret { zoom: .85; }
  .sk-wall .m-no:nth-child(2), .sk-wall .m-no:nth-child(3), .sk-wall .m-no:nth-child(4), .sk-wall .m-no:nth-child(7) { display: none; }
  .sk-acts { grid-template-columns: 1fr 1fr; } .sk-brew, .sk-specs { grid-template-columns: 1fr; }
  .sk-phones { height: 440px; } .sk-phone { width: 160px; margin: 0 -30px; } .sk-mid { width: 176px; } .sk-pot { width: 120px; height: 120px; }
}
@media (max-width: 640px) {
  .sk-hero { padding: 150px 20px 160px; } .sk-wall .m-no, .sk-wall > span { display: none; }
  .sk-wall .sk-face { zoom: .62; } .sk-wall .m-top { top: 78px !important; }
  .sk-grid > :last-child { grid-column: 1 / -1; } .sk-grid .sk-face, .sk-grid .sk-secret { zoom: 1; }
  .sk-phones { height: 360px; } .sk-phone { width: 128px; border-width: 5px; border-radius: 24px; margin: 0 -26px; } .sk-mid { width: 146px; } .sk-pot { width: 96px; height: 96px; right: 0; }
  .sk-blob { padding: 18px 20px 22px; margin-bottom: 36px; } .sk-h2 { margin-bottom: 36px; } .sk-specs { gap: 30px; } .sk-live { max-width: 300px; }
  .sk-nav { padding: 14px 16px; } .sk-sub { font-size: 16px; } .sk-wall .m-bot { top: auto !important; bottom: 24px; }
  .sk-acts { grid-template-columns: 1fr; } .sk-card:nth-child(even) { transform: rotate(1.5deg); }
  .sk-grid { grid-template-columns: repeat(2, 1fr); } .sk-blue, .sk-dark, .sk-yellow { padding: 64px 0; }
}
@media (prefers-reduced-motion: reduce) { .sk-float, .sk-eyes, .sk-sun, .sk-drain, .sk-rainbow { animation: none; } .rv, .rv * { opacity: 1 !important; translate: none !important; scale: none !important; transition: none !important; } }
`
