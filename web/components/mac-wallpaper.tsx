// The desktop behind most Mac app previews: a real Mac screen (Arnau's), its wallpaper with the real Dock at the bottom,
// cut to 16:10 from the bottom so the Dock always shows. Made from two captures: the wallpaper window and the Dock strip.
const REAL = '/wallpapers/desk-real.jpg'
export const WALLPAPER = {
  bot: REAL,
  radial: REAL,
  finish: REAL,
  ship: REAL,
  sale: REAL,
  errors: REAL,
  zip: REAL,
  other: '/wallpapers/street.webp', // Contrail and Snow keep their painting (street: The Walters Art Museum, public domain)
} as const

export function Wallpaper({ app }: { app: keyof typeof WALLPAPER }) {
  return <div aria-hidden className={`absolute inset-0 bg-cover ${app === 'other' ? 'bg-center' : 'bg-bottom'}`} style={{ backgroundImage: `url(${WALLPAPER[app]})` }} />
}
