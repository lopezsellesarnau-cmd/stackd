import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LiveTile } from '@/components/live-tile'
import { MacBotDesktop } from '@/components/mac-bot-desktop'
import { MacRadialDesktop } from '@/components/mac-radial-desktop'
import { MacFinishDesktop } from '@/components/mac-finish-desktop'
import { MacShipDesktop } from '@/components/mac-ship-desktop'
import { MacSaleDesktop } from '@/components/mac-sale-desktop'
import { MacErrorsDesktop } from '@/components/mac-errors-desktop'
import { MacZipDesktop } from '@/components/mac-zip-desktop'
import { MacDarkroomDesktop } from '@/components/mac-darkroom-desktop'
import { MacBunnyDesktop } from '@/components/mac-bunny-desktop'
import { MacGardenDesktop } from '@/components/mac-garden-desktop'
import { MacTokensDesktop } from '@/components/mac-tokens-desktop'
import { MacDockDesktop } from '@/components/mac-dock-desktop'
import { MacCastDesktop } from '@/components/mac-cast-desktop'
import { MacPlatesDesktop } from '@/components/mac-plates-desktop'
import { GetFiles } from '@/components/get-files'
import { Wallpaper } from '@/components/mac-wallpaper'
import { PRO_URL } from '@/lib/pro'
import { MAC_APP, MAC_APPS, PRO_APPS } from '@/lib/mac-apps'

// /mac/<app>: one page per StackD app for the Mac, in the home's black, 6TM-like style
const SITE = 'https://www.stackd.codes'
const GROTESK = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF = '"Iowan Old Style", "Times New Roman", Georgia, serif'

export const dynamicParams = false
export function generateStaticParams() {
  return MAC_APPS.map((a) => ({ app: a.slug }))
}

export function generateMetadata({ params }: { params: { app: string } }): Metadata {
  const a = MAC_APP[params.app as keyof typeof MAC_APP]
  if (!a) return {}
  const title = `${a.name} for Mac: ${a.line.replace(/\.$/, '')} | StackD`
  return {
    title,
    description: a.about,
    alternates: { canonical: `/mac/${a.slug}` },
    openGraph: { type: 'website', url: `${SITE}/mac/${a.slug}`, siteName: 'StackD', title, description: a.about, images: [a.slug === 'plates' ? '/components/plates-mac.jpg' : a.slug === 'cast' ? '/components/cast-mac.jpg' : a.slug === 'dock' ? '/components/dock-mac.jpg' : a.slug === 'tokens' ? '/components/tokens-mac.jpg' : a.slug === 'garden' ? '/components/garden-mac.jpg' : a.slug === 'bunny' ? '/components/bunny-mac.jpg' : a.code === false ? '/components/radial-menu.webp' : `/components/${a.component}.webp`] },
  }
}

