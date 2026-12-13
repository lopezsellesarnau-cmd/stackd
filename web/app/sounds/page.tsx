import type { Metadata } from 'next'
import { SoundsPage } from '@/components/shop'

// /sounds: every StackD UI sound, in the gallery
const TITLE = 'UI sounds for the web: Web Audio + WAV | StackD'
const DESCRIPTION = 'Small UI sounds made in the browser with Web Audio: no files to load, no licences. Each one comes as code and a WAV, 5 of them free.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/sounds' },
  openGraph: { type: 'website', url: 'https://www.stackd.codes/sounds', siteName: 'StackD', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

export default function Page() {
  return <SoundsPage />
}
