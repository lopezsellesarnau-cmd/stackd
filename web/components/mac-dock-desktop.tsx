// StackD Dock Player on a real Mac screen (a capture of the wallpaper and Dock, public/demos/dock-lib/desktop.jpg), playing by
// itself with public domain paintings as covers: the camera moves in on the Dock's right end, the cursor
// presses play (the cover gets its colour back and the ring fills), skips twice (the new cover slides in), then pauses.
// It is public/demos/dock.html in its ?embed mode; ?still is the preview image (public/components/dock-mac.jpg).
export function MacDockDesktop() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/dock.html?embed" title="StackD Dock Player on a Mac" loading="lazy" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
