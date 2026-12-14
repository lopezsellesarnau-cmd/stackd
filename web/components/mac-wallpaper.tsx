// The desktops behind the Mac app previews: a soft gradient photo and three paintings (cropped to 16:10).
// Photo: Sean Fahrenbruch, Fons Heijnsbroek (Unsplash); street painting: The Walters Art Museum (public domain).
export const WALLPAPER = {
  bot: '/wallpapers/abstract-top.webp',
  radial: '/wallpapers/street.webp',
  finish: '/wallpapers/autumn.webp',
  ship: '/wallpapers/abstract-low.webp',
  sale: '/wallpapers/gradient.webp',
  errors: '/wallpapers/gradient.webp',
  zip: '/wallpapers/abstract-low.webp',
  other: '/wallpapers/street.webp',
} as const

export function Wallpaper({ app }: { app: keyof typeof WALLPAPER }) {
  return <div aria-hidden className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${WALLPAPER[app]})` }} />
}
