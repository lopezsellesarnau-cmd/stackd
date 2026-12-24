import type { Metadata, Viewport } from 'next'
import { StakyLanding } from '@/components/staky/landing'

// /staky: the landing of Staky, the wearable friend, with its waitlist. Its own world (dark, stickers,
// fabric letters), apart from the white StackD shop.
const TITLE = 'Staky | A tiny friend you wear'
const DESCRIPTION = 'A round screen with a fabric face and two eyes that follow you. It doesn’t talk, it does things. 25 faces, your answers brew yours. Join the waitlist for drop 01.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/staky' },
  openGraph: { type: 'website', url: 'https://www.stackd.codes/staky', siteName: 'StackD', title: TITLE, description: DESCRIPTION, images: ['/staky/og.png'] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/staky/og.png'] },
}
export const viewport: Viewport = { themeColor: '#0b0b0b', colorScheme: 'dark' }

export default function Page() {
  return <StakyLanding />
}
