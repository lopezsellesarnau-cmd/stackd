// StackD Cast, live: the app's own liquid chrome and its sentence, on four sample shapes. It plays by itself until you
// touch it, builds its shapes in a worker and stops drawing when it scrolls out of view.
// It is public/demos/cast.html (built by StackD/cast-mac/make-web.sh); ?still is the preview image (public/components/cast-mac.jpg).
/** quiet: only to look at (the home page's card is a link), so the keyboard skips it */
export function MacCastDesktop({ quiet }: { quiet?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
      <iframe src="/demos/cast.html" title="StackD Cast, live demo" loading="lazy" tabIndex={quiet ? -1 : undefined} className="absolute inset-0 h-full w-full border-0" />
    </div>
  )
}
