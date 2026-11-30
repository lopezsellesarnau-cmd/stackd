import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CopyCommand } from '@/components/copy-command'
import { SkillRing } from './ring'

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

const SANS = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif'
const INSTALL = 'curl -sL https://www.stackd.codes/skill/stackd-skill.zip -o /tmp/stackd-skill.zip && mkdir -p ~/.claude/skills && unzip -oq /tmp/stackd-skill.zip -d ~/.claude/skills'
const MCP = 'claude mcp add --transport http stackd https://www.stackd.codes/mcp'

const STEPS = [
  ['Plans the screen in parts', 'Navigation, the main task, secondary info, actions, and the empty, loading, error and success states.'],
  ['Picks a StackD component for each part', 'Sign-in gets Bot login, KPIs get Live stat cards, an admin gets the Live dashboard. 47 components, mapped by need.'],
  ['Installs them', 'Through the StackD MCP server or the shadcn CLI. Free ones straight away; for a paid one it tells you the price and leaves a placeholder.'],
  ['Builds the rest in the StackD style', 'Ink on paper, small calm type, soft corners, space instead of lines, springy motion that stops when nothing happens.'],
]
const FILES = [
  ['SKILL.md', 'How the agent works, the look in short, and a checklist before it finishes.'],
  ['references/style.md', 'Colours and what each one means, type, radii, spacing, layout, motion curves and voice.'],
  ['references/components.md', 'Every StackD component by need: navigation, forms, data, AI, feedback, media, hero visuals.'],
  ['references/install.md', 'The MCP server, the shadcn CLI and the registry for paid components.'],
]

export default function SkillPage() {
  return (
    <div className="min-h-screen bg-card p-3 text-[13px] leading-[1.45] tracking-[-0.005em] text-ink" style={{ fontFamily: SANS }}>
      <header className="flex items-center justify-between gap-4 px-2 pb-3 pt-1">
        <Link href="/" className="flex items-center gap-2 font-medium">
          <Image src="/logo.png" alt="" width={20} height={20} className="h-5 w-5" />
          StackD
        </Link>
        <Link href="/" className="text-fg-dim transition-colors hover:text-ink">Components ›</Link>
      </header>

      <main id="contenido" className="overflow-hidden rounded-[28px] bg-paper">
        {/* the hero: the ring of components turning behind, a soft white glow so the text reads on top */}
        <div className="relative flex items-center overflow-hidden px-5 pb-16 pt-[230px] sm:min-h-[min(100svh,880px)] sm:px-10 sm:py-20">
          {/* the ring fades out at the bottom instead of being cut by a straight line */}
          <div aria-hidden className="pointer-events-none absolute inset-0 [-webkit-mask-image:linear-gradient(to_bottom,black_72%,transparent)] [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
            <SkillRing />
          </div>
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[62%] h-[820px] sm:top-1/2 w-[min(1000px,140vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,#fff_58%,rgba(255,255,255,.88)_74%,rgba(255,255,255,0))]" />
          <div className="relative mx-auto w-full max-w-[640px]">
          <p className="text-[12px] text-fg-dim">Skill for AI agents · Free</p>
          <h1 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[34px]">Teach your agent the StackD style.</h1>
          <p className="mt-4 text-[15px] leading-[1.55] text-fg-muted">
            Ask your agent for a settings page, a sign-in or a whole dashboard, and it builds it the StackD way: minimal, ink on
            paper, soft motion, using the real StackD components instead of writing new ones.
          </p>

          <section className="mt-10" aria-labelledby="install">
            <h2 id="install" className="text-[15px] font-semibold">Install it in Claude Code</h2>
            <p className="mt-1 mb-3 text-fg-dim">One line in your terminal. It goes to <code className="mono text-[12px]">~/.claude/skills/stackd</code>.</p>
            <CopyCommand text={INSTALL} />
            <p className="mt-3 text-fg-dim">
              Or <a href="/skill/stackd-skill.zip" download className="font-medium text-ink underline-offset-4 hover:underline">download the zip</a> and
              put the <code className="mono text-[12px]">stackd</code> folder in your agent&apos;s skills folder.
            </p>
            <p className="mt-6 mb-3 text-fg-dim">Then connect the StackD MCP server, so the agent can install the components:</p>
            <CopyCommand text={MCP} />
            <p className="mt-3 text-fg-dim">Already connected? Just ask your agent to <span className="text-ink">&ldquo;install the StackD skill&rdquo;</span>: the server hands it the files.</p>
          </section>
          </div>
        </div>

        <div className="mx-auto max-w-[640px] px-5 pb-20 pt-6 sm:px-0">

          <section className="mt-12" aria-labelledby="what">
            <h2 id="what" className="text-[15px] font-semibold">What your agent does with it</h2>
            <ol className="mt-4 flex flex-col gap-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="grid grid-cols-[2rem_1fr]">
                  <span className="mono text-[12px] text-fg-faint">{String(i + 1).padStart(2, '0')}</span>
                  <span><span className="font-medium">{title}.</span> <span className="text-fg-muted">{text}</span></span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-12" aria-labelledby="inside">
            <h2 id="inside" className="text-[15px] font-semibold">What&apos;s inside</h2>
            <dl className="mt-4 flex flex-col gap-3">
              {FILES.map(([file, text]) => (
                <div key={file} className="grid gap-1 sm:grid-cols-[13rem_1fr]">
                  <dt className="mono text-[12px]">{file}</dt>
                  <dd className="text-fg-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-12" aria-labelledby="try">
            <h2 id="try" className="text-[15px] font-semibold">Try it</h2>
            <p className="mt-1 text-fg-muted">
              Open a React + Tailwind project and ask: <span className="text-ink">&ldquo;Build a settings page for my SaaS&rdquo;</span> or{' '}
              <span className="text-ink">&ldquo;Add a sign-in screen&rdquo;</span>. See every component live in the{' '}
              <Link href="/" className="font-medium text-ink underline-offset-4 hover:underline">store</Link>.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
