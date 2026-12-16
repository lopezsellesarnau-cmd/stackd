import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { FuryDemo } from '@/components/fury-demo'

const post = POSTS.find((p) => p.slug === '3d-bot-with-fur-in-three-js')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        The StackD Bot has been a flat shape with two eyes since the first day. This week it got a body:{' '}
        <Link href="/components/bot-fury">Bot Fury</Link>, the same Bot as a real 3D character with a short coat of fur, like a
        cat&apos;s. It took six tries to get there, and most of them were wrong in ways that taught me something.
      </p>

      <h2>Try it first</h2>
      <p>Move your cursor around the page. Click it.</p>
      <FuryDemo />

      <h2>Four looks that didn&apos;t work</h2>
      <ul>
        <li><strong>Glossy plastic.</strong> Clearcoat and soft reflections. It looked like a gummy sweet, not a character.</li>
        <li><strong>The 2D shapes, extruded.</strong> A flat front with a fat bevel. From the side it was a cookie.</li>
        <li><strong>Flat colour, no reflections.</strong> Real solids, lit only with light and shadow. Clean, but lifeless.</li>
        <li><strong>Chrome.</strong> A mirror ball that reflected a studio of hard light bands. Striking for a second, then cold.</li>
      </ul>
      <p>
        Brushed steel came closer: the grain gave it something to look at up close. But what I wanted was something you would want to
        touch. So: fur. Short fur, not a long shaggy coat.
      </p>

      <h2>Fur is the same shape, drawn 33 times</h2>
      <p>
        Real-time fur in a browser is usually done with shells. You draw the body once as skin, then again and again, each copy pushed
        a little further out along its normals. Each shell keeps only the pixels where a hair is still that long and throws the rest
        away. Stack enough shells and the hairs appear.
      </p>
      <pre><code>{`// vertex: push this shell out, and comb the tips down and back
transformed += normal * furLength * layer
             + comb * furLength * layer * layer

// fragment: is there a hair here, at this height?
vec3 cell = floor(dir * 84.0);             // one hair per cell
float len = 0.45 + 0.55 * hash(cell);      // each hair its own length
if (layer > len) discard;                  // too short to reach this shell
// thinner towards the tip
if (distanceToHair > 0.56 * (1.0 - layer / len)) discard;`}</code></pre>
      <p>
        I used three.js and hooked this into its standard physical material with <code>onBeforeCompile</code>, so the fur still gets
        real lighting, a soft sheen, and the environment, for free.
      </p>

      <h2>Why it looked like cotton</h2>
      <p>The first coat read as cotton wool, or as paint. Four changes turned it into fur:</p>
      <ul>
        <li><strong>Comb it.</strong> Straight-out hairs are fuzz. Hairs that lean down and back along the surface give the coat a direction, and that is what your eye reads as fur.</li>
        <li><strong>Thicker hairs.</strong> When every hair is one pixel wide they blur into a smooth surface. A little thicker and you see them one by one.</li>
        <li><strong>No two hairs alike.</strong> Each one gets its own length and shade, and a slow noise makes some patches longer and lighter, like a real coat.</li>
        <li><strong>Dark roots.</strong> The inner shells are darker, the tips lighter. That one line adds more depth than any light.</li>
      </ul>
      <p>
        One more trap: I placed the hairs on a 3D grid lined up with the axes, and the sphere grew faint vertical stripes. Turning the
        grid a little fixed it.
      </p>

      <h2>Ten bodies, from the same circles</h2>
      <p>
        The 2D Bot has nine shapes. Each one became a real solid, built from the same circles and sizes as its SVG path: the cloud is
        five balls melted together, the drop is a sphere and a soft point joined by a cone, the squircle is a superellipsoid. Each is
        a function that says inside or outside, and I turn it into a mesh by shooting rays from the centre. The hexagon became a
        dodecahedron and an icosahedron, with their edges rounded just a little, so the faces stay crisp under the fur.
      </p>

      <h2>The eyes are painted on</h2>
      <p>
        My first eyes were little 3D capsules on the surface. On a round body their tops lifted off the face, and even when they
        hugged it they looked stuck on, not part of the Bot. So the eyes went back to being flat, like the 2D Bot&apos;s: the fur
        shader paints them straight onto the skin, and the hair around them gets shorter at their edge, so they sit inside the coat.
        Blinking is just a lid on that painted shape.
      </p>

      <h2>Quick, and quiet when still</h2>
      <p>
        It turns to look at you with critically damped springs: they get there fast and never overshoot, so the motion is clear and
        never floaty. It leans a little as it turns, and the hair tips trail behind and stand back up.
      </p>
      <p>
        At one point it got slow. The bodies were dense meshes with every vertex repeated six times, and drawing them 33 times came
        to about 9 million vertices a frame. Sharing the vertices and using fewer shells cut that by eight. And, like everything in
        StackD, it draws nothing while it is still or off screen. At rest it costs nothing.
      </p>

      <h2>On your Mac too</h2>
      <p>
        <Link href="/mac/bot">StackD Bot for Mac</Link> now has a 3D style next to the 2D one. It runs this exact code in a
        transparent web view, so the Mac and the web can never drift apart. A web view costs memory, about 300 MB with its
        processes, so the app only creates it while 3D is on and lets it go when you switch back.
      </p>

      <h2>Get it</h2>
      <p>
        <Link href="/components/bot-fury">Bot Fury</Link> is one React file with three.js: ten bodies, any colour, transparent so it
        sits on any background. It comes with StackD Pro, with the Mac apps and every component.
      </p>
    </PostPage>
  )
}
