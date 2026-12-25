import type { Metadata, Viewport } from 'next'
import { Bagel_Fat_One, Space_Grotesk, Silkscreen } from 'next/font/google'
import { StakyLanding } from '@/components/staky/landing'

// /staky: the landing of Staky, the wearable friend, with its waitlist. White, blue, big Bagel type,
// a 3D Staky in the hero.
const bagel = Bagel_Fat_One({ weight: '400', subsets: ['latin'], variable: '--f-bagel', display: 'swap' })
const grotesk = Space_Grotesk({ weight: ['500', '700'], subsets: ['latin'], variable: '--f-grotesk', display: 'swap' })
const silk = Silkscreen({ weight: '400', subsets: ['latin'], variable: '--f-silk', display: 'swap' })
const TITLE = 'Staky | A tiny friend you wear'
const DESCRIPTION = 'A round screen with a fabric face and two eyes that follow you. It doesn’t talk, it does things. 24 faces, a new one every week. Join the waitlist for drop 01.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/staky' },
  openGraph: { type: 'website', url: 'https://www.stackd.codes/staky', siteName: 'StackD', title: TITLE, description: DESCRIPTION, images: ['/staky/og.png'] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/staky/og.png'] },
}
export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' }

export default function Page() {
  return <div className={`${bagel.variable} ${grotesk.variable} ${silk.variable}`}><StakyLanding /></div>
}
