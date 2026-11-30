import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/lib/posts'
import { postUrl } from '@/lib/posts'

// A blog post page: the StackD top bar, the post in a white card, and its structured data for search engines
const SANS = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif'
const day = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export function BlogShell({ children, tight = false }: { children: React.ReactNode; tight?: boolean }) {
  return (
    <div className="min-h-screen bg-card p-3 text-[13px] leading-[1.45] tracking-[-0.005em] text-ink" style={{ fontFamily: SANS }}>
      <header className="flex items-center justify-between gap-4 px-2 pb-3 pt-1">
        <Link href="/" className="flex items-center gap-2 font-medium">
          <Image src="/logo.png" alt="" width={20} height={20} className="h-5 w-5" />
          StackD
        </Link>
        <nav className="flex gap-4 text-fg-dim">
          <Link href="/blog" className="transition-colors hover:text-ink">Blog</Link>
          <Link href="/" className="transition-colors hover:text-ink">Components ›</Link>
        </nav>
      </header>
      <main id="contenido" className={`rounded-[28px] bg-paper px-4 sm:px-10 ${tight ? 'py-5 sm:py-8' : 'py-14 sm:py-20'}`}>{children}</main>
    </div>
  )
}

export function PostPage({ post, children }: { post: Post; children: React.ReactNode }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: postUrl(post.slug),
    author: { '@type': 'Person', name: 'Arnau López', url: 'https://arnau-lopez.com' },
    publisher: { '@type': 'Organization', name: 'StackD', url: 'https://www.stackd.codes' },
  }
  return (
    <BlogShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="mx-auto max-w-[640px] text-[15px] leading-[1.65] text-fg-muted [&_code]:mono [&_code]:text-[13px] [&_h2]:mb-2 [&_h2]:mt-10 [&_h2]:text-[17px] [&_h2]:font-semibold [&_h2]:text-ink [&_p]:mt-4 [&_pre]:mt-4 [&_pre]:overflow-x-auto [&_pre]:rounded-[12px] [&_pre]:bg-card [&_pre]:p-4 [&_pre]:text-[13px] [&_strong]:font-medium [&_strong]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1.5 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
        <p className="!mt-0 text-[12px] text-fg-dim"><time dateTime={post.date}>{day(post.date)}</time> · Arnau López</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[34px]">{post.title}</h1>
        {children}
      </article>
    </BlogShell>
  )
}

export function postMeta(post: Post) {
  return {
    title: `${post.title} | StackD`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article' as const, url: postUrl(post.slug), siteName: 'StackD', title: post.title, description: post.description, publishedTime: post.date },
    twitter: { card: 'summary_large_image' as const, title: post.title, description: post.description },
  }
}