export default function MacAppPage({ params }: { params: { app: string } }) {
  const a = MAC_APP[params.app as keyof typeof MAC_APP]
  if (!a) notFound()
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${a.name} for Mac`,
    operatingSystem: 'macOS 14 or later',
    applicationCategory: 'UtilitiesApplication',
    description: a.about,
    url: `${SITE}/mac/${a.slug}`,
    offers: a.free ? { '@type': 'Offer', price: '0', priceCurrency: 'EUR', url: `${SITE}/mac/${a.slug}` } : { '@type': 'Offer', price: '59', priceCurrency: 'EUR', url: PRO_URL },
  }
  const specs: [string, string][] = [
    ['Needs', 'macOS 14 Sonoma or later'],
    ['Runs on', 'Apple silicon and Intel'],
    ['Safe', 'Signed and notarized by Apple'],
    a.windowed ? ['Opens in', 'Its own window, like any app'] : ['Lives in', `The menu bar (${a.icon}), no Dock icon`],
    ['Size', a.size],
  ]
  const tick = `${a.name} for Mac`
  const others = MAC_APPS.filter((o) => o.slug !== a.slug)

  return (
    <div className="min-h-screen bg-[#0B0B0A] text-[12px] leading-[1.4] text-white" style={{ fontFamily: GROTESK }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <style>{'@keyframes mac-tick { to { transform: translateX(-50%) } }'}</style>

      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-6 border-b border-white/15 px-3.5 py-2.5">
        <Link href="/" className="text-[22px] leading-none" style={{ fontFamily: SERIF }}>StackD<sup className="text-[.45em]">®</sup></Link>
        <nav className="hidden min-w-0 flex-wrap justify-center gap-x-5 gap-y-0.5 sm:flex">
          {MAC_APPS.map((o) => <Link key={o.slug} href={`/mac/${o.slug}`} className={o.slug === a.slug ? 'underline underline-offset-4' : 'text-white/60 hover:text-white'}>{o.name.replace('StackD ', '')}</Link>)}
        </nav>
        <nav className="flex gap-5"><Link href="/#components" className="hover:opacity-60">Components</Link><Link href="/blog" className="hover:opacity-60">Blog</Link></nav>
      </header>

      <main id="contenido">
        <div className={`grid grid-cols-[minmax(0,1fr)] border-b border-white/15 ${a.slug === 'bot' || a.slug === 'radial' || a.slug === 'finish' || a.slug === 'ship' || a.slug === 'sale' || a.slug === 'errors' || a.slug === 'zip' || a.slug === 'darkroom' || a.slug === 'bunny' || a.slug === 'garden' || a.slug === 'tokens' || a.slug === 'dock' || a.slug === 'cast' || a.slug === 'plates' ? 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'}`}>
          {/* a Mac screen with the same motion, live (the web component; the app does it over every app) */}
          <div className="border-white/15 p-3.5 lg:border-r">
            {a.slug === 'bot' ? <MacBotDesktop controls /> : a.slug === 'radial' ? <MacRadialDesktop /> : a.slug === 'finish' ? <MacFinishDesktop /> : a.slug === 'ship' ? <MacShipDesktop /> : a.slug === 'sale' ? <MacSaleDesktop /> : a.slug === 'errors' ? <MacErrorsDesktop /> : a.slug === 'zip' ? <MacZipDesktop /> : a.slug === 'darkroom' ? <MacDarkroomDesktop /> : a.slug === 'bunny' ? <MacBunnyDesktop /> : a.slug === 'garden' ? <MacGardenDesktop /> : a.slug === 'tokens' ? <MacTokensDesktop /> : a.slug === 'dock' ? <MacDockDesktop /> : a.slug === 'cast' ? <MacCastDesktop /> : a.slug === 'plates' ? <MacPlatesDesktop /> : (
            <div className="relative overflow-hidden rounded-[10px] border border-white/15">
              <Wallpaper app="other" />
              <div className="relative flex h-6 items-center justify-between bg-black/25 px-3 text-[11px] text-white/90 backdrop-blur">
                <span className="font-semibold">{a.name}</span>
                <span className="flex items-center gap-3"><span className="rounded bg-white/25 px-1.5">{a.icon.replace(/^an? /, '')}</span><span>Fri 9:41</span></span>
              </div>
              <div className="relative p-5 sm:p-8">
                <div className="overflow-hidden rounded-[8px] bg-card text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,.5)]">
                  <LiveTile id={a.tile}><div className="aspect-square" /></LiveTile>
                </div>
              </div>
            </div>
            )}
            <p className="pt-3 text-center text-white/50">{a.slug === 'plates' ? 'Live: click a word in the sentence, drag the number sideways, turn the page, point at a part. In the app you paste your own link and save it.' : a.slug === 'cast' ? 'Live: click a word in the sentence, drag a number sideways, turn the shape. In the app you add your own and save it.' : a.slug === 'dock' ? 'How it looks on your Mac: the player sits in its gap in the Dock, next to the Bin. Play brings the cover back to colour and the ring starts to fill; next slides the new cover in.' : a.slug === 'tokens' ? 'How it looks on your Mac: Claude Code works in the terminal, a tap on a ring pops out what that model spent and what is left, and the gear opens the table.' : a.slug === 'garden' ? 'How it looks on your Mac: you commit in the terminal, the planet turns, the bot rolls over and the next lavender grows in the row, with your message on top.' : a.slug === 'bunny' ? 'How it looks on your Mac: it hops after your cursor, holds the file you drag into a folder, jumps onto the folder you open, digs when you scroll, then rests as a loaf.' : a.slug === 'darkroom' ? 'How it looks on your Mac: a photo dragged out of Finder onto the glass circle opens the ring; point to preview, click to save a copy.' : a.slug === 'bot' ? 'How it looks on your Mac, in 3D or 2D: in the corner under the menu bar, with its chat open. Move your cursor: it watches. Pick a style, shape and colour below.' : a.slug === 'radial' ? 'How it looks on your Mac: ⌃⌥Space opens it at your cursor, over whatever you are working on.' : a.slug === 'finish' ? 'How it looks on your Mac: a build runs and ends in the notch, then Claude Code asks to run a command and you allow it from there.' : a.slug === 'sale' ? 'How it looks on your Mac: a €59 sale drops in as a card under today\'s total, then a €7 one. The total in the menu bar moves on when the card folds up.' : a.slug === 'errors' ? 'How it looks on your Mac: a new TypeError is one big beat, then a spike makes the heart race, then an hour with no errors turns it into a steady green line.' : a.slug === 'zip' ? 'How it looks on your Mac: a folder dragged up to the notch opens the pocket; it finds a live Stripe key, leaves that file out and zips the rest, 2.7 MB lighter.' : a.slug === 'ship' ? 'How it looks on your Mac: a Vercel deploy rolls through its steps and goes live, then a GitHub Actions run fails at Test.' : 'The web version, live. The app does this over every app on your Mac.'}</p>
          </div>

          <div className="self-start px-3.5 pb-14 pt-3.5 lg:sticky lg:top-0">
            <h1 className="text-[clamp(40px,4.9vw,74px)] font-normal leading-[1.02] tracking-[-0.03em]">{a.name} - Mac App</h1>
            <p className="mt-1.5">Mac apps · StackD</p>
            {a.free ? (
              <p className="mb-6 mt-6 text-[26px] tracking-[-0.02em]">Free<span className="ml-2 text-[12px] tracking-normal text-white/60">no StackD Pro needed, just your email</span></p>
            ) : (
              <p className="mb-6 mt-6 text-[26px] tracking-[-0.02em]">€59 / year<span className="ml-2 text-[12px] tracking-normal text-white/60">{`with StackD Pro: all ${PRO_APPS.length} Mac apps and every component`}</span></p>
            )}
            <div className="max-w-[520px]"><GetFiles name={a.component} free={!!a.free} dark macOnly /></div>
            <p className="mt-6 max-w-[76ch] text-[13px] leading-[1.55] text-white/80">{a.about}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="font-medium text-white/80">Install</h3>
                <ol className="list-decimal pl-4 text-white/55">
                  <li>{a.free ? 'Download the zip with your email' : 'Download the zip with your StackD Pro key'}</li>
                  <li>Unzip it and drag the app to Applications</li>
                  <li>{a.slug === 'plates' ? 'Open it and paste a link' : a.windowed ? 'Open it and add your shape' : 'Open it: it appears in the menu bar'}</li>
                </ol>
              </div>
              <dl className="text-white/55">
                <h3 className="font-medium text-white/80">Details</h3>
                {specs.map(([k, v]) => <div key={k}><dt className="inline">{k}: </dt><dd className="inline">{v}</dd></div>)}
              </dl>
            </div>
          </div>
        </div>

        <div className="overflow-hidden whitespace-nowrap border-b border-white/15 py-2" aria-hidden>
          <div className="inline-flex items-center gap-8 text-[34px] tracking-[-0.02em]" style={{ animation: 'mac-tick 40s linear infinite' }}>
            {Array.from({ length: 8 }, (_, i) => <span key={i} className="inline-flex items-center gap-8">{tick}<i className="inline-block h-0.5 w-36 bg-white" /></span>)}
          </div>
        </div>

        {/* what it does */}
        <h2 className="border-b border-white/15 px-3.5 pb-7 pt-24 text-[clamp(36px,4.6vw,68px)] font-normal leading-none tracking-[-0.025em]">{a.line}</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {a.features.map(([k, v], i) => (
            <li key={k} className="border-b border-white/15 p-3.5 pb-10 sm:border-r lg:[&:nth-child(4n)]:border-r-0">
              <span className="text-white/40">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-10 text-[22px] tracking-[-0.02em]">{k}</h3>
              <p className="mt-2 max-w-[42ch] text-[13px] leading-[1.5] text-white/65">{v}</p>
            </li>
          ))}
        </ul>

        {a.code === false ? null : <section className="grid gap-3 border-b border-white/15 px-3.5 pb-10 pt-3 md:grid-cols-[1fr_2fr]">
          <h2 className="text-[12px] font-medium">Also as code</h2>
          <p className="text-[14px] text-white/70">The same motion as a React component for your own site: <Link href={`/components/${a.component}`} className="text-white underline underline-offset-4">{a.name.replace('StackD ', '')} component →</Link></p>
        </section>}

        <h2 className="border-b border-white/15 px-3.5 pb-7 pt-28 text-[clamp(36px,4.6vw,68px)] font-normal leading-none tracking-[-0.025em]">The other Mac apps</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug} className="border-b border-white/15 p-3.5 pb-6 sm:border-r sm:[&:nth-child(2n)]:border-r-0">
              <Link href={`/mac/${o.slug}`} className="group block">
                <span className="block text-[clamp(28px,3vw,44px)] tracking-[-0.02em] underline-offset-[6px] group-hover:underline">{o.name}</span>
                <span className="mt-1 block text-white/60">{o.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
