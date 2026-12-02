import Image from 'next/image'
import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { LiveTile } from '@/components/live-tile'

const post = POSTS.find((p) => p.slug === 'motion-design-ui-components')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        Most interfaces either don&apos;t move at all, or move everything: cards that float, buttons that glow, numbers
        that count up every time you scroll past them. Both feel off. One feels dead, the other feels like a demo.
      </p>
      <p>
        Every component in StackD moves, so I had to decide how. These are the rules I ended up with. None of them are
        new. They come from animation and from apps that feel good to use. But writing them down is what keeps the
        components feeling like one set.
      </p>

      <h2>1. Move when something happens</h2>
      <p>
        Motion should answer something: you pointed, you pressed, you dragged, new data arrived. If nothing happened,
        nothing should move. A card that bobs up and down forever is asking for attention it didn&apos;t earn.
      </p>
      <p>
        The one exception is when the motion <em>is</em> the information. A live dashboard can move on its own,
        because the movement means &ldquo;this is happening right now&rdquo;.
      </p>

      <h2>2. Use springs, not ease-in-out</h2>
      <p>
        Real things don&apos;t stop dead. They go a little past where they&apos;re going and settle back. You can get that
        with a cubic-bezier whose second value is above 1:
      </p>
      <pre><code>{`.press {
  transition: transform 420ms cubic-bezier(.34, 1.8, .5, 1);
}
.press:active {
  transform: scale(.92, .88);
  transition-duration: 90ms; /* going in is fast, coming back is springy */
}`}</code></pre>
      <p>
        The 1.8 is the overshoot. Higher feels like jelly, closer to 1 feels calmer. Pick one or two curves and use them
        everywhere, like you would with colours.
      </p>

      <h2>3. Squash and stretch, a little</h2>
      <p>
        This one is from cartoons. When something lands or gets pressed, it squashes wide and short, then stretches back
        before it settles. It makes things feel soft instead of rigid. The trick is to keep it small: a few percent, not
        a rubber ball.
      </p>
      <pre><code>{`@keyframes squish {
  0%   { transform: scale(1) }
  30%  { transform: scale(1.18, .78) }
  60%  { transform: scale(.92, 1.1) }
  100% { transform: scale(1) }
}`}</code></pre>

      <h2>4. Start where the user is</h2>
      <p>
        When you point at something, it should react first and the things around it a little after. In the Hex
        performance card, the hexagon you point at lifts and its neighbours shrink to make room. When the range
        changes, the colours change in a wave from the middle, not all at once.
      </p>
      <p>The wave is just a delay that grows with the distance from the centre, the furthest one waiting 460 ms:</p>
      <pre><code>{`style={{ transitionDelay: \`\${(distance / maxDistance) * 460}ms\` }}`}</code></pre>

      <h2>5. Let motion explain the data</h2>
      <p>
        This is the rule I like most. In the Hex dashboard, the funnel isn&apos;t only a shape. Shoppers flow through it
        as small dots, and at each step some of them fall away. You don&apos;t need to read &ldquo;53%&rdquo; to feel
        that half of them left: you see it.
      </p>
      <div className="mt-6 rounded-[22px] bg-card p-3">
        <LiveTile id="hexdash">
          <Image src="/components/hex-dashboard.webp" alt="Hex dashboard, a StackD template with a live funnel and a hexagon radar" width={720} height={720} className="h-auto w-full rounded-[18px]" />
        </LiveTile>
      </div>
      <p>
        The same goes for the radar next to it. Drag a metric onto a corner and the shape springs into its new form, so
        you see what changed instead of just reading a new number.
      </p>

      <h2>6. Keep it cheap</h2>
      <p>
        Motion that makes the laptop fan spin is worse than no motion. A few rules that keep it light:
      </p>
      <ul>
        <li>Animate <code>transform</code> and <code>opacity</code>. Avoid animating width, height or top.</li>
        <li>Lots of small moving things (like the funnel&apos;s dots) go in one canvas, not hundreds of elements.</li>
        <li>Stop what&apos;s off screen. An IntersectionObserver is enough.</li>
        <li>Watch out for 3D CSS. It can create GPU layers even when you don&apos;t see any 3D.</li>
      </ul>
      <p>
        I learned that last one the hard way: <Link href="/blog/3d-css-made-my-store-slow">How 3D CSS made my component store slow</Link>.
      </p>

      <h2>7. Respect &ldquo;reduce motion&rdquo;</h2>
      <p>
        Some people get dizzy from motion, and they tell their system so. Listen to it. The components should still work,
        just without the springs:
      </p>
      <pre><code>{`@media (prefers-reduced-motion: reduce) {
  .squish, .lift, .ripple { animation: none !important; }
}`}</code></pre>

      <h2>A quick check before you ship</h2>
      <ul>
        <li>Is anything moving while nobody is doing anything? Does it need to?</li>
        <li>Do your springs all use the same one or two curves?</li>
        <li>Does the thing you touched react first, and the rest after?</li>
        <li>Does any motion tell you something about the data, or is it only decoration?</li>
        <li>Turn on reduce motion and use the page once.</li>
      </ul>
      <p>
        If you want to see these rules in real components, everything in the <Link href="/">StackD store</Link> is live:
        point, press and drag.
      </p>
    </PostPage>
  )
}
