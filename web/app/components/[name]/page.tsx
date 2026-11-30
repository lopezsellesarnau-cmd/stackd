import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BlogShell } from '@/components/post'
import { CopyCommand } from '@/components/copy-command'
import { LiveTile } from '@/components/live-tile'
import { BackButton } from '@/components/back-button'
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
const buy = (permalink: string) => `https://arnolop.gumroad.com/l/${permalink}?wanted=true`

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const e = REGISTRY[params.name]
  if (!e) return {}
  const title = `${e.title}: React + Tailwind component${e.free ? ', free' : ''} | StackD`
  return {
    title,
    description: e.description,
    alternates: { canonical: `/components/${e.name}` },
    openGraph: { type: 'website', url: `${SITE}/components/${e.name}`, siteName: 'StackD', title, description: e.description, images: [`/components/${e.name}.webp`] },
    twitter: { card: 'summary_large_image', title, description: e.description, images: [`/components/${e.name}.webp`] },
  }
}

const PROSE =
  'text-[15px] leading-[1.65] text-fg-muted [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_code]:mono [&_code]:text-[13px] [&_code]:text-ink [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-[12px] [&_pre]:bg-card [&_pre]:p-4 [&_strong]:font-medium [&_strong]:text-ink [&_table]:mt-3 [&_table]:w-full [&_table]:text-[13.5px] [&_td]:border-t [&_td]:border-line [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_th]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function ComponentPage({ params }: { params: { name: string } }) {
  const e = REGISTRY[params.name]
  const place = CATALOG[params.name]
  if (!e || !place) notFound()
  const item = e.item as Item
  const files = item.files.map((f) => f.path.split('/').pop()!)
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
    category: `${CAT_LABEL[place.cat]} · React component`,
    brand: { '@type': 'Brand', name: 'StackD' },
    offers: { '@type': 'Offer', price: e.free ? '0' : '7', priceCurrency: 'EUR', url: buy(e.permalink), availability: 'https://schema.org/InStock' },
  }

  return (
    <BlogShell tight>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mx-auto max-w-[1040px]">
        <div className="flex items-center justify-between gap-4">
          <BackButton />
          <nav aria-label="Breadcrumb" className="hidden text-[12px] text-fg-dim sm:block">
            <Link href="/" className="hover:text-ink">Components</Link> <span className="text-fg-ghost">/</span> {CAT_LABEL[place.cat]} <span className="text-fg-ghost">/</span> <span className="text-ink">{e.title}</span>
          </nav>
        </div>

        {/* the component first, live and centred (the store's own tile; Open shows every option) */}
        <div className={`mx-auto mt-5 w-full rounded-[26px] bg-card p-2 sm:p-3 ${place.wide ? '' : 'max-w-[600px]'}`}>
          <LiveTile id={place.id}>
            <div className="overflow-hidden rounded-[18px] bg-card">
              <Image src={`/components/${e.name}.webp`} alt={`${e.title}, the StackD component`} width={720} height={720} priority className={`h-auto w-full ${place.wide ? 'max-h-[520px] object-cover' : ''}`} />
            </div>
          </LiveTile>
        </div>

        {/* what it is, centred under it */}
        <div className="mx-auto mt-8 max-w-[680px] text-center">
          <p className="text-[12px] text-fg-dim">{CAT_LABEL[place.cat]} · {e.free ? 'Free' : '€7'}</p>
          <h1 className="mt-2 text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[40px]">{e.title}</h1>
          <p className="mx-auto mt-3 max-w-[56ch] text-[15px] leading-[1.55] text-fg-muted">{e.description}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <a href={buy(e.permalink)} className="rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper transition-transform hover:scale-[1.03]">{e.free ? 'Get it free' : 'Buy it · €7'}</a>
            <Link href={`/#${place.id}`} className="rounded-full bg-card px-5 py-2.5 text-[13.5px] font-medium transition-colors hover:bg-ink hover:text-paper">See it in the store ›</Link>
          </div>
          <p className="mt-3 text-[12px] text-fg-faint">{e.free ? 'Free on Gumroad: the download arrives in your inbox.' : 'Pay once on Gumroad: the download, plus a licence key for the registry and the MCP server.'}</p>
        </div>

        {/* the details, in one centred reading column */}
        <div className="mx-auto max-w-[680px]">
          <Section title="Details">
            <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-y-2.5 text-[14px]">
              <dt className="text-fg-dim">Category</dt><dd>{CAT_LABEL[place.cat]}</dd>
              <dt className="text-fg-dim">Plan</dt><dd>{e.free ? 'Free' : 'Paid, €7 once'}</dd>
              <dt className="text-fg-dim">Code</dt><dd>React + Tailwind, TypeScript · {lines.toLocaleString('en')} lines</dd>
              <dt className="text-fg-dim">Files</dt><dd className="mono text-[12.5px] leading-[1.9]">{files.join(', ')}</dd>
              <dt className="text-fg-dim">Needs</dt>
              <dd>{[needsBot ? 'The Bot (installed with it)' : '', ...deps].filter(Boolean).join(', ') || 'React and Tailwind only'}</dd>
              <dt className="text-fg-dim">Agents</dt><dd>MCP server and shadcn registry</dd>
            </dl>
          </Section>
          {intro ? <Section title="About"><div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(intro) }} /></Section> : null}

          <Section title="Install">
            {e.free ? null : (
              <>
                <p className="mb-3 mt-2 text-[14px] text-fg-muted">Once: add the StackD registry to <code className="mono text-[13px]">components.json</code>, with the licence key from your receipt in <code className="mono text-[13px]">STACKD_LICENSE_KEY</code> (in <code className="mono text-[13px]">.env.local</code>):</p>
                <CopyCommand text={'"registries": {\n  "@stackd": {\n    "url": "https://www.stackd.codes/r/{name}.json",\n    "headers": { "X-License-Key": "${STACKD_LICENSE_KEY}" }\n  }\n}'} />
              </>
            )}
            <p className="mb-3 mt-5 text-[14px] text-fg-muted first:mt-2">With the shadcn CLI:</p>
            <CopyCommand text={install} />
            <p className="mb-3 mt-5 text-[14px] text-fg-muted">Or let your agent add it through the StackD MCP server:</p>
            <CopyCommand text="claude mcp add --transport http stackd https://www.stackd.codes/mcp" />
          </Section>

          <Section title="Prompt for your agent">
            <p className="mb-3 mt-2 text-[14px] text-fg-muted">Paste it into Claude Code, Cursor, Codex or VS Code once the MCP server is connected.</p>
            <CopyCommand text={prompt} wrap />
          </Section>

          {sections.map((s) => (
            <Section key={s.title} title={s.title}>
              <div className={PROSE} dangerouslySetInnerHTML={{ __html: markdown(s.body) }} />
            </Section>
          ))}
        </div>

        {related.length ? (
          <div className="mx-auto max-w-[680px]"><Section title={`More in ${CAT_LABEL[place.cat]}`}>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {related.map(([n]) => (
                <li key={n}>
                  <Link href={`/components/${n}`} className="group block">
                    <Image src={`/components/${n}.webp`} alt="" width={360} height={360} className="h-auto w-full rounded-[16px] bg-card transition-transform group-hover:scale-[1.02]" />
                    <p className="mt-2 text-[13.5px] font-medium">{REGISTRY[n].title}</p>
                    <p className="text-[12px] text-fg-dim">{REGISTRY[n].free ? 'Free' : '€7'}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section></div>
        ) : null}

        {POSTS.length ? (
          <div className="mx-auto max-w-[680px]"><Section title="From the blog">
            <ul className="mt-3 flex flex-col gap-2">
              {POSTS.map((p) => (
                <li key={p.slug}><Link href={`/blog/${p.slug}`} className="text-[14px] font-medium underline-offset-4 hover:underline">{p.title} ›</Link></li>
              ))}
            </ul>
          </Section></div>
        ) : null}
      </div>
    </BlogShell>
  )
}
