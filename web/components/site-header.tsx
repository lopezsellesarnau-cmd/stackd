import Link from 'next/link'

/**
 * The thin top bar on every page (editorial, 8 dec 2026): STACKD in light tracked capitals, the ways in as small
 * capitals on the right. The home page passes the language switch as `extra`.
 */
export function SiteHeader({ extra, here }: { extra?: React.ReactNode; here?: 'components' | 'blog' | 'skill' | 'sounds' }) {
  const link = (on: boolean) => `transition-colors hover:text-ink ${on ? 'text-ink underline underline-offset-4' : ''}`
  return (
    <header className="sticky top-0 z-40 flex h-11 items-center justify-between gap-4 border-b border-line bg-paper/95 px-3 text-[11px] uppercase tracking-[0.08em] backdrop-blur sm:px-4">
      <Link href="/" className="text-[13px] font-light tracking-[0.3em]">STACKD</Link>
      <nav className="flex items-center gap-4 text-fg-dim">
        <Link href="/" className={`hidden sm:inline ${link(here === 'components')}`}>Components</Link>
        <Link href="/sounds" className={link(here === 'sounds')}>Sounds</Link>
        <Link href="/staky" className="transition-colors hover:text-ink">Staky <sup className="text-accent">new</sup></Link>
        <Link href="/skill" className={`hidden sm:inline ${link(here === 'skill')}`}>Agent skill</Link>
        <Link href="/blog" className={link(here === 'blog')}>Blog</Link>
        <a href="https://arnau-lopez.com" target="_blank" rel="noopener noreferrer" className="hidden transition-colors hover:text-ink md:inline">Portfolio ↗</a>
        {extra}
      </nav>
    </header>
  )
}

/** Small capitals with a hairline above: the editorial section heading */
export function Rule({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`border-t border-ink pt-2 text-[11px] font-normal uppercase tracking-[0.08em] text-ink ${className}`}>{children}</h2>
}
