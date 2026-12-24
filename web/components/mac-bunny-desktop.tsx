// StackD Bunny on a Mac screen, playing by itself: the fur rabbit hops after a cursor, holds a file dragged into a
// folder, jumps onto a folder that's opened, digs on a scroll and rests as a loaf. It is the interactive sketch
// (public/demos/bunny.html) in its ?embed&demo mode.
export function MacBunnyDesktop() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/bunny.html?embed&demo" title="StackD Bunny on a Mac" loading="lazy" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
