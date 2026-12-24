// StackD Commit garden on a Mac screen, playing by itself: a terminal commits, the lavender planet on the desktop
// turns, the bot rolls over and the next bush grows in the row. It is the sketch (public/demos/garden.html) in its
// ?embed&demo mode; it stops drawing when it scrolls out of view.
export function MacGardenDesktop() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/garden.html?embed&demo" title="StackD Commit garden on a Mac" loading="lazy" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
