import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CopyCommand } from '@/components/copy-command'
import { LiveTile } from '@/components/live-tile'
import { EmailGate, GetFiles } from '@/components/get-files'
import { PRO_URL } from '@/lib/pro'
import { REGISTRY } from '@/registry'
import { CATALOG, CAT_LABEL } from '@/lib/catalog'
import { markdown, readmeParts } from '@/lib/markdown'
import { POSTS } from '@/lib/posts'
import { APP_OF } from '@/lib/mac-apps'

// /components/<name>: one page per component, built at build time from the registry (README, files, price) and
// the catalog (category, picture). Readable by search engines and AI agents without JavaScript.
type Item = { dependencies?: string[]; registryDependencies?: string[]; files: { path: string; content: string }[] }

export const dynamicParams = false
export function generateStaticParams() {
  return Object.keys(REGISTRY).map((name) => ({ name }))
}

const SITE = 'https://www.stackd.codes'

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const e = REGISTRY[params.name]
  if (!e) return {}
  const title = `${e.title}: ${CATALOG[params.name]?.cat === 'sounds' ? 'UI sound for the web, Web Audio + WAV' : 'React + Tailwind component'}${e.free ? ', free' : ''} | StackD`
  return {
    title,
    description: e.description,
    alternates: { canonical: `/components/${e.name}` },
    openGraph: { type: 'website', url: `${SITE}/components/${e.name}`, siteName: 'StackD', title, description: e.description, images: [`/components/${e.name}.webp`] },
    twitter: { card: 'summary_large_image', title, description: e.description, images: [`/components/${e.name}.webp`] },
  }
}

// Since 12 dec 2026 in the home's black, 6TM-like style: the live tile on the left, a big title, the price and the
// downloads on the right, a ticker, then the details as ruled sections and four related cards.
const GROTESK = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF = '"Iowan Old Style", "Times New Roman", Georgia, serif'
const MINI = new Set(['bot', 'bot-fury', 'radial-menu', 'focus-timer', 'rolling-status', 'sale-card', 'pulse-pill', 'notch-pocket', 'contrail', 'snow-layer'])

const PROSE =
  'text-[14px] leading-[1.6] text-white/70 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_code]:font-mono [&_code]:text-[12.5px] [&_code]:text-white [&_h3]:mt-6 [&_h3]:text-[12px] [&_h3]:font-medium [&_h3]:text-white [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-white/20 [&_pre]:p-4 [&_pre]:text-[12px] [&_strong]:font-medium [&_strong]:text-white [&_table]:mt-3 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:text-[13px] [&_td]:border-t [&_td]:border-white/15 [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_th]:text-white [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5'

// A section: its name on the left over a hairline, the text beside it
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-3 border-b border-white/15 px-3.5 pb-10 pt-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <h2 className="text-[12px] font-medium">{title}</h2>
      <div className="min-w-0 max-w-[76ch]">{children}</div>
    </section>
  )
}

