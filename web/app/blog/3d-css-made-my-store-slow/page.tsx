import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { ActivityGrid } from '@/components/kit/activity-grid'

const post = POSTS.find((p) => p.slug === '3d-css-made-my-store-slow')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        The StackD store shows every component live on one page, 47 of them. After a busy week of adding new ones, the bottom half of
        the page started to feel heavy. Scrolling got slower and my laptop got warm.
      </p>

      <h2>Measuring it</h2>
      <p>
        I opened the store in headless Chrome and measured how busy the page was at different scroll positions. At the top, the
        main thread was busy about <strong>12 %</strong> of the time. From the middle down, <strong>93 to 96 %</strong>.
      </p>
      <p>
        The surprise: JavaScript was only 1 to 2 % of that. The code was fine. The browser was spending its time on painting and
        compositing, so the problem had to be in the CSS.
      </p>

      <h2>Finding the cause</h2>
      <p>
        The next thing to count was compositor layers: the pieces of the page the browser draws separately on the GPU. At the top
        there were about 200. In the middle, about 1,300. When I matched every layer to the component it came from,
        <strong> 977 of them belonged to one component</strong>: the Activity grid.
      </p>
      <p>
        The Activity grid is a grid of days with a 3D view, where every day rises into a bar. To make the 3D work, every cell had{' '}
        <code>transform-style: preserve-3d</code>, a <code>translateZ</code> and four sides rotated in 3D. The catch: all of that was
        still there in the flat view, when nothing was 3D at all. For the browser, each of those cells is its own layer, and it has to
        sort them again every time something else on the page moves.
      </p>

      <h2>The fix</h2>
      <p>Use 3D only while the 3D view is on. The grid and every cell stay flat otherwise:</p>
      <pre><code>{`transformStyle: three ? "preserve-3d" : "flat"`}</code></pre>
      <p>
        The bars and their sides are only drawn in 3D. In the flat view, the little lift under the cursor used{' '}
        <code>translateZ(h)</code>. With a perspective of 1100 px, that only makes the square a bit bigger, so a plain scale looks the
        same and stays flat:
      </p>
      <pre><code>{`transform: h > 0.5 ? \`scale(\${1100 / (1100 - h)})\` : "none"`}</code></pre>

      <h2>The result</h2>
      <p>
        Layers in the middle of the page went from <strong>1,281 to 304</strong>. The main thread at the bottom went from{' '}
        <strong>96 % to 32 %</strong>, and in the middle from <strong>93 % to 50 %</strong>. The flat and 3D views look the same as
        before.
      </p>

      <h2>Try it</h2>
      <p>This is the Activity grid with the fix. Point at the days, then switch to 3D.</p>
      <div className="mt-6 flex justify-center rounded-[22px] bg-card p-4 sm:p-6">
        <ActivityGrid />
      </div>

      <h2>What I check now</h2>
      <p>
        If a component has a 3D mode, I look at its layers in the normal mode too. In Chrome DevTools, the Layers panel shows them.
        3D CSS that you can&apos;t see still costs you.
      </p>
    </PostPage>
  )
}
