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
      <div className="mx-auto max-w-[1040px]">
        <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.08em]">
          <span>Journal</span>
          <span className="font-mono text-[10px] tracking-[0.02em] text-fg-dim">{POSTS.length} notes</span>
        </div>
        <h1 className="mt-6 text-[48px] font-light leading-[0.95] tracking-[-0.03em] sm:text-[96px]">Blog</h1>
        <p className="mt-4 max-w-[46ch] text-[15px] text-fg-dim">Notes from building StackD: components, motion, performance and AI agents.</p>
        {/* the posts as an index: number, date, title, what it's about */}
        <ol className="mt-14 border-b border-line">
          {POSTS.map((p, i) => (
            <li key={p.slug} className="border-t border-line">
              <Link href={`/blog/${p.slug}`} className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 py-5 sm:grid-cols-[3rem_7rem_1fr_1fr] sm:gap-x-6">
                <span className="font-mono text-[10px] text-fg-dim">({String(i + 1).padStart(2, '0')})</span>
                <span className="font-mono text-[10px] uppercase text-fg-dim sm:order-none"><time dateTime={p.date}>{p.date}</time></span>
                <h2 className="col-start-2 text-[20px] font-light leading-[1.15] tracking-[-0.01em] underline-offset-4 group-hover:underline sm:col-start-auto sm:text-[24px]">{p.title}</h2>
                <p className="col-start-2 text-[13.5px] text-fg-dim sm:col-start-auto">{p.description}</p>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </BlogShell>
  )
}
