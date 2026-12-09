import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { Lookbook } from '@/components/kit/lookbook'

const post = POSTS.find((p) => p.slug === 'react-page-curl-flipbook')!
export const metadata = postMeta(post)

const FAQ = [
  {
    q: 'Can you make a page flip in React without a library?',
    a: 'Yes. A realistic page curl needs no 3D library or canvas: a fold line between the dragged corner and the finger, CSS clip-path to cut the page along it, and a CSS matrix that mirrors the cut part over the fold to show the back of the page. Gradients measured from the fold give the shading.',
  },
  {
    q: 'How do you calculate the fold line of a page curl?',
    a: 'The fold is the perpendicular bisector of the segment from the page corner to the point you drag it to. Everything on the corner side of that line is folded over; everything on the other side stays where it is.',
  },
  {
    q: 'How do you show the back of the page?',
    a: 'Take the part of the page past the fold, mirror it over the fold line with a CSS matrix (a reflection), and draw the next page in it. The content has to be mirrored once more inside, or it reads backwards.',
  },
  {
    q: 'Why does the page stretch or tear when you drag it far?',
    a: 'Because the corner can go anywhere your finger goes. A real page is bound at the spine, so the corner can never be further from the spine than the page is wide. Clamp the dragged point to that circle and the paper behaves.',
  },
  {
    q: 'Why does the turning page disappear in Safari?',
    a: 'If a CSS filter such as drop-shadow sits on a box the size of one page, Safari crops what its transformed children draw to that box. When the page crosses the spine it is outside the box and vanishes. Make the filtered box cover both pages.',
  },
  {
    q: 'Is CSS clip-path fast enough for a page flip?',
    a: 'Yes, for one page at a time. Update the clip-path, transform and gradients directly on the elements in a requestAnimationFrame loop instead of through React state, and stop the loop when nothing is moving or the book is off screen.',
  },
]

const geometry = `type V = { x: number; y: number }

// The page in its own frame: the spine at x = 0, the outer edge at x = W.
// The corner C = (W, cy) is dragged to P.
function fold(P: V, cy: number, W: number, H: number) {
  const dx = W - P.x
  const dy = cy - P.y
  const len = Math.hypot(dx, dy)
  if (len < 0.5) return null // not folded
  const n = { x: dx / len, y: dy / len } // points from the fold to the corner
  const M = { x: (W + P.x) / 2, y: (cy + P.y) / 2 } // the fold passes here
  const side = (p: V) => (p.x - M.x) * n.x + (p.y - M.y) * n.y

  const page = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }]
  const md = M.x * n.x + M.y * n.y
  return {
    stays: clip(page, (p) => -side(p)), // the part that doesn't move
    flap: clip(page, side), // the part that folds over
    // a mirror over the fold line, as a CSS matrix
    mirror: \`matrix(\${1 - 2 * n.x * n.x}, \${-2 * n.x * n.y}, \${-2 * n.x * n.y}, \${1 - 2 * n.y * n.y}, \${2 * md * n.x}, \${2 * md * n.y})\`,
  }
}

// Keep the part of a polygon where f(p) >= 0 (Sutherland-Hodgman, one edge)
function clip(poly: V[], f: (p: V) => number) {
  const out: V[] = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]
    if (f(a) >= 0) out.push(a)
    if (f(a) >= 0 !== f(b) >= 0) {
      const t = f(a) / (f(a) - f(b))
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  })
  return out
}`

const bound = `// The page is bound at the spine: the corner can't be further from it than the page is wide
function bound(P: V, cy: number, W: number, H: number): V {
  const A = { x: 0, y: cy } // the spine, level with the corner
  const B = { x: 0, y: H - cy } // the spine, at the other end
  const R = Math.hypot(W, H)
  let p = P
  let d = Math.hypot(p.x - A.x, p.y - A.y)
  if (d > W) p = { x: A.x + ((p.x - A.x) * W) / d, y: A.y + ((p.y - A.y) * W) / d }
  d = Math.hypot(p.x - B.x, p.y - B.y)
  if (d > R) p = { x: B.x + ((p.x - B.x) * R) / d, y: B.y + ((p.y - B.y) * R) / d }
  return p
}`

const layers = `<div class="turning">                <!-- the page being turned, in its own frame -->
  <div class="under-shade" />          <!-- shadow on the page below, clipped to the flap -->
  <div class="stays" style="clip-path: polygon(...stays)">
    <Page front />
  </div>
  <div class="flap" style="clip-path: polygon(...flap); transform: matrix(...mirror)">
    <div style="transform: scaleX(-1)"><Page back /></div>
    <div class="flap-shade" />         <!-- crease, highlight, shade -->
  </div>
</div>`

