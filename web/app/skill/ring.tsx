// The /skill backdrop: StackD components on a big ring that turns slowly, each tilted along the circle.
// On a phone its centre sits at the top of the card, so the lower half shows as an arc above the text.
// One element rotates (a single GPU layer, run by the compositor), so it costs next to nothing; still with reduced motion.
const IDS = ['dash', 'chat', 'login', 'globe', 'stat', 'folder', 'toast', 'side', 'prompt', 'hex', 'palette', 'records', 'otp', 'flow', 'ring', 'filings', 'tabs', 'bars', 'drop', 'hero']

export function SkillRing() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-[-130px] -translate-x-1/2 -translate-y-1/2 sm:top-1/2 [--d:clamp(600px,150vw,1120px)] [--t:calc(var(--d)*0.115)]"
      style={{ width: 'var(--d)', height: 'var(--d)' }}
    >
      <div className="skill-ring relative h-full w-full">
        {IDS.map((id, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={id}
            src={`/thumbs/${id}.webp`}
            alt=""
            loading="lazy"
            className="absolute left-1/2 top-1/2 rounded-[28%] object-cover shadow-[0_10px_30px_-12px_rgba(20,19,16,.25)]"
            style={{
              width: 'var(--t)',
              height: 'var(--t)',
              transform: `translate(-50%, -50%) rotate(${(i / IDS.length) * 360}deg) translateY(calc(var(--d) / -2 + var(--t) / 2))`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
