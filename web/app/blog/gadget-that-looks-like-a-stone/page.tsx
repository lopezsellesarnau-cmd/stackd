import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { StakyDemo } from '@/components/staky-demo'

const post = POSTS.find((p) => p.slug === 'gadget-that-looks-like-a-stone')!
export const metadata = postMeta(post)

const FAQ = [
  { q: 'What is Staky?', a: 'A small character you wear. It is a stone-shaped case, 118 by 67 mm, with a round screen that shows a fabric face and two eyes. It hangs from your jeans, your bag or your keys on a carabiner.' },
  { q: 'Does Staky need an app or wifi?', a: 'No. The first version has no app, no wifi and no Bluetooth. Everything happens inside it, with movement, touch and time.' },
  { q: 'What is the case made of?', a: 'It is designed to be 3D printed in white PA12 nylon. The print has a light grain that looks like stone, and the clips can bend a little without breaking.' },
  { q: 'Can I buy it?', a: 'Not yet. Drop 01 is planned for 2027, in black or white. You can join the list on the Staky page.' },
]

const ROCKS = [
  ['pebble', 'A smooth round pebble with two eyes', '1. A pebble'],
  ['hole', 'A drop-shaped stone with the screen deep in a hole', '2. The screen in a hole'],
  ['marble', 'A tall block of marble with the screen at the front', '3. A block of marble'],
  ['stone', 'A block with flat broken faces and a sharp point', '7. Flat breaks and a point'],
]

export default function Page() {
  return (
    <PostPage post={post} faq={FAQ}>
      <p>
        <a href="/staky">Staky</a> is a small friend you wear. It has a round screen for a face, two eyes, and it hangs from your
        jeans or your bag. I didn&apos;t want it to look like a tech product. The short answer to how: I stopped drawing a case
        around the electronics, and started with an object people already like to hold, a broken stone. Then I made the electronics
        fit inside.
      </p>

      <h2>Try it first</h2>
      <p>Move your cursor around it. Change its face, or the colour of the stone.</p>
      <StakyDemo />

      <h2>Start with the parts</h2>
      <p>
        A case has to hold real things, so I measured those first: a round touch screen with its board (46 mm of glass), and a small
        320 mAh battery of 25.5 by 37 by 4.3 mm. The screen is AMOLED, and that matters. Its black is really off, so you see a face
        and not a lit circle behind it.
      </p>
      <p>
        The first case was the simplest shape that fits all that: a pill, 50.6 by 88 by 13 mm, closed with screws. Then an oval,
        with a hole to hang it from and a lid that clicks shut.
      </p>
      <StakyDemo kind="cases" />
      <p>
        Both of them worked as boxes, and both of them still looked like gadgets. Nobody hangs a gadget from their jeans because they
        like how it looks.
      </p>

      <h2>The stone, and the ones that failed</h2>
      <p>I made eight sketches of the stone in two days. These are four of them:</p>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ROCKS.map(([id, alt, label]) => (
          <figure key={id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/blog/staky-rock-${id}.webp`} alt={alt} width={360} height={480} loading="lazy" className="block h-auto w-full" />
            <figcaption className="mt-1.5 text-[12px] leading-[1.35] text-fg-dim">{label}</figcaption>
          </figure>
        ))}
      </div>
      <ul>
        <li><strong>The pebble</strong> was soft and friendly, but it was any stone from the beach. Nothing special.</li>
        <li><strong>The screen in a hole</strong> looked like a cartoon cave. The face was hiding, when it should look at you.</li>
        <li><strong>The marble block</strong> was much closer. The screen came to the front. But the top leaned back, and it still felt like a lump.</li>
        <li><strong>Flat breaks</strong> fixed it. Real stone doesn&apos;t bend, it snaps. Big flat faces, two diagonal breaks that make a point, and sharp edges.</li>
      </ul>
      <p>
        After that it was texture. My first version had a detailed band around the screen and a smooth body, and it looked fake
        straight away. Now the whole stone has the same sharp grain, everywhere.
      </p>

      <h2>A rock from a number</h2>
      <p>
        I didn&apos;t model the stone by hand. I wrote a small generator: it starts with a block, cuts it with random planes, and
        adds the pores. Every number gives a different stone, and the same number always gives the same one. Staky is number 4242.
      </p>
      <p>
        The hard part is that a random cut can go straight through the screen. So before each cut the generator asks how close it is
        allowed to get, and pushes it out if it has to:
      </p>
      <pre><code>{`// a break may not touch the ring around the screen,
// or the stone around the hole it hangs from
function addBreak(dir, distance) {
  const side = Math.hypot(dir.x, dir.y)
  const back = Math.max(0, -dir.z * DEPTH)

  const screen = SAFE_R * side + back
  const hole = dir.y * HOLE_Y + (HOLE_R + WALL) * side + back

  breaks.push({ dir, distance: Math.max(distance, screen, hole) })
}`}</code></pre>
      <p>
        Then OpenSCAD takes that rock and cuts the inside: the seat for the glass, the space for the battery, the USB port and the
        10 mm hole for the carabiner. The same model goes to the printer and to the 3D view on this page, so what you turn with your
        cursor is the real shape: 118 by 67 by 22 mm, a bit smaller than a phone.
      </p>

      <h2>The face is the only colour</h2>
      <p>
        The stone comes in black or white and that&apos;s it. All the colour is in the face. There are 32, and they are all fabrics:
        knit, puffer, mohair, leopard. Fabric was the second thing that took it away from tech. You don&apos;t expect a screen to
        look like a jumper.
      </p>
      <p>
        I also had a blue and chrome version of the brand. It looked good alone, but it fought with the faces, so I threw it away.
        Now the page, the photos and the logo are black and white.
      </p>

      <h2>No app, no wifi</h2>
      <p>
        The first Staky has no radio at all. Part of the reason is practical: in Europe, a product with wifi or Bluetooth falls under
        the radio equipment rules, and those tests are expensive for a small first batch. It still needs the CE mark for the rest.
      </p>
      <p>
        But it also made the idea better. There is nothing to pair, no account and nothing to update. It&apos;s designed to react only
        to what it can feel: movement, touch and the time of day. The eyes bounce when you walk, get dizzy when you shake it, and it
        falls asleep if you leave it alone.
      </p>

      <h2>Where it is now</h2>
      <p>
        I want to be honest about this part. The case is designed and ready to print, the faces and the eyes are drawn, and the board
        arrives this week. The reactions work in the browser, not on the real thing yet. Next comes the first working prototype, and
        I&apos;m sure something won&apos;t fit. I&apos;ll write about that too.
      </p>
      <p>
        If you want one, <a href="/staky#join">join the list for Drop 01</a>. I&apos;ll write to you once, the day it opens.
      </p>
    </PostPage>
  )
}