export default function Page() {
  return (
    <PostPage post={post} faq={FAQ}>
      <p>
        <strong>Short answer:</strong> you can make a realistic page curl in React with no 3D library. Find the fold line between
        the page corner and your finger, cut the page along it with <code>clip-path</code>, mirror the cut part over the fold with
        a CSS <code>matrix()</code> to show the back of the page, keep the corner within a page width of the spine, and shade it
        with gradients measured from the fold. That&apos;s how the <a href="/components/lookbook">Lookbook</a> below works. Grab a
        page anywhere and drag it.
      </p>
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white" style={{ height: 540 }}>
        <Lookbook />
      </div>

      <h2>What a page curl is made of</h2>
      <p>When you lift the corner of a real page, three things are on screen at the same time:</p>
      <ul>
        <li><strong>The part that stays:</strong> the page still lying flat, cut by the fold.</li>
        <li><strong>The flap:</strong> the part you lifted, folded over. You see its back.</li>
        <li><strong>The page below:</strong> uncovered where the flap was, with a shadow under the fold.</li>
      </ul>
      <p>
        So a page flip is one page drawn twice (cut two ways) over the next page. No 3D, no WebGL, no canvas. Just two clipped
        copies and a transform.
      </p>

      <h2>How do you find the fold line?</h2>
      <p>
        Take the corner you grab, C, and the point you drag it to, P. If you fold paper so that C lands on P, the crease is the line
        exactly halfway between them, at a right angle to the segment C→P. In geometry that&apos;s the perpendicular bisector. Every
        point on the corner&apos;s side of that line gets folded; the rest stays.
      </p>
      <p>Here it is in TypeScript, with the clipping and the mirror:</p>
      <pre><code>{geometry}</code></pre>
      <p>
        <code>stays</code> and <code>flap</code> become <code>clip-path: polygon(...)</code> values in pixels. One clip function,
        used twice with opposite signs, cuts the page into the two pieces.
      </p>

      <h2>How do you draw the back of the page?</h2>
      <p>
        The flap is the same page rectangle, clipped to the flap polygon and then mirrored over the fold with that matrix. The
        mirror puts it in the right place. It also flips its content, so inside it the back page is mirrored once more with{' '}
        <code>scaleX(-1)</code>, and the text reads the right way round. The order matters: <code>clip-path</code> is applied in the
        element&apos;s own coordinates, before its transform, so you clip with the unfolded shape and let the matrix move it.
      </p>
      <pre><code>{layers}</code></pre>
      <p>
        Turning backwards is the same drawing in a container with <code>scaleX(-1)</code> at the spine, so one set of maths covers
        both sides.
      </p>

      <h2>How do you stop the page from stretching?</h2>
      <p>
        My first version let the corner follow the finger anywhere, and when you dragged far the page grew past its own size. A
        real page can&apos;t do that: it&apos;s bound at the spine. So the corner can never be further from the spine than the page
        is wide (and the far corner never further than the diagonal). Clamping the dragged point to those two circles is all it
        takes:
      </p>
      <pre><code>{bound}</code></pre>
      <p>
        It also makes the motion look right. Dragged sideways, the corner rises in an arc, the way paper does, because it&apos;s
        pinned to that circle.
      </p>

      <h2>How do you shade it so it looks like paper?</h2>
      <p>
        Flat clipped shapes look like cut paper on a table. Three gradients make it read as a curl, each a{' '}
        <code>linear-gradient</code> whose angle follows the fold and whose stops are measured in pixels from the fold line:
      </p>
      <ul>
        <li><strong>On the flap:</strong> a dark line right at the crease, a thin highlight just after it where the paper bends, and a little shade toward its edge.</li>
        <li><strong>On the part that stays:</strong> a soft shade just before the fold, where the page starts to lift.</li>
        <li><strong>On the page below:</strong> the shadow the flap casts, strong at the fold and fading out, stronger the more the page is lifted.</li>
      </ul>
      <p>
        A drop shadow under the flap finishes it. Every value is recomputed each frame from the fold, so the light moves with the
        paper.
      </p>

      <h2>Why did the page jump when it landed?</h2>
      <p>
        When a turn finished, the page stopped for a moment, vanished, and reappeared lying flat. Two reasons. The easing slowed
        almost to a stop just before the end, so the page seemed to hang. And at the end I removed the turning layers in one go,
        so all their shadows and shading disappeared in a single frame.
      </p>
      <p>
        The fix: fade every shadow and shading to zero as the corner gets close to its final place, so when the layers go there&apos;s
        nothing left to pop. And use an easing that falls the last part instead of creeping to a stop.
      </p>

      <h2>Why did the page vanish in Safari?</h2>
      <p>
        In Chrome everything looked fine. In Safari, as soon as the page crossed the spine, the part over the other page became
        invisible, as if an invisible block covered it. The cause was the drop shadow: the <code>filter</code> sat on a box the size
        of one page, and Safari crops what a filter draws to the box it sits on, even when transformed children reach outside it.
        Making the filtered box cover both pages, with room above and below, fixed it. If something you transform disappears only
        in Safari, look for a <code>filter</code> on a parent.
      </p>

      <h2>Keeping it fast</h2>
      <ul>
        <li>The drag and the animation write <code>clip-path</code>, <code>transform</code> and gradients straight to the elements in a <code>requestAnimationFrame</code> loop. React only renders when a turn starts and ends.</li>
        <li>The corner follows the finger with a little smoothing, and when you let go it flies the rest of the way on an arc.</li>
        <li>Nothing runs while the book is still, and with reduced motion on, a page turns at once.</li>
      </ul>

      <h2>Use it</h2>
      <p>
        The <a href="/components/lookbook">Lookbook</a> is free, React and Tailwind in one file with no other libraries. Each look
        is a magazine spread from your pictures, the cover closes in the middle, and it turns by drag, tap, keyboard or on its own.
        If you build your own, the three ideas to keep are the fold as a perpendicular bisector, the mirror matrix for the back,
        and the page bound at the spine.
      </p>
    </PostPage>
  )
}
