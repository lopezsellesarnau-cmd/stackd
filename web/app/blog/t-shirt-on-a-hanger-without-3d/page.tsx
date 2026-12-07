import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { FitPreview } from '@/components/kit/fit-preview'
import { SizeGuide } from '@/components/kit/size-guide'

const post = POSTS.find((p) => p.slug === 't-shirt-on-a-hanger-without-3d')!
export const metadata = postMeta(post)

const font = { fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        Buying clothes online has one question that a photo doesn&apos;t answer: which size. So this week I made two more
        components for shops: a <a href="/components/size-guide">Size guide</a> that recommends a size, and a{' '}
        <a href="/components/fit-preview">Fit preview</a> that shows what that size measures, as a T-shirt hanging on a hanger.
      </p>

      <h2>The size guide</h2>
      <p>
        You drag your height and weight on two thin tape measures and choose how you like it to fit. The size rolls to the one that
        suits you, and a frame slides along the size chart to that column. It&apos;s an estimate from height and weight, not a
        fitting, and it says so. A shop passes its own chart.
      </p>
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white" style={font}>
        <SizeGuide />
      </div>

      <h2>A T-shirt that turns</h2>
      <p>
        For the Fit preview I wanted something you could pick up and turn, like a shirt in a shop. The shirt is drawn from its
        measurements (chest, length, sleeve), so each size really has a different shape, and thin lines show the numbers in cm.
      </p>
      <p>The turning took four tries:</p>
      <ul>
        <li>
          <strong>Flat.</strong> One drawing that rotates. It looked like a piece of paper.
        </li>
        <li>
          <strong>Layers.</strong> The same outline copied 12 times one behind the other, so it had thickness when it turned. It
          still looked like the same flat shape, just thicker.
        </li>
        <li>
          <strong>Fabric.</strong> One piece of cloth: a grid of points with the shirt painted on it, the shoulders held by the
          hanger. Turning it, the bottom followed later. Much better, but when you dragged fast it shook like jelly.
        </li>
        <li>
          <strong>Fabric without inertia.</strong> The jelly came from each point keeping its speed. I removed that: now every point
          just glides to where it should be, the shoulders straight away and the hem a moment later. It can&apos;t shake anymore,
          and it was less code.
        </li>
      </ul>
      <p>Drag it sideways to see the back, with the size label sewn in:</p>
      <div className="mt-6 flex justify-center overflow-hidden rounded-[22px] bg-white" style={font}>
        <FitPreview />
      </div>

      <h2>The iPhone first</h2>
      <p>
        Most visits to the shop come from an iPhone, and most people shop on their phone too. On the phone, dragging a product to
        the bag in <a href="/components/bag-drop">Bag drop</a> didn&apos;t work. The dragged photo used <code>position: fixed</code>,
        but the component sits inside a parent that is scaled with <code>transform</code>, and there &quot;fixed&quot; doesn&apos;t
        mean the screen anymore. The photo ended up somewhere else. Drawing it straight on the page (a portal) fixed it.
      </p>
      <p>
        The second thing: on a phone the photos fill the screen, so if touching them starts a drag, you can&apos;t scroll the page.
        Now you hold the photo for a moment to pick it up, and a quick swipe still scrolls.
      </p>

      <h2>What I learned</h2>
      <ul>
        <li>Subtle motion reads as real. Every time I made the cloth move more, it looked less like cloth.</li>
        <li>When something shakes, look at what keeps speed. Taking it out was simpler than tuning it.</li>
        <li>Test on the phone first, especially anything you drag.</li>
      </ul>
      <p>The Size guide and the Fit preview are free, with the React code.</p>
    </PostPage>
  )
}
