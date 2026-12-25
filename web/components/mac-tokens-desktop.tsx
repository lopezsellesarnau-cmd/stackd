// StackD Token meter on a Mac screen, playing by itself: Claude Code works in a terminal, the cursor taps a ring
// (a bubble pops out with what it spent and what is left), then the gear (the rail opens into the table). It is the
// app's own page with sample numbers (public/demos/tokens.html in its ?embed mode).
export function MacTokensDesktop() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/tokens.html?embed" title="StackD Token meter on a Mac" loading="lazy" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
