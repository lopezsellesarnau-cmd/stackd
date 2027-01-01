// StackD Plates, live: the app's own drawing and its sentence, on its two built-in pages. It plays by itself until you
// touch it and stops drawing when it scrolls out of view.
// It is public/demos/plates.html (built by StackD/plates-mac/make-web.sh); ?still is the preview image (public/components/plates-mac.jpg).
/** quiet: only to look at (the home page's card is a link), so the keyboard skips it */
export function MacPlatesDesktop({ quiet }: { quiet?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/plates.html" title="StackD Plates, live demo" loading="lazy" tabIndex={quiet ? -1 : undefined} className="absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
