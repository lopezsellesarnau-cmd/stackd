import type { Metadata } from 'next'
import Link from 'next/link'
import { CopyCommand } from '@/components/copy-command'
import { SiteHeader } from '@/components/site-header'

// /skill: the StackD skill for AI agents, free. Server-rendered so search engines and AI crawlers read all of it.
const TITLE = 'StackD skill: teach your AI agent to design apps and SaaS screens'
const DESCRIPTION = 'A free skill for Claude Code and other AI agents: it builds app and SaaS screens in the StackD style (minimal, ink on paper, soft motion) and installs the real StackD React components instead of rewriting them.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/skill' },
  openGraph: { type: 'website', url: 'https://www.stackd.codes/skill', siteName: 'StackD', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const INSTALL = 'curl -sL https://www.stackd.codes/skill/stackd-skill.zip -o /tmp/stackd-skill.zip && mkdir -p ~/.claude/skills && unzip -oq /tmp/stackd-skill.zip -d ~/.claude/skills'
const MCP = 'claude mcp add --transport http stackd https://www.stackd.codes/mcp --header "Authorization: Bearer YOUR_STACKD_PRO_KEY"'

const STEPS = [
  ['Plans the screen in parts', 'Navigation, the main task, secondary info, actions, and the empty, loading, error and success states.'],
  ['Picks a StackD component for each part', 'Sign-in gets Bot login, KPIs get Live stat cards, an admin gets the Live dashboard. 47 components, mapped by need.'],
  ['Installs them', 'Through the StackD MCP server (StackD Pro) or the shadcn CLI. Without Pro it tells you where to get each one and leaves a placeholder.'],
  ['Builds the rest in the StackD style', 'Ink on paper, small calm type, soft corners, space instead of lines, springy motion that stops when nothing happens.'],
]
const FILES = [
  ['SKILL.md', 'How the agent works, the look in short, and a checklist before it finishes.'],
  ['references/style.md', 'Colours and what each one means, type, radii, spacing, layout, motion curves and voice.'],
  ['references/components.md', 'Every StackD component by need: navigation, forms, data, AI, feedback, media, hero visuals.'],
  ['references/install.md', 'The MCP server, the shadcn CLI and the registry for paid components.'],
]
// What the agent builds with: whole pictures of components on their own colour, as on the home page
const PICS: [string, string, string][] = [
  ['hexdash', 'Hex dashboard', '#E9E8E5'], ['lava', 'Lava lines', '#141310'], ['paywall', 'Bot paywall', '#E9E8E5'],
  ['bot', 'Bot', '#141310'], ['flow', 'Workflow canvas', '#FFFFFF'], ['order', 'Order tracker', '#FFFFFF'],
]

const cap = 'text-[11px] uppercase tracking-[0.08em]'
const mono = 'font-mono text-[11px] font-semibold uppercase leading-[1.25] tracking-[0.02em]'

/** A section: its name in small capitals over a hairline on the left, the content beside it */
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid max-w-[1080px] gap-x-10 gap-y-4 border-t border-ink pt-3 grid-cols-[minmax(0,1fr)] md:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 id={id} className={`${cap} font-normal`}>{title}</h2>
      <div className="min-w-0 max-w-[72ch]">{children}</div>
    </section>
  )
}

