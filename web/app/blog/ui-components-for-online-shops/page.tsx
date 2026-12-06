import { PostPage, postMeta } from '@/components/post'
import { POSTS } from '@/lib/posts'
import { DensityGrid, type DensityProduct } from '@/components/kit/density-grid'
import { ProductPage, type ProductInfo } from '@/components/kit/product-page'

const post = POSTS.find((p) => p.slug === 'ui-components-for-online-shops')!
export const metadata = postMeta(post)

// Demo photos from Unsplash (free licence)
const ITEMS: [string, number][] = [
  ['Fleece hoodie set', 59.95], ['Oversize blazer', 119], ['Long puffer coat', 149], ['Belted shirt dress', 69.95],
  ['Cropped bomber jacket', 89.95], ['Tailored suit blazer', 129], ['Chunky rib sweater', 59.95], ['Camel wool coat', 189],
  ['Cream suit jacket', 139], ['Blazer dress', 79.95], ['Satin halter dress', 99.95], ['Grey wool coat', 169],
]
const PRODUCTS: DensityProduct[] = ITEMS.map(([name, price], i) => ({
  id: `p${i}`, name, price, images: [`/density/${String(i + 1).padStart(2, '0')}.jpg`],
}))
const shots = (c: string) => [1, 2, 3].map((n) => `/product/${c}-${n}.jpg`)
const BLAZER: ProductInfo = {
  id: 'blazer',
  name: 'Oversize wool blazer',
  price: 129,
  description: 'Relaxed blazer in a soft wool blend. Dropped shoulders, notch lapels and one button.',
  colors: [
    { name: 'Ink', swatch: '#1B1B1D', images: shots('ink') },
    { name: 'Cream', swatch: '#EFE9DD', images: shots('cream') },
    { name: 'Camel', swatch: '#B89A6A', images: shots('camel') },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  soldOut: ['XS'],
}
const font = { fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }

export default function Page() {
  return (
    <PostPage post={post}>
      <p>
        Most UI component libraries are made for the same kind of product: a SaaS app. You get sidebars, stat cards, charts,
        tables and settings pages. That makes sense, a lot of people build dashboards. But a lot of people also build shops, and
        for them there is much less.
      </p>
      <p>
        So this week I made three components only for online shops: <a href="/components/density-grid">Density grid</a>,{' '}
        <a href="/components/product-page">Product page</a> and <a href="/components/bag-drop">Bag drop</a>.
      </p>

      <h2>A shop is not a dashboard</h2>
      <p>
        In a dashboard you read numbers and you want them fast. In a shop you look at things and you decide. The pictures do most of
        the work, and the interface should mostly stay out of the way. For the style I looked at fashion shops like Zara: big
        photos, very small type, a lot of white space, almost no colour except the photos.
      </p>
      <p>
        Motion is different too. In a dashboard it often shows data changing. In a shop it should help with three moments: looking
        through a lot of products, looking at one product, and putting it in the bag.
      </p>

      <h2>Looking through a lot of products</h2>
      <p>
        Some people want to see many products at once, others want to see one big. The Density grid has one control: how many
        columns. 1 is a lookbook with the details next to the photo, 2 and 4 are a normal shop, 8 is a contact sheet with only
        numbers.
      </p>
      <p>
        The hard part was not losing your place. When the columns change, every photo moves from where it was to its new spot, and
        the photo you were looking at stays at the same height on the screen. Without that, you change the view and you are
        somewhere else in the list. Try the numbers at the top, or pinch on a trackpad.
      </p>
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white" style={font}>
        <DensityGrid products={PRODUCTS} height={560} defaultColumns={4} />
      </div>

      <h2>Looking at one product</h2>
      <p>
        On a product page, the moment that matters is picking a size and adding it. Usually that is three separate things: a row of
        sizes, a button under it, and a message after. In the Product page they are one thing. The size you pick stretches into the
        Add button, and after adding, the button shrinks into a tick. Your eye stays in the same place the whole time.
      </p>
      <p>
        Two smaller details: picking another colour brings a curtain of that colour down over the photos, and the counter of the
        photos rolls like a small departures board. On a phone the sizes and the button stay at the bottom of the screen, because
        the photos fill the whole screen and you should not have to scroll to buy.
      </p>
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white" style={font}>
        <ProductPage product={BLAZER} height={620} />
      </div>

      <h2>Putting it in the bag</h2>
      <p>
        <a href="/components/bag-drop">Bag drop</a> is the playful one: you pick the photo of a product up and drop it into a bag,
        and the bag leans toward it and squashes as it lands. It is less editorial than the other two, but it shows the same idea:
        adding to the bag should feel like something happened.
      </p>

      <h2>What I learned</h2>
      <ul>
        <li>Photos are most of the effect. With grey boxes the Density grid looked like nothing; with real photos it worked.</li>
        <li>Motion in a shop should keep you in place: the photo you look at, the button you press.</li>
        <li>Check the phone first. A lot of people shop on their phone, and that is where the Add button got lost.</li>
        <li>Everything respects reduce motion: the changes still happen, just without the movement.</li>
      </ul>
      <p>
        Density grid and Product page are free, with the React code. Bag drop is part of StackD Pro.
      </p>
    </PostPage>
  )
}
