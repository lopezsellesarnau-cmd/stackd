// The blog's posts, newest first. Feeds /blog, the sitemap and /llms.txt. Each post's page is app/blog/<slug>/page.tsx.
/** `image`: the picture shown when the post is shared */
export type Post = { slug: string; title: string; description: string; date: string; image?: string }

export const POSTS: Post[] = [
  {
    slug: 'gadget-that-looks-like-a-stone',
    title: 'How I designed a gadget that doesn\'t look like a gadget',
    description: 'Staky is a small friend you wear, with a round screen for a face. How its case went from a plain pill to a broken stone, the sketches that failed, the small rock generator behind it, and why the first one has no app and no wifi.',
    date: '2027-01-02',
    image: '/staky/bw/cover.png',
  },
  {
    slug: 'logo-to-liquid-chrome-three-js',
    title: 'How to turn a flat logo into liquid chrome in the browser',
    description: 'A flat logo becomes a solid 3D object in liquid chrome, with three.js and no AI. How to inflate a shape like a cushion, why the reflections are written in the shader and not in a picture, and the small trick that makes metal look melted.',
    date: '2027-01-02',
    image: '/components/cast-mac.jpg',
  },
  {
    slug: '3d-bot-with-fur-in-three-js',
    title: 'How I gave a 3D bot short fur with three.js',
    description: 'The StackD Bot became a real 3D character with a coat of short fur. Four looks that failed, how shell fur works in a three.js shader, why the first coat looked like cotton, ten bodies built from the 2D shapes, eyes painted into the fur, and why it costs nothing at rest.',
    date: '2026-12-16',
  },
  {
    slug: 'errors-as-a-heartbeat',
    title: 'Your errors as a heartbeat in the Mac menu bar',
    description: 'Error trackers show numbers. StackD Errors is a small heart monitor in the menu bar that beats with your Sentry errors: one big beat for a new issue, a racing heart on a spike, a steady green line when all is clear. How the beats are drawn, how they follow the error rate, and why nothing moves at rest.',
    date: '2026-12-13',
  },
  {
    slug: 'react-page-curl-flipbook',
    title: 'How to make a page curl flipbook in React, without a library',
    description: 'A page that curls from the corner you grab, shows its back, stays bound at the spine and lands without a jump. The geometry in 30 lines of TypeScript (a fold line, clip-path and a mirror matrix), the shading, and the Safari bug that made the page vanish.',
    date: '2026-12-09',
  },
  {
    slug: 't-shirt-on-a-hanger-without-3d',
    title: 'A T-shirt that turns on a hanger, without a 3D library',
    description: 'Two more components for online shops: a size guide and a T-shirt of fabric on a hanger, drawn from its measurements. The four tries it took to make it turn without looking flat or shaking like jelly, and what broke on the iPhone.',
    date: '2026-12-07',
  },
  {
    slug: 'ui-components-for-online-shops',
    title: 'UI components for online shops, not only dashboards',
    description: 'Most component libraries are made for SaaS dashboards. Three components for shops instead: a product grid that changes columns without losing your place, a product page where the size becomes the Add button, and a bag you drop products into.',
    date: '2026-12-06',
  },
  {
    slug: 'react-app-to-figma-layers',
    title: 'How I turned a running React app into editable Figma layers',
    description: 'Screenshots are flat and redrawing 45 screens by hand takes days. Reading the layout from the running app and rebuilding it in Figma: flexbox to auto-layout, layers named after components, and what Figma can\'t rebuild.',
    date: '2026-12-03',
  },
  {
    slug: 'motion-design-ui-components',
    title: 'Motion design for UI components: the rules I use',
    description: 'Most interfaces either don\'t move or move everything. The motion rules behind StackD: move when something happens, springs, squash and stretch, start where the user is, let motion explain the data, keep it cheap, respect reduce motion.',
    date: '2026-12-02',
  },
  {
    slug: 'stop-ai-slop-design',
    title: 'How to stop AI slop design in your app',
    description: 'Apps built with AI agents all start to look the same: purple gradients, glass cards, emoji icons. Why it happens, and how to give your agent a real style and real components so the UI looks like yours.',
    date: '2026-11-30',
  },
  {
    slug: '3d-css-made-my-store-slow',
    title: 'How 3D CSS made my component store slow',
    description: 'The bottom of the StackD store used almost all the CPU. JavaScript was not the problem: one component made about 1,000 GPU layers with 3D CSS it was not even showing. How I found it and fixed it.',
    date: '2026-11-29',
  },
]

export const postUrl = (slug: string) => `https://www.stackd.codes/blog/${slug}`
