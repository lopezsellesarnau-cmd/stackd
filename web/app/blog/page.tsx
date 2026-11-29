import type { Metadata } from 'next'
import Link from 'next/link'
import { BlogShell } from '@/components/post'
import { POSTS } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Blog | StackD',
  description: 'Notes from building StackD: interface components in React and Tailwind, motion, performance and working with AI agents.',
  alternates: { canonical: '/blog' },
}

export default function Blog() {
  return (
    <BlogShell>
      <div className="mx-auto max-w-[640px]">
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Blog</h1>
        <p className="mt-2 text-[15px] text-fg-muted">Notes from building StackD: components, motion, performance and AI agents.</p>
        <ul className="mt-10 flex flex-col gap-8">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="group block">
                <p className="text-[12px] text-fg-dim"><time dateTime={p.date}>{p.date}</time></p>
                <h2 className="mt-1 text-[17px] font-semibold group-hover:underline group-hover:underline-offset-4">{p.title}</h2>
                <p className="mt-1 text-[14px] text-fg-muted">{p.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </BlogShell>
  )
}
