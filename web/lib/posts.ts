// The blog's posts, newest first. Feeds /blog, the sitemap and /llms.txt. Each post's page is app/blog/<slug>/page.tsx.
export type Post = { slug: string; title: string; description: string; date: string }

export const POSTS: Post[] = [
  {
    slug: '3d-css-made-my-store-slow',
    title: 'How 3D CSS made my component store slow',
    description: 'The bottom of the StackD store used almost all the CPU. JavaScript was not the problem: one component made about 1,000 GPU layers with 3D CSS it was not even showing. How I found it and fixed it.',
    date: '2026-11-29',
  },
]

export const postUrl = (slug: string) => `https://www.stackd.codes/blog/${slug}`
