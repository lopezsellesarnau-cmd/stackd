'use client'

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

/**
 * Slide to pay · StackD Kit 03 · editorial
 * A thin ink-ruled bar with a square ink handle. Drag it to the end to pay: the ink follows the handle and
 * the words turn white as it passes over them. Let go early and it slides back. At the end it locks, a fine
 * line runs under the words while `onConfirm` works, then it reads PAID with the amount and a receipt number.
 * If `onConfirm` throws, the bar says DECLINED, shakes once and resets. Enter on the handle works too.
 * React + Tailwind, no other dependencies. Respects reduced motion.
 */

type Status = "idle" | "drag" | "processing" | "done" | "error";

type Props = {
  /** Shown on the right of the bar, e.g. "€24.00". */
  amount?: string;
  /** Your payment. Resolve when paid, throw to show the error state. */
  onConfirm?: () => Promise<unknown>;
  /** The ink: handle, rule and fill. */
  color?: string;
  /** The paper: the bar behind, and the words on the ink. */
  fg?: string;
};

const KNOB = 56; // the full height of the bar: a flush ink square
const PAD = 0;
const THRESHOLD = 0.9;
const EASE = "cubic-bezier(.25,1,.5,1)"; // quart out

export function SlideToPay({
  amount = "€24.00",
  onConfirm = () => new Promise((r) => setTimeout(r, 1600)),
  color = "#111111",
  fg = "#FFFFFF",
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [x, setX] = useState(0);
  const [receipt, setReceipt] = useState("");
  const [w, setW] = useState(384);
  const track = useRef<HTMLDivElement>(null);
  const start = useRef(0);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth));
    ro.observe(el);
    setW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);

  const maxX = Math.max(1, w - KNOB - PAD * 2);
  const locked = status === "processing" || status === "done";
  const progress = Math.min(1, x / maxX);

  async function confirm() {
    setX(maxX);
    setStatus("processing");
    try {
      await onConfirm();
      setReceipt(String(1000 + Math.floor(Math.random() * 9000)));
      setStatus("done");
    } catch {
      setStatus("error");
      setX(0);
      setTimeout(() => setStatus("idle"), 1400);
    }
  }

  function down(e: PointerEvent<HTMLButtonElement>) {
    if (locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = e.clientX - x;
    setStatus("drag");
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (status !== "drag") return;
    setX(Math.min(maxX, Math.max(0, e.clientX - start.current)));
  }
  function up() {
    if (status !== "drag") return;
    if (progress >= THRESHOLD) confirm();
    else {
      setX(0);
      setStatus("idle");
    }
  }

  // How much of the bar is ink: up to the handle while sliding, all of it once it's locked
  const fill = locked ? w : x + KNOB / 2; // runs under the handle, so ink and handle read as one block
  const slide = status === "drag" ? "none" : `width 520ms ${EASE}, transform 520ms ${EASE}`;
  const words = status === "processing" ? "Processing" : status === "done" ? "Paid" : status === "error" ? "Declined" : "Slide to pay";

  // The words and the amount, drawn twice: in ink on the paper, and in paper on the ink, clipped to the fill
  const row = (ink: string) => (
    <div
      className="stp-a absolute inset-y-0 left-0 flex items-center justify-between pr-4 text-[11px] uppercase tracking-[0.08em]"
      style={{ width: w, color: ink, paddingLeft: locked || status === "error" ? 16 : KNOB + PAD * 2 + 14, transition: `padding 520ms ${EASE}` }}
    >
      <span key={words} className="stp-a flex items-center gap-2" style={{ animation: `stp-in 420ms ${EASE} both` }}>
        {words}
        {status === "idle" ? (
          <span aria-hidden className="flex font-mono">
            {[0, 1, 2].map((i) => (
              <span key={i} className="stp-a" style={{ animation: `stp-chev 1.6s ${i * 0.16}s ease-in-out infinite` }}>›</span>
            ))}
          </span>
        ) : null}
      </span>
      <span className="flex items-baseline gap-3">
        {status === "done" && receipt ? (
          <span className="stp-a font-mono text-[10px] normal-case tracking-[0.02em] opacity-60" style={{ animation: `stp-in 420ms ${EASE} 160ms both` }}>
            Nº {receipt}
          </span>
        ) : null}
        <span className="font-mono text-[12px] normal-case tracking-[0.02em] tabular-nums" style={{ textDecoration: status === "error" ? "line-through" : undefined }}>
          {amount}
        </span>
      </span>
    </div>
  );

  return (
    <div
      ref={track}
      className="stp-a relative h-14 w-full max-w-sm select-none overflow-hidden"
      style={{ background: fg, boxShadow: `inset 0 0 0 1px ${color}`, animation: status === "error" ? "stp-shake 420ms ease-in-out" : undefined }}
    >
      <style>{`
        @keyframes stp-shake{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
        @keyframes stp-chev{0%,100%{opacity:.2}40%{opacity:1}}
        @keyframes stp-in{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
        @keyframes stp-run{from{transform:translateX(-100%)}to{transform:translateX(400%)}}
        @media (prefers-reduced-motion:reduce){.stp-a{animation:none!important;transition:none!important}}
      `}</style>

      {row(color)}

      {/* The ink: follows the handle; the words on it are paper */}
      <div className="stp-a absolute inset-y-0 left-0 overflow-hidden" style={{ width: fill, background: color, transition: slide }}>
        {row(fg)}
        {/* Working: a fine line runs along the bottom */}
        {status === "processing" ? (
          <span className="stp-a absolute bottom-[6px] left-0 h-px w-1/4" style={{ background: fg, animation: "stp-run 1.1s cubic-bezier(.45,0,.55,1) infinite" }} />
        ) : null}
      </div>

      <span aria-live="polite" className="sr-only">
        {status === "done" ? `Paid ${amount}` : status === "error" ? "Payment declined" : status === "processing" ? "Processing" : ""}
      </span>

      <button
        type="button"
        aria-label={`Slide to pay ${amount}`}
        disabled={locked}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(e) => e.key === "Enter" && !locked && confirm()}
        className="stp-a absolute flex touch-none items-center justify-center outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2"
        style={{
          top: PAD,
          left: PAD,
          width: KNOB,
          height: KNOB,
          background: color,
          color: fg,
          ["--oc" as string]: color,
          transform: `translateX(${x}px)`,
          opacity: locked ? 0 : 1,
          cursor: locked ? "default" : status === "drag" ? "grabbing" : "grab",
          transition: status === "drag" ? "none" : `transform 520ms ${EASE}, opacity 200ms`,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" aria-hidden>
          <path d="M3 12h17M14 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
