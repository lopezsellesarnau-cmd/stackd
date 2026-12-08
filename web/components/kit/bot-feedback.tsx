'use client'

import { useState, type ComponentProps, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import { Bot } from "./bot";

/**
 * Bot feedback · StackD Kit 11 · editorial
 * A rating set like a page: the Bot (Kit 01) as the figure, the question in big thin type, and the scale as five
 * large numerals between hairlines. Move along it and the Bot's face changes with you (droopy lids on a 1,
 * neutral on a 3, smiling eyes on a 4, happy on a 5); the numerals up to yours turn ink, a rule slides under the
 * one you're on and its word shows below. Pick one and a ruled comment line opens with a question that fits;
 * send it and the question is set again as "Thank you" and a RECEIVED stamp lands with your score.
 * Plug in your backend with `onSubmit`. White and black versions.
 * React + Tailwind, no other dependencies (uses the Bot from Kit 01). Respects reduced motion.
 */

type Props = {
  /** Where the rating goes. Return or resolve when it's saved. */
  onSubmit?: (rating: number, comment: string) => void | Promise<void>;
  theme?: "light" | "dark";
  /** The Bot's body and eyes (Kit 01). Its colours follow the theme. */
  bot?: Pick<ComponentProps<typeof Bot>, "shape" | "eyes">;
  title?: string;
  /** The words for 1 to 5. */
  labels?: [string, string, string, string, string];
  /** An accent for the numerals you've reached, instead of ink. */
  color?: string;
  /** A tighter version for small spaces: smaller type, no comment box. */
  compact?: boolean;
  /** Start with a number already picked, 1 to 5. */
  defaultRating?: number;
};

// How the Bot feels and where it looks, for 1 to 5
const FACE = [
  { mood: -1, look: { x: 0, y: 0.55 } },
  { mood: -0.5, look: { x: -0.35, y: 0.4 } },
  { mood: 0, look: { x: 0, y: 0.35 } },
  { mood: 0.7, look: { x: 0, y: 0.05 } },
  { mood: 0, look: { x: 0, y: -0.1 } }, // 5 uses the happy eyes
];

const EASE = "cubic-bezier(.25,1,.5,1)"; // quart out
const cap = "text-[11px] uppercase tracking-[0.08em]";

export function BotFeedback({
  onSubmit = () => new Promise((r) => setTimeout(r, 900)),
  theme = "light",
  bot,
  title = "How was it?",
  labels = ["Bad", "Not great", "Okay", "Good", "Love it"],
  color,
  compact = false,
  defaultRating = 0,
}: Props) {
  const dark = theme === "dark";
  const ink = dark ? "#F2F0EC" : "#111111";
  const paper = dark ? "#0B0A09" : "#FFFFFF";
  const line = `color-mix(in srgb, ${ink} 16%, transparent)`;
  const accent = color ?? ink;

  const [hover, setHover] = useState(0); // 0 = not over the scale
  const [rating, setRating] = useState(Math.min(5, Math.max(0, Math.round(defaultRating))));
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"rating" | "sending" | "done">("rating");

  const shown = hover || rating; // what the Bot and the scale show right now
  const done = state === "done";
  const face = shown ? FACE[shown - 1] : null;

  function pick(n: number) {
    if (state !== "rating") return;
    setRating(n);
    if (compact) send(n, ""); // no comment box: the number is the answer
  }

  async function send(n: number, text: string) {
    setState("sending");
    await onSubmit(n, text);
    setState("done");
  }

  // Dragging a finger along the scale previews each number
  function along(e: PointerEvent<HTMLDivElement>) {
    if (state !== "rating") return;
    const r = e.currentTarget.getBoundingClientRect();
    const n = Math.min(5, Math.max(1, Math.ceil(((e.clientX - r.left) / r.width) * 5)));
    if (n !== hover) setHover(n);
  }

  function onKeyDown(e: KeyboardEvent) {
    const n =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(5, (rating || 0) + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(1, (rating || 2) - 1)
      : /^[1-5]$/.test(e.key) ? Number(e.key)
      : 0;
    if (!n) return;
    e.preventDefault();
    pick(n);
    (e.currentTarget.querySelectorAll("button")[n - 1] as HTMLButtonElement | undefined)?.focus();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!rating || state !== "rating") return;
    await send(rating, comment.trim());
  }

  const low = rating > 0 && rating <= 2;
  // The Bot after sending: happy for a good rating, a soft, sorry look for a bad one
  const botMood = done ? (rating >= 3 ? 0 : -0.25) : face?.mood ?? 0;
  const botLook = done ? { x: 0, y: rating >= 3 ? -0.05 : 0.2 } : face?.look;
  const botHappy = done ? rating >= 3 : shown === 5;
  const heading = done ? "Thank you" : title;
  const word = done ? (low ? "Sorry about that. We'll look into it." : "Glad to hear it.") : shown ? labels[shown - 1] : "Choose a number";

  return (
    <form onSubmit={submit} className={`relative w-full ${compact ? "max-w-[320px] p-5" : "max-w-[400px] p-7"}`} style={{ background: paper, color: ink }}>
      <style>{`
        @keyframes bf-in{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
        @keyframes bf-stamp{0%{opacity:0;transform:rotate(-9deg) scale(1.7)}55%{opacity:1;transform:rotate(-9deg) scale(.94)}100%{opacity:1;transform:rotate(-9deg) scale(1)}}
        @keyframes bf-run{from{transform:translateX(-100%)}to{transform:translateX(400%)}}
        @media (prefers-reduced-motion:reduce){.bf-a{animation:none!important;transition:none!important}}
      `}</style>

      {/* The figure and the question */}
      <div className="flex items-end gap-5">
        <div className="shrink-0">
          <Bot
            size={compact ? 48 : 64}
            shape={bot?.shape ?? "pill"}
            eyes={bot?.eyes ?? "tall"}
            color={ink}
            eyeColor={paper}
            look={botLook}
            mood={botMood}
            happy={botHappy}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2 pb-1">
          <span className={cap}>
            Feedback <span className="font-mono text-[10px] normal-case tracking-[0.02em] opacity-60">{shown ? `${shown}/5` : "—/5"}</span>
          </span>
          <h2 className={`font-light leading-[0.95] tracking-[-0.02em] ${compact ? "text-[28px]" : "text-[40px]"}`} aria-live="polite">
            <Letters key={heading} text={heading} />
          </h2>
        </div>
      </div>

      {/* The scale: five numerals between hairlines; ink up to yours, a rule under the one you're on */}
      <div
        role="radiogroup"
        aria-label={title}
        onKeyDown={onKeyDown}
        onPointerMove={along}
        onPointerLeave={() => setHover(0)}
        className={`${compact ? "mt-5" : "mt-7"} relative flex touch-none`}
        style={{ borderTop: `1px solid ${line}`, borderBottom: `1px solid ${line}`, pointerEvents: state === "rating" ? "auto" : "none" }}
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n <= shown;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n}, ${labels[n - 1]}`}
              tabIndex={n === (rating || 1) ? 0 : -1}
              onClick={() => pick(n)}
              onPointerUp={(e) => e.pointerType !== "mouse" && setHover(0)}
              className={`bf-a relative flex-1 font-light tabular-nums outline-none focus-visible:underline ${compact ? "h-14 text-[28px]" : "h-20 text-[44px]"}`}
              style={{
                borderLeft: n > 1 ? `1px solid ${line}` : undefined,
                color: on ? accent : ink,
                opacity: done ? (n === rating ? 1 : 0.2) : on ? 1 : 0.22,
                transition: `opacity 260ms ${EASE} ${on ? (n - 1) * 30 : 0}ms, color 260ms ${EASE}`,
              }}
            >
              {n}
            </button>
          );
        })}
        {/* The rule under the number you're on */}
        <span
          aria-hidden
          className="bf-a absolute -bottom-px left-0 h-[2px] w-1/5"
          style={{ background: accent, transform: `translateX(${(Math.max(1, shown) - 1) * 100}%)`, opacity: shown ? 1 : 0, transition: `transform 420ms ${EASE}, opacity 200ms` }}
        />
      </div>

      {/* The word for the number you're on */}
      <div className={`mt-3 flex items-start justify-between ${done ? "" : "h-4"} ${cap}`}>
        <span key={word} className="bf-a" style={{ animation: `bf-in 320ms ${EASE} both`, opacity: shown || done ? 1 : 0.5 }}>{word}</span>
        {!done && !compact ? <span className="opacity-40">{labels[0]} — {labels[4]}</span> : null}
        {/* Sent: a stamp lands with the score */}
        {done ? (
          <span
            aria-hidden
            className={`bf-a -mt-1 mr-1 flex flex-col items-center border-[1.5px] px-3 py-2 tracking-[0.22em] ${compact ? "scale-90" : ""}`}
            style={{ borderColor: ink, animation: `bf-stamp 520ms cubic-bezier(.2,.9,.3,1.2) 380ms both` }}
          >
            Received
            <span className="mt-0.5 font-mono text-[9px] normal-case tracking-[0.04em] opacity-70">{rating} / 5</span>
          </span>
        ) : null}
      </div>

      {/* The comment line opens once you've picked */}
      {compact ? null : (
        <div
          className="bf-a grid"
          style={{ gridTemplateRows: rating && !done ? "1fr" : "0fr", opacity: rating && !done ? 1 : 0, transition: `grid-template-rows 420ms ${EASE}, opacity 300ms ${EASE}` }}
          aria-hidden={!rating || done}
        >
          <div className="overflow-hidden">
            <label className="mt-7 block">
              <span className={cap}>{low ? "What went wrong?" : rating === 3 ? "What would make it better?" : "What did you like?"}</span>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                tabIndex={rating && !done ? 0 : -1}
                rows={2}
                placeholder="Write a line, or leave it empty"
                className="mt-2 block w-full resize-none bg-transparent pb-2 text-[16px] leading-[1.4] outline-none placeholder:opacity-35 sm:text-[15px]"
                style={{ borderBottom: `1px solid ${line}`, color: ink }}
                onFocus={(e) => (e.currentTarget.style.borderBottomColor = ink)}
                onBlur={(e) => (e.currentTarget.style.borderBottomColor = line)}
              />
            </label>
            <button
              type="submit"
              tabIndex={rating && !done ? 0 : -1}
              disabled={state === "sending"}
              className={`relative mt-5 flex h-12 w-full items-center justify-center overflow-hidden outline-none transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2 ${cap}`}
              style={{ background: ink, color: paper, ["--oc" as string]: ink }}
            >
              {state === "sending" ? "Sending" : "Send"}
              {state === "sending" ? (
                <span className="bf-a absolute bottom-[10px] left-0 h-px w-1/4" style={{ background: paper, animation: "bf-run 1.1s cubic-bezier(.45,0,.55,1) infinite" }} />
              ) : null}
            </button>
          </div>
        </div>
      )}

    </form>
  );
}

/** The heading, set again letter by letter. */
function Letters({ text }: { text: string }) {
  return (
    <span aria-label={text} className="flex flex-wrap">
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="bf-a inline-block whitespace-pre" style={{ animation: `bf-in 460ms ${EASE} ${i * 26}ms both` }}>{ch}</span>
      ))}
    </span>
  );
}
