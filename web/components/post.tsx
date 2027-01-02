import Link from 'next/link'
import type { Post } from '@/lib/posts'
import { postUrl } from '@/lib/posts'
import { SiteHeader } from './site-header'

// A blog post page, editorial (8 dec 2026): the thin StackD bar, then the post on white, set like a magazine
// column (small capitals, thin big title, hairlines). With its structured data for search engines.
const day = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

export function BlogShell({ children, tight = false, here = 'blog' }: { children: React.ReactNode; tight?: boolean; here?: 'components' | 'blog' }) {
  return (
    <div className="min-h-screen bg-paper text-[13px] leading-[1.45] tracking-[-0.005em] text-ink">
      <SiteHeader here={here} />
      <main id="contenido" className={`px-3 sm:px-4 ${tight ? 'pb-16 pt-5 sm:pt-8' : 'pb-20 pt-10 sm:pt-16'}`}>{children}</main>
    </div>
  )
}

// The post's text: one column, small-capital headings over a hairline, code on a ruled box
export const ARTICLE =
  'text-[15px] leading-[1.65] text-fg-muted [&_code]:mono [&_code]:text-[13px] [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:border-t [&_h2]:border-ink [&_h2]:pt-2 [&_h2]:text-[11px] [&_h2]:font-normal [&_h2]:uppercase [&_h2]:tracking-[0.08em] [&_h2]:text-ink [&_p]:mt-4 [&_pre]:mt-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-line [&_pre]:p-4 [&_pre]:text-[12.5px] [&_strong]:font-medium [&_strong]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1.5 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4'

/** `faq`: the post's questions and short answers, also given to search engines as FAQPage data. */
export function PostPage({ post, children, faq }: { post: Post; children: React.ReactNode; faq?: { q: string; a: string }[] }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    ...(post.image && { image: 'https://www.stackd.codes' + post.image }),
    url: postUrl(post.slug),
    author: { '@type': 'Person', name: 'Arnau López', url: 'https://arnau-lopez.com' },
    publisher: { '@type': 'Organization', name: 'StackD', url: 'https://www.stackd.codes' },
  }
  const faqLd = faq?.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    : null
  return (
    <BlogShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
      <article className={`mx-auto max-w-[640px] overflow-x-clip [&_p_code]:break-words ${ARTICLE}`}>
        <p className="!mt-0 flex items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.08em] text-ink">
          <Link href="/blog" className="underline-offset-4 hover:underline">← Blog</Link>
          <span className="font-mono text-[10px] tracking-[0.02em] text-fg-dim"><time dateTime={post.date}>{day(post.date)}</time> · Arnau López</span>
        </p>
        <h1 className="mt-8 text-[34px] font-light leading-[1.05] tracking-[-0.02em] text-ink sm:text-[48px]">{post.title}</h1>
        <p className="mt-4 text-[17px] leading-[1.5] text-fg-dim">{post.description}</p>
        <div className="mt-10 border-t border-line" />
        {children}
        {faq?.length ? (
          <>
            <h2>Questions</h2>
            {faq.map((f) => (
              <div key={f.q}>
                <p><strong>{f.q}</strong></p>
                <p className="!mt-1">{f.a}</p>
              </div>
            ))}
          </>
        ) : null}
      </article>
    </BlogShell>
  )
}

export function postMeta(post: Post) {
  return {
    title: `${post.title} | StackD`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article' as const, url: postUrl(post.slug), siteName: 'StackD', title: post.title, description: post.description, publishedTime: post.date, ...(post.image && { images: [post.image] }) },
    twitter: { card: 'summary_large_image' as const, title: post.title, description: post.description, ...(post.image && { images: [post.image] }) },
  }
}
