import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BlogShell } from '@/components/post'
import { CopyCommand } from '@/components/copy-command'
import { LiveTile } from '@/components/live-tile'
import { BackButton } from '@/components/back-button'
import { EmailGate, GetFiles } from '@/components/get-files'
import { PRO_URL } from '@/lib/pro'
import { REGISTRY } from '@/registry'
import { CATALOG, CAT_LABEL } from '@/lib/catalog'
import { markdown, readmeParts } from '@/lib/markdown'
import { POSTS } from '@/lib/posts'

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

const PROSE =
  'text-[15px] leading-[1.65] text-fg-muted [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_code]:mono [&_code]:text-[13px] [&_code]:text-ink [&_h3]:mt-6 [&_h3]:text-[11px] [&_h3]:uppercase [&_h3]:tracking-[0.08em] [&_h3]:text-ink [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-line [&_pre]:p-4 [&_pre]:text-[12.5px] [&_strong]:font-medium [&_strong]:text-ink [&_table]:mt-3 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:text-[13.5px] [&_td]:border-t [&_td]:border-line [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_th]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5'

// A section: its name in small capitals over a hairline, on the left on wide screens, the text beside it
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14 grid gap-x-10 gap-y-3 border-t border-ink pt-2 grid-cols-[minmax(0,1fr)] md:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 className="text-[11px] font-normal uppercase tracking-[0.08em]">{title}</h2>
      <div className="min-w-0 max-w-[72ch]">{children}</div>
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
  const related = Object.entries(CATALOG).filter(([n, c]) => c.cat === place.cat && n !== e.name && REGISTRY[n]).slice(0, 6)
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

  return (
    <BlogShell tight here="components">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mx-auto max-w-[1240px]">
        <div className="flex items-baseline justify-between gap-4">
          <BackButton />
          <nav aria-label="Breadcrumb" className="hidden font-mono text-[10px] uppercase tracking-[0.02em] text-fg-dim sm:block">
            <Link href="/" className="hover:text-ink">Components</Link> / {CAT_LABEL[place.cat]} / <span className="text-ink">{e.title}</span>
          </nav>
        </div>

        {/* the component, live (the store's own tile; Open shows every option), and what it is beside it */}
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="w-full">
            <LiveTile id={place.id}>
              <Image src={`/components/${e.name}.webp`} alt={`${e.title}, the StackD component`} width={720} height={720} priority className={`h-auto w-full ${place.wide ? 'max-h-[520px] object-cover' : ''}`} />
            </LiveTile>
          </div>

          <div className="lg:sticky lg:top-16">
            <p className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
              <span>{CAT_LABEL[place.cat]}</span>
              <span className="font-mono text-[10px] tracking-[0.02em] text-fg-dim">{e.free ? 'Free' : 'StackD Pro'}</span>
            </p>
            <h1 className="mt-5 text-[40px] font-light leading-[0.98] tracking-[-0.03em] sm:text-[60px]">{e.title}</h1>
            <p className="mt-5 max-w-[48ch] text-[15px] leading-[1.55] text-fg-muted">{e.description}</p>
            <div className="mt-7 max-w-[360px]">
              <GetFiles name={e.name} free={e.free} />
            </div>
            <Link href={`/#${place.id}`} className="mt-5 inline-block text-[11px] uppercase tracking-[0.08em] underline underline-offset-4 hover:opacity-60">See it in the store</Link>

            {/* the facts, one per ruled line */}
            <dl className="mt-10 border-b border-line text-[13px]">
              {([
                ['Code', `${sound ? 'TypeScript, Web Audio' : 'React + Tailwind, TypeScript'} · ${lines.toLocaleString('en')} lines`],
                ['Files', files.join(', ')],
                ['Needs', [needsBot ? 'The Bot (installed with it)' : '', ...deps].filter(Boolean).join(', ') || (sound ? 'Nothing: any web app' : 'React and Tailwind only')],
                ['Agents', 'MCP server and shadcn registry'],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-4 border-t border-line py-2.5">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-fg-dim">{k}</dt>
                  <dd className={k === 'Files' ? 'break-words font-mono text-[11px] leading-[1.8]' : ''}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* the details, as sections with their names on the left */}
        <div className="mt-6">
          {intro ? <Section title="About"><div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(intro) }} /></Section> : null}

          <Section title="Install">
            {e.free ? null : (
              <>
                <p className="mb-3 mt-2 text-[14px] text-fg-muted">Once: add the StackD registry to <code className="mono text-[13px]">components.json</code>, with the licence key from your receipt in <code className="mono text-[13px]">STACKD_LICENSE_KEY</code> (in <code className="mono text-[13px]">.env.local</code>):</p>
                <CopyCommand text={'"registries": {\n  "@stackd": {\n    "url": "https://www.stackd.codes/r/{name}.json",\n    "headers": { "X-License-Key": "${STACKD_LICENSE_KEY}" }\n  }\n}'} />
              </>
            )}
            <p className="mb-3 mt-5 text-[14px] text-fg-muted first:mt-2">With the shadcn CLI:</p>
            {e.free ? <EmailGate><CopyCommand text={install} /></EmailGate> : <CopyCommand text={install} />}
            <p className="mb-3 mt-5 text-[14px] text-fg-muted">Or let your agent add it through the StackD MCP server (StackD Pro), with your licence key:</p>
            <CopyCommand text={'claude mcp add --transport http stackd https://www.stackd.codes/mcp --header "Authorization: Bearer YOUR_STACKD_PRO_KEY"'} />
          </Section>

          <Section title="Prompt for your agent">
            <p className="mb-3 mt-2 text-[14px] text-fg-muted">Paste it into Claude Code, Cursor, Codex or VS Code once the MCP server is connected with your StackD Pro key.</p>
            <CopyCommand text={prompt} wrap />
          </Section>

          {sections.map((s) => (
            <Section key={s.title} title={s.title}>
              <div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(s.body) }} />
            </Section>
          ))}
        </div>

        {related.length ? (
          <div><Section title={`More in ${CAT_LABEL[place.cat]}`}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {related.map(([n]) => (
                <li key={n}>
                  <Link href={`/components/${n}`} className="group block">
                    <Image src={`/components/${n}.webp`} alt="" width={360} height={360} className="h-auto w-full bg-card transition-opacity group-hover:opacity-85" />
                    <p className="mt-2 flex items-baseline justify-between gap-3 text-[11px] uppercase tracking-[0.08em]">
                      <span className="truncate underline-offset-4 group-hover:underline">{REGISTRY[n].title}</span>
                      <span className="shrink-0 font-mono text-[10px] tracking-[0.02em] text-fg-dim">{REGISTRY[n].free ? 'Free' : 'Pro'}</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section></div>
        ) : null}

        {POSTS.length ? (
          <div><Section title="From the blog">
            <ul className="mt-3 flex flex-col gap-2">
              {POSTS.map((p) => (
                <li key={p.slug}><Link href={`/blog/${p.slug}`} className="text-[17px] font-light underline-offset-4 hover:underline">{p.title} →</Link></li>
              ))}
            </ul>
          </Section></div>
        ) : null}
      </div>
    </BlogShell>
  )
}
