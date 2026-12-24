// StackD Darkroom on a Mac screen, playing by itself: a photo is dragged out of Finder onto the small glass circle,
// the Radial opens out of it, the photo in the middle turns into what the cursor points at, and the saved copy flies
// back into Finder. It is the interactive sketch (public/demos/darkroom.html) in its ?embed&demo mode.
export function MacDarkroomDesktop() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/darkroom.html?embed&demo" title="StackD Darkroom on a Mac" loading="lazy" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
