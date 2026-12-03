import Link from 'next/link'
import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'

const post = POSTS.find((p) => p.slug === 'react-app-to-figma-layers')!
export const metadata = postMeta(post)

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        A designer joined one of my projects, an iPhone app built with React Native. She needed every screen in Figma.
        The app had around 45 screens and no up to date design file, because the code had moved on from the first
        mockups a long time ago.
      </p>
      <p>
        There were two obvious options and I didn&apos;t like either. Screenshots look right, but in Figma they&apos;re
        flat pictures: you can&apos;t change a text or move a button. Rebuilding every screen by hand gives clean
        layers, but it takes days, and it&apos;s already out of date the next time the code changes.
      </p>
      <p>So I tried a third option: read the layout from the app while it runs, and rebuild it as Figma layers.</p>

      <h2>The idea</h2>
      <p>
        The final layout only exists when the code runs. Styles come from a theme, change with the screen size and
        depend on the data. So instead of reading the source files, I open the app in a browser (Expo can run it on the
        web), and for every element I read what the browser actually drew:
      </p>
      <ul>
        <li>its size and position</li>
        <li>its colours, corner radius, border and shadow</li>
        <li>its text, with font, size, weight and line height</li>
        <li>its flex layout: direction, gap, padding and alignment</li>
      </ul>
      <p>
        That goes into a JSON tree, one file per screen. Then a small Figma plugin walks the tree and creates the layers.
      </p>
      <pre><code>{`const cs = getComputedStyle(el)
const r = el.getBoundingClientRect()
node = {
  x: r.left, y: r.top, w: r.width, h: r.height,
  bg: cs.backgroundColor,
  radius: cs.borderTopLeftRadius,
  flex: { dir: cs.flexDirection, gap: cs.rowGap, pad: cs.paddingTop },
}`}</code></pre>

      <h2>Flexbox maps to auto-layout</h2>
      <p>
        This is what makes it work. React Native lays everything out with flexbox, and Figma&apos;s auto-layout is
        flexbox with other names. A View with <code>flexDirection: &apos;row&apos;</code> and <code>gap: 12</code>
        becomes a horizontal auto-layout frame with 12 spacing. A child that stretches to the full width becomes
        &ldquo;fill container&rdquo;.
      </p>
      <p>
        I don&apos;t trust the CSS alone, though. Margins and absolute positions can make the real gaps different from
        the gap property. So the plugin measures where the children really are, and only uses auto-layout when they sit
        in a line with an even gap. If they don&apos;t, the frame keeps its children where they were. The screen still
        looks right, it&apos;s just less tidy to edit.
      </p>

      <h2>Layers named like the code</h2>
      <p>
        A Figma file full of layers called &ldquo;Frame 342&rdquo; is hard to work with. In a development build, React
        keeps its component tree on each DOM element, so the capture can find which component drew it. The button
        becomes <code>BigButton</code>, the mascot becomes <code>LiveBot</code>, the input becomes{' '}
        <code>TextField</code>. A designer can now talk about the same pieces as the developer.
      </p>

      <h2>What Figma can&apos;t rebuild</h2>
      <p>
        Some things don&apos;t exist as layers in Figma: a canvas (the app draws a few animations with Skia), 3D CSS
        transforms (the book covers tilt in 3D), and blur. For those, the capture takes a picture of just that area and
        places it as an image in the right spot. Everything around it stays editable.
      </p>
      <p>Flat rotations and linear gradients do map, so they come through as real Figma properties.</p>

      <h2>The small things that took the longest</h2>
      <ul>
        <li>
          <strong>Intro animations.</strong> The first captures caught screens halfway through fading in. Turning on
          &ldquo;reduce motion&rdquo; in the browser made the app skip them, because it already respected that setting.
        </li>
        <li>
          <strong>The notch.</strong> On the web the safe area is zero, so a floating tab bar covered the titles. Chrome
          can emulate the iPhone&apos;s safe area, and then every header sat where it does on the phone.
        </li>
        <li>
          <strong>Long screens.</strong> To get the whole scroll in one frame, the viewport grows to the height of the
          screen&apos;s main scroll. Only the main one: a time picker is a small scroller too, and once it stretched a
          screen to twice its height.
        </li>
        <li>
          <strong>Images.</strong> Photos came in at their original size, 5 MB for one picture. Shrinking each one to
          twice the size it&apos;s shown at brought it down to 47 KB.
        </li>
        <li>
          <strong>Screens that need another account.</strong> Half of the app is the older person&apos;s phone, which
          only works when it&apos;s paired. Instead of touching real data, the capture answers that side&apos;s requests
          inside the browser with made-up data. Nothing reaches the server.
        </li>
      </ul>

      <h2>Was it worth it?</h2>
      <p>
        The first screen took a few hours. After that, each new screen is one command. The file now has 28 screens in
        sections, in English, at iPhone size, with editable text and auto-layout. When the code changes, I capture the
        screen again instead of redrawing it.
      </p>
      <p>
        It&apos;s not perfect. A few pieces come in as pictures, and a hand-made Figma file would have cleaner
        components. But it starts from what the app really is, not from what the mockups said a few months ago.
      </p>
      <p>
        The same thought is behind <Link href="/">StackD</Link>: every component comes as React code and a Figma file
        that match, so design and code don&apos;t drift apart.
      </p>
    </PostPage>
  )
}
