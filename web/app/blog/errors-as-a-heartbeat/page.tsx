import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { ErrorsDemo } from '@/components/mac-errors-desktop'

const post = POSTS.find((p) => p.slug === 'errors-as-a-heartbeat')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        Error trackers show you numbers: issues, events, users. They are good when you sit down to fix something. They are bad at the
        one thing I want during the day: to feel, without opening a tab, whether my apps are fine. So I built{' '}
        <Link href="/mac/errors">StackD Errors</Link>, a small heart monitor in the Mac menu bar that beats with your Sentry errors.
      </p>

      <h2>Three sketches</h2>
      <p>
        Before writing any Swift I drew three versions in one HTML file, all playing the same 18 seconds: a new TypeError, then a
        spike of 48 errors a minute.
      </p>
      <ul>
        <li><strong>Drop:</strong> a card falls from the menu bar on a hinge and types out the stack trace.</li>
        <li><strong>Pulse:</strong> the menu bar item is a tiny line of events per minute that jumps and grows into a pill.</li>
        <li><strong>Deck:</strong> the stack frames peel out under the card as sheets in 3D.</li>
      </ul>
      <p>
        Pulse won. The card versions tell you what broke. The pulse tells you how things are going, all the time, and only gets loud
        when it has a reason to.
      </p>

      <h2>A wave is not a pulse</h2>
      <p>
        My first pulse was a smooth line made of sine waves. It looked like a wave, not a heartbeat. A heart monitor is mostly flat,
        with short, sharp beats. So I stopped drawing curves and drew one beat as a few key points, joined by straight lines: a small
        bump, a dip, the tall spike, a deeper dip, and a soft hump after it.
      </p>
      <pre><code>{`// one beat: [seconds after it starts, height]
const SHAPE = [[0, 0], [0.03, 0], [0.06, 0.12], [0.09, 0], [0.12, 0],
  [0.135, -0.16], [0.15, 1], [0.17, -0.32], [0.19, 0],
  [0.26, 0], [0.32, 0.24], [0.38, 0]]`}</code></pre>
      <p>
        Each beat is that shape, moved to its time and scaled by its height. Between beats the line is flat. A dot at the tip draws
        it, and the old part fades out on the left. That was all it took to read as a heartbeat.
      </p>

      <h2>The heart follows your errors</h2>
      <p>
        The pace comes from how many error events Sentry counted in the last minute. Calm is a beat every 1.2 seconds, and more
        errors make it quicker and a little taller, on a log scale so a busy app doesn&apos;t look like an emergency all day:
      </p>
      <pre><code>{`interval = 1.2 / (1 + 0.35 * log2(1 + errorsPerMinute))`}</code></pre>
      <p>Then three moments break the rhythm:</p>
      <ul>
        <li>
          <strong>A new issue</strong> lands as one big beat right away, with a heartbeat sound. The pill opens with a spring and a
          red light on its edge, and shows how many issues are new today, the error and the file it came from.
        </li>
        <li>
          <strong>A spike</strong> makes the heart race. A minute counts as a spike when it has at least 10 errors and at least 4
          times the usual for the hour. Then the beats come every third of a second and slow back down over a few seconds. It alerts
          at most once every 10 minutes.
        </li>
        <li>
          <strong>All clear:</strong> after an hour with no errors at all, the beats space out, flatten into a line and turn from red
          to green, with a soft chime. It stays a steady green line until the next error.
        </li>
      </ul>

      <h2>Try it</h2>
      <p>This is the same pill, on the web: a new issue, a spike, then all clear.</p>
      <div className="mt-6 flex justify-center rounded-[22px] bg-[#2a2a28] px-4 pb-2 pt-6">
        <ErrorsDemo />
      </div>

      <h2>Nothing moves when nothing happens</h2>
      <p>
        A heart monitor that scrolls forever in your menu bar would cost CPU all day, for nothing. So while things are calm the
        menu bar shows a still picture of the beats at the current pace, redrawn only when the app checks Sentry, every 30 seconds.
        The 60 frames a second only run while the pill is open. At rest the app uses 0.0 % CPU.
      </p>

      <h2>The notch</h2>
      <p>
        On my MacBook the pill opened to the left, right under the notch, and half of it disappeared. Now, on a screen with a notch,
        the pill slides to the top right corner as it grows, then slides back into its place in the menu bar when it closes.
      </p>

      <h2>Get it</h2>
      <p>
        StackD Errors connects with a read-only Sentry personal token, which stays in your Keychain. It comes with{' '}
        <Link href="/mac/errors">StackD Pro</Link>, with the other Mac apps and every component.
      </p>
    </PostPage>
  )
}
