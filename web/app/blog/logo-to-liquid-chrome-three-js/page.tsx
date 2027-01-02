import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { MacCastDesktop } from '@/components/mac-cast-desktop'

const post = POSTS.find((p) => p.slug === 'logo-to-liquid-chrome-three-js')!
export const metadata = postMeta(post)

const FAQ = [
  { q: 'How do I turn a logo into 3D chrome?', a: 'Read the logo as a mask, inflate it into a closed 3D mesh, and light it with a shader that reflects a small studio of bright lights. It runs in the browser with three.js, with no AI and no server.' },
  { q: 'Do I need an environment map for chrome in three.js?', a: 'No. You can write the lights as a function inside the fragment shader. The reflections stay sharp at any size, and you can move the lights every frame.' },
  { q: 'Can I 3D print the result?', a: 'Yes, the mesh is closed, so it exports to STL. The melted look is only in the reflections, so the print has the smooth shape without the waves.' },
  { q: 'Which logos work best?', a: 'Simple, solid shapes with a transparent background, like an SVG or a PNG. Very thin lines give thin, weak shapes.' },
]

export default function Page() {
  return (
    <PostPage post={post} faq={FAQ}>
      <p>
        <Link href="/mac/cast">StackD Cast</Link> takes a flat logo and gives it back as a solid object in liquid chrome. There is no
        AI in it. The short version: read the logo as a mask, inflate it into a closed mesh, and light it with a shader that has
        its own photo studio inside. Here is how each part works, and what looked wrong before it looked right.
      </p>

      <h2>Try it first</h2>
      <p>The controls are the sentence. Click a word to change it, drag a number, or drag the shape to turn it.</p>
      <div className="mt-6"><MacCastDesktop /></div>

      <h2>1. From a picture to a distance</h2>
      <p>
        First I need to know what is logo and what is background. If the image is transparent, that&apos;s the alpha channel. If it
        isn&apos;t, I take the background colour from the four corners and remove it.
      </p>
      <p>
        Then, for every point, I work out how far it is from the edge: negative inside, positive outside. This is called a signed
        distance field. I do it at four times the size of the final grid and average it down, because any small step in the edge
        comes back later as a scratch in the chrome.
      </p>

      <h2>2. Inflate it like a cushion</h2>
      <p>
        The obvious idea is to use that distance as the height: the further from the edge, the thicker. But that gives you a roof, not a
        cushion, with a hard ridge down the middle of every stroke. Chrome shows that ridge like a knife.
      </p>
      <p>
        What works is to let the shape inflate. Imagine a sheet of rubber fixed at the outline with air pushing from below. In code,
        each point becomes the average of its four neighbours plus a little push, and you repeat it until it settles:
      </p>
      <pre><code>{`// u = height. Outside the logo it stays at 0.
for (let pass = 0; pass < 280; pass++)
  for (const i of inside) {
    const average = (u[i - 1] + u[i + 1] + u[i - w] + u[i + w] + 1) / 4
    u[i] += 1.94 * (average - u[i]) // go past the target: settles faster
  }`}</code></pre>
      <p>
        The real one goes over the grid like a chessboard, first one colour and then the other, and it knows exactly where the
        outline crosses between two points. Without that last part the edge had little stairs.
      </p>

      <h2>3. Make it a real object</h2>
      <p>
        The height gives me a solid in a 3D grid, and an algorithm called surface nets wraps a mesh around it. The mesh is closed,
        with no holes, so you can also print it.
      </p>
      <p>
        It still showed the grid, so I smooth it. Normal smoothing shrinks the shape a little every time, and thin parts disappear.
        Taubin smoothing takes one step in and then a slightly bigger step out, so the bumps go and the size stays. Then I smooth
        the normals too, because a reflection follows the normals, not the surface.
      </p>

      <h2>4. The studio is in the shader</h2>
      <p>
        Chrome has no colour of its own. You only see the room around it. The usual way is a picture of a room, an environment map,
        but pictures have pixels, and on a big smooth shape the highlights go soft.
      </p>
      <p>
        So there is no picture. The room is a function: give it a direction, and it answers how bright it is there. Each light is a
        softbox, a rounded rectangle far away, like in a product photo:
      </p>
      <pre><code>{`// how much of this softbox does the reflection r see?
float softbox(vec3 r, vec3 dir, vec2 size, float soft) {
  float facing = dot(r, dir);
  if (facing <= 0.02) return 0.0;
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.001), dir));
  vec3 y = cross(dir, x);
  vec2 p = abs(vec2(dot(r, x), dot(r, y)) / facing) - size + 0.12;
  float d = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - 0.12;
  return 1.0 - smoothstep(-soft, soft, d);
}`}</code></pre>
      <p>
        There are five of them, a dark room, and one thin bright line at the horizon. That line does most of the work. Bright, then
        suddenly black under it: that is what your eye reads as metal. And because the lights are only numbers, they can follow your
        cursor.
      </p>

      <h2>5. Melt it</h2>
      <p>
        So far it&apos;s a clean mirror. The liquid part is a trick. I add slow, wide waves to the normals, so
        the reflections bend and flow, but the shape doesn&apos;t move at all. The outline of your logo stays exactly the same.
      </p>
      <p>
        One more small thing: the red and the blue of each reflection are read from a slightly different direction. You get a hair
        of colour at the edge of the light, like in a real photo.
      </p>

      <h2>What I took out</h2>
      <p>
        The first version had six materials: original, chrome, gloss, glass, clay and fur. It had a white panel full of sliders too.
        It could do a lot and it felt like every other 3D tool. So I kept the chrome, made it as good as I could, and changed the
        panel for one sentence. It&apos;s a smaller app and I like it much more.
      </p>

      <h2>Use it with your logo</h2>
      <p>
        The demo above has four sample shapes. To drop in your own, there is <Link href="/mac/cast">StackD Cast for Mac</Link>. It
        saves a PNG with no background, a 4-second video, a GLB for the web or Blender, and an STL for printing. Everything happens
        on your Mac, so your logo is never uploaded. It comes with StackD Pro, with the other Mac apps and every component.
      </p>
      <p>
        If you want a chrome word on your site instead, <Link href="/components/chrome-word">Chrome word</Link> is a React component.
      </p>
    </PostPage>
  )
}