export default function ComponentPage({ params }: { params: { name: string } }) {
  const e = REGISTRY[params.name]
  const place = CATALOG[params.name]
  if (!e || !place) notFound()
  const item = e.item as Item
  const sound = place.cat === 'sounds' ? params.name.replace(/^sound-/, '') : ''
  const files = [...item.files.map((f) => f.path.split('/').pop()!), ...(sound ? [`stackd-${sound}.wav`] : [])]
  const lines = item.files.reduce((n, f) => n + f.content.split('\n').length, 0)
  const needsBot = item.registryDependencies?.some((d) => d.endsWith('/bot.json'))
  const deps = item.dependencies ?? []
  const { intro, sections } = readmeParts(e.readme)
  const others = Object.entries(CATALOG).filter(([n]) => n !== e.name && REGISTRY[n])
  const related = [...others.filter(([, c]) => c.cat === place.cat), ...others.filter(([, c]) => c.cat !== place.cat && c.cat !== 'sounds')].slice(0, 4)
  const install = e.free ? `npx shadcn@latest add ${SITE}/r/${e.name}.json` : `npx shadcn@latest add @stackd/${e.name}`
  const prompt = `Add the StackD ${e.title} component to this project. Use the StackD MCP server: call get_component with { "name": "${e.name}" }, write the files at the paths it gives and install any npm packages it lists. Then use it where it fits, following its README for the props, and keep its own styles.${e.free ? '' : ' It is a paid component: if the server says it needs a licence, tell me where to buy it.'}`
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${e.title} (StackD)`,
    description: e.description,
    image: `${SITE}/components/${e.name}.webp`,
    url: `${SITE}/components/${e.name}`,
    category: `${CAT_LABEL[place.cat]} · ${sound ? 'UI sound' : 'React component'}`,
    brand: { '@type': 'Brand', name: 'StackD' },
    offers: { '@type': 'Offer', price: e.free ? '0' : '59', priceCurrency: 'EUR', url: e.free ? `${SITE}/components/${e.name}` : PRO_URL, availability: 'https://schema.org/InStock' },
  }
  const facts: [string, string[]][] = [
    ['What you get', [sound ? 'TypeScript, Web Audio, and the WAV' : deps.includes('three') ? 'React + three.js, TypeScript' : 'React + Tailwind, TypeScript', `${lines.toLocaleString('en')} lines in ${files.length} file${files.length > 1 ? 's' : ''}`, ...(MINI.has(e.name) ? ['An app for your Mac (StackD Pro)'] : [])]],
    ['Needs', [needsBot ? 'The Bot (installed with it)' : '', ...deps].filter(Boolean).length ? [needsBot ? 'The Bot (installed with it)' : '', ...deps].filter(Boolean) : [sound ? 'Nothing: any web app' : 'React and Tailwind only']],
    ['For your AI', ['StackD MCP server', 'shadcn registry']],
  ]
  const tick = `${e.title} - ${CAT_LABEL[place.cat]} by StackD`

  return (
    <div className="min-h-screen bg-[#0B0B0A] text-[12px] leading-[1.4] text-white" style={{ fontFamily: GROTESK }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <style>{'@keyframes cp-tick { to { transform: translateX(-50%) } }'}</style>

      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-10 border-b border-white/15 px-3.5 py-2.5">
        <Link href="/" className="text-[22px] leading-none" style={{ fontFamily: SERIF }}>StackD<sup className="text-[.45em]">®</sup></Link>
        <nav aria-label="Breadcrumb" className="hidden justify-center gap-2 text-white/60 sm:flex">
          <Link href="/#components" className="hover:text-white">Components</Link><span>/</span><span>{CAT_LABEL[place.cat]}</span><span>/</span><span className="text-white">{e.title}</span>
        </nav>
        <nav className="flex gap-5"><Link href="/skill" className="hover:opacity-60">Agent skill</Link><Link href="/blog" className="hover:opacity-60">Blog</Link></nav>
      </header>

      <main id="contenido">
        {/* the component, live, on the left; what it is and how to get it on the right */}
        <div className="grid grid-cols-[minmax(0,1fr)] border-b border-white/15 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="border-white/15 p-3.5 lg:border-r">
            {/* the tiles draw their own controls in ink, so they sit on the store's light grey */}
            <div className="overflow-hidden bg-card text-ink">
              <LiveTile id={place.id}>
                <Image src={`/components/${e.name}.webp`} alt={`${e.title}, the StackD component`} width={720} height={720} priority className={`h-auto w-full ${place.wide ? 'max-h-[520px] object-cover' : ''}`} />
              </LiveTile>
            </div>
            <p className="pb-3 pt-8 text-center text-[11px] font-medium uppercase tracking-[0.04em]">Files</p>
            <ul className="border border-white/15 p-4 font-mono text-[11px] leading-[1.9] text-white/70">
              {files.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>

          <div className="self-start px-3.5 pb-14 pt-3.5 lg:sticky lg:top-0">
            <h1 className="text-[clamp(40px,4.9vw,74px)] font-normal leading-[1.02] tracking-[-0.03em]">{e.title}{sound ? '' : MINI.has(e.name) ? ' - React + Mac App' : ' - React Component'}</h1>
            <p className="mt-1.5">{CAT_LABEL[place.cat]} · StackD</p>
            <p className="mb-6 mt-6 text-[26px] tracking-[-0.02em]">{e.free ? 'Free' : '€59 / year'}{e.free ? null : <span className="ml-2 text-[12px] tracking-normal text-white/60">with StackD Pro, every component</span>}</p>
            <div className="max-w-[520px]"><GetFiles name={e.name} free={e.free} dark /></div>
            {APP_OF[e.name] ? (
              <Link href={`/mac/${APP_OF[e.name].slug}`} className="group mt-6 flex max-w-[520px] items-center justify-between gap-4 border border-white/20 px-4 py-3 hover:bg-white hover:text-[#0B0B0A]">
                <span><span className="block text-[15px]">{APP_OF[e.name].name} for Mac</span><span className="text-white/60 group-hover:text-[#0B0B0A]/60">{APP_OF[e.name].line}</span></span>
                <span className="shrink-0">See the app →</span>
              </Link>
            ) : null}
            <p className="mt-6 max-w-[76ch] text-[13px] leading-[1.55] text-white/80">{e.description}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <h3 className="font-medium text-white/80">{k}</h3>
                  <ul className="text-white/55">{v.map((x) => <li key={x}>• {x}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* the ticker */}
        <div className="overflow-hidden whitespace-nowrap border-b border-white/15 py-2" aria-hidden>
          <div className="inline-flex items-center gap-8 text-[34px] tracking-[-0.02em]" style={{ animation: 'cp-tick 40s linear infinite' }}>
            {Array.from({ length: 8 }, (_, i) => <span key={i} className="inline-flex items-center gap-8">{tick}<i className="inline-block h-0.5 w-36 bg-white" /></span>)}
          </div>
        </div>

        {/* the details */}
        <h2 className="border-b border-white/15 px-3.5 pb-7 pt-24 text-[clamp(36px,4.6vw,68px)] font-normal leading-none tracking-[-0.025em]">Details</h2>
        {intro ? <Section title="About"><div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(intro) }} /></Section> : null}

        <Section title="Install">
          {e.free ? null : (
            <>
              <p className="mb-3 text-[14px] text-white/70">Once: add the StackD registry to <code className="font-mono text-[12.5px] text-white">components.json</code>, with the licence key from your receipt in <code className="font-mono text-[12.5px] text-white">STACKD_LICENSE_KEY</code> (in <code className="font-mono text-[12.5px] text-white">.env.local</code>):</p>
              <CopyCommand dark text={'"registries": {\n  "@stackd": {\n    "url": "https://www.stackd.codes/r/{name}.json",\n    "headers": { "X-License-Key": "${STACKD_LICENSE_KEY}" }\n  }\n}'} />
            </>
          )}
          <p className="mb-3 mt-5 text-[14px] text-white/70 first:mt-0">With the shadcn CLI:</p>
          {e.free ? <EmailGate dark><CopyCommand dark text={install} /></EmailGate> : <CopyCommand dark text={install} />}
          <p className="mb-3 mt-5 text-[14px] text-white/70">Or let your agent add it through the StackD MCP server (StackD Pro), with your licence key:</p>
          <CopyCommand dark text={'claude mcp add --transport http stackd https://www.stackd.codes/mcp --header "Authorization: Bearer YOUR_STACKD_PRO_KEY"'} />
        </Section>

        <Section title="Prompt for your agent">
          <p className="mb-3 text-[14px] text-white/70">Paste it into Claude Code, Cursor, Codex or VS Code once the MCP server is connected with your StackD Pro key.</p>
          <CopyCommand dark text={prompt} wrap />
        </Section>

        {sections.map((s) => (
          <Section key={s.title} title={s.title}>
            <div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(s.body) }} />
          </Section>
        ))}

        {/* related, as the home's cards */}
        {related.length ? (
          <>
            <h2 className="border-b border-white/15 px-3.5 pb-7 pt-28 text-[clamp(36px,4.6vw,68px)] font-normal leading-none tracking-[-0.025em]">More like this</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-4">
              {related.map(([n]) => (
                <li key={n} className="border-b border-r border-white/15 p-3.5 pb-5 sm:[&:nth-child(4n)]:border-r-0">
                  <Link href={`/components/${n}`} className="group block">
                    <div className="aspect-square overflow-hidden bg-[#161615]">
                      <Image src={`/components/${n}.webp`} alt="" width={360} height={360} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    </div>
                    <span className="mt-3 block">{REGISTRY[n].title}</span>
                    <span className={REGISTRY[n].free ? 'text-[#C6F432]' : 'text-white/60'}>{REGISTRY[n].free ? 'Free' : 'StackD Pro'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {POSTS.length ? (
          <Section title="From the blog">
            <ul className="flex flex-col gap-2">
              {POSTS.map((p) => (
                <li key={p.slug}><Link href={`/blog/${p.slug}`} className="text-[17px] underline-offset-4 hover:underline">{p.title} →</Link></li>
              ))}
            </ul>
          </Section>
        ) : null}
      </main>
    </div>
  )
}
