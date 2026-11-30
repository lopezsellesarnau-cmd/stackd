import Image from 'next/image'
import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { LiveTile } from '@/components/live-tile'

const post = POSTS.find((p) => p.slug === 'stop-ai-slop-design')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        Ask an AI agent to build a dashboard, and you can almost guess what you&apos;ll get. A purple to blue gradient
        behind the hero. Cards with big shadows and glass blur. Inter in every size. An emoji next to every title. Four
        stat cards in a row that all say &ldquo;+12%&rdquo;. A &ldquo;Get started&rdquo; button that glows.
      </p>
      <p>
        None of it is wrong on its own. The problem is that every app made this way looks like every other one. People
        have started calling it <strong>AI slop</strong>, and users notice it fast.
      </p>

      <h2>Why it happens</h2>
      <p>
        An agent with no direction picks the most common answer. For interfaces, that means the defaults it has seen the
        most: the same gradients, the same card styles, the same layouts. You get the average of the internet, and the
        average has no character.
      </p>
      <p>
        So the fix is not a better prompt like &ldquo;make it look nice&rdquo;. The fix is to give the agent what a
        designer would give a developer: a style written down, and real pieces to build with.
      </p>

      <h2>1. Write your style down, with reasons</h2>
      <p>
        Not &ldquo;minimal and modern&rdquo;. Real values, and what each one is for. When a colour has a meaning, the agent
        stops sprinkling it everywhere.
      </p>
      <pre><code>{`--ink: #141310;    /* text, icons, the main button */
--paper: #FFFFFF;  /* the page */
--olive: #6C8544;  /* saved, up, live: nothing else */
--wine: #901919;   /* failed, down: nothing else */
greys = the ink at 72%, 55%, 42%, 28%. Never a new grey.`}</code></pre>
      <p>
        Do the same for type (a few sizes, not ten), corners (one radius for cards, one for inputs) and spacing.
      </p>

      <h2>2. Give it rules for what not to do</h2>
      <p>Agents follow &ldquo;don&apos;t&rdquo; rules well. A few that remove most of the slop:</p>
      <ul>
        <li>One accent colour per screen, at most.</li>
        <li>No gradients as decoration. No emoji as icons.</li>
        <li>Separate things with space, not with borders and shadows.</li>
        <li>If a screen looks full, remove something before adding anything.</li>
        <li>Every screen needs its empty, loading and error states, in the same style.</li>
      </ul>

      <h2>3. Let it use real components instead of inventing them</h2>
      <p>
        This is the biggest one. When the agent writes a sign-in form from scratch, it writes the average sign-in form.
        When it installs one that someone designed with care, the screen gets that care for free.
      </p>
      <p>
        That&apos;s why I built StackD as components your agent can install itself: through an MCP server or the shadcn
        CLI, the agent gets the real files instead of guessing. This is the sign-in from StackD. The Bot reads your email
        and looks away while you type your password:
      </p>
      <div className="mt-6 rounded-[22px] bg-card p-3">
        <LiveTile id="login">
          <Image src="/components/bot-login.webp" alt="Bot login, a StackD sign-in form" width={720} height={720} className="h-auto w-full rounded-[18px]" />
        </LiveTile>
      </div>

      <h2>4. Make motion part of the style</h2>
      <p>
        Slop either doesn&apos;t move or moves everything. Decide how things move: short, springy, only when the user does
        something, and nothing looping while idle. Write the curves down like the colours, and always respect
        &ldquo;reduce motion&rdquo;.
      </p>

      <h2>5. Put it all in a skill</h2>
      <p>
        Claude Code and other agents can load a <strong>skill</strong>: a folder with instructions they read before they
        work. Put your style, your rules and your component list in one, and every screen starts from your taste instead
        of the average.
      </p>
      <p>
        I made one for StackD and it&apos;s free. It teaches the agent the StackD style, maps each part of a screen to a
        component (sign-in, stats, uploads, chat, a whole dashboard) and installs them. You can use it as it is, or as a
        template for your own.
      </p>
      <p>
        <Link href="/skill">Get the StackD skill ›</Link>
      </p>

      <h2>A quick check before you ship</h2>
      <ul>
        <li>Could this screen belong to any other app? Then it needs more of your style.</li>
        <li>Count the colours. More than ink, paper and one accent is usually too many.</li>
        <li>Look for the gradient, the glow and the emoji. Remove them.</li>
        <li>Check it on a phone, and with reduced motion on.</li>
      </ul>
    </PostPage>
  )
}