export default function SkillPage() {
  return (
    <div className="min-h-screen bg-card text-[13px] leading-[1.45] tracking-[-0.005em] text-ink">
      <SiteHeader here="skill" />
      <main id="contenido">
        {/* the top, like the home page: a giant pale word, mono labels on three columns, then whole pictures */}
        <section className="relative overflow-hidden bg-[#EFEFEE] px-3 pb-3 sm:px-4">
          {/* the word drawn to exactly the page's width, whatever the screen; the labels sit on its lower part */}
          <div className="relative pt-3">
            <svg aria-hidden viewBox="0 0 1000 300" className="pointer-events-none block w-full select-none">
              <text x="0" y="290" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="390" fontWeight="300" letterSpacing="-12" fill="#E2E2E1" style={{ fontFamily: 'inherit' }}>SKILL</text>
            </svg>
            <div className={`absolute inset-x-0 bottom-0 grid grid-cols-2 items-end gap-x-6 gap-y-3 sm:grid-cols-3 ${mono}`}>
              <span>For AI agents · Free</span>
              <span className="text-right sm:order-last">{FILES.length} files · 1 line</span>
              <span className="col-span-2 sm:col-span-1">Teach your agent<br />the StackD style</span>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {PICS.map(([id, name, tint]) => (
              <figure key={id} className="relative aspect-[4/5] grayscale transition-[filter] duration-500 hover:grayscale-0" style={{ background: tint }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/hero/live/${id}.webp`} alt={name} loading="lazy" className="absolute inset-[7%] h-[86%] w-[86%] object-contain" />
              </figure>
            ))}
          </div>
        </section>

        <div className="bg-paper px-3 pb-24 pt-16 sm:px-4">
          <div className="max-w-[1080px]">
            <h1 className="text-[34px] font-light leading-[1.02] tracking-[-0.03em] sm:text-[56px]">Teach your agent the StackD style.</h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-[1.55] text-fg-muted">
              Ask your agent for a settings page, a sign-in or a whole dashboard, and it builds it the StackD way: minimal, ink on
              paper, soft motion, using the real StackD components instead of writing new ones.
            </p>
          </div>

          <div className="mt-20 flex flex-col gap-20 sm:mt-24 sm:gap-24">
            <Section id="install" title="Install it in Claude Code">
              <p className="mb-3 text-fg-dim">One line in your terminal. It goes to <code className="mono text-[12px] text-ink">~/.claude/skills/stackd</code>.</p>
              <CopyCommand text={INSTALL} />
              <p className="mt-3 text-fg-dim">
                Or <a href="/skill/stackd-skill.zip" download className="text-ink underline underline-offset-4">download the zip</a> and
                put the <code className="mono text-[12px] text-ink">stackd</code> folder in your agent&apos;s skills folder.
              </p>
              <p className="mb-3 mt-6 text-fg-dim">With StackD Pro, connect the StackD MCP server with your licence key, so the agent can install the components:</p>
              <CopyCommand text={MCP} />
              <p className="mt-3 text-fg-dim">Already connected? Just ask your agent to <span className="text-ink">&ldquo;install the StackD skill&rdquo;</span>: the server hands it the files.</p>
            </Section>

            <Section id="what" title="What your agent does">
              <ol>
                {STEPS.map(([title, text], i) => (
                  <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-4 first:border-t-0 first:pt-0">
                    <span className="font-mono text-[10px] text-fg-dim">({String(i + 1).padStart(2, '0')})</span>
                    <span>
                      <span className="block text-[20px] font-light leading-[1.15] tracking-[-0.01em]">{title}</span>
                      <span className="mt-1 block text-[13.5px] text-fg-dim">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="inside" title="What's inside">
              <dl>
                {FILES.map(([file, text]) => (
                  <div key={file} className="grid gap-1 border-t border-line py-3 first:border-t-0 first:pt-0 sm:grid-cols-[13rem_1fr] sm:gap-4">
                    <dt className="font-mono text-[11px]">{file}</dt>
                    <dd className="text-fg-muted">{text}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section id="try" title="Try it">
              <p className="text-[17px] font-light leading-[1.45]">
                Open a React + Tailwind project and ask: <span className="text-ink">&ldquo;Build a settings page for my SaaS&rdquo;</span> or{' '}
                <span className="text-ink">&ldquo;Add a sign-in screen&rdquo;</span>.
              </p>
              <Link href="/" className={`mt-5 inline-block underline underline-offset-4 hover:opacity-60 ${cap}`}>See every component live</Link>
            </Section>
          </div>
        </div>
      </main>
    </div>
  )
}
