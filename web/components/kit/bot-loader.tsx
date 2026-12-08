'use client'

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Bot } from "./bot";

/**
 * Bot loader · StackD Kit 14 · editorial
 * A loader where the Bot (Kit 01) does the work you're waiting for, set like a page. Give it the steps of a long
 * task and say what each one is: the Bot reads (its eyes scan line by line), thinks (it looks up and drifts),
 * works (it looks down and chews) or waits. The step's name is set in big thin type, letter by letter, as each
 * one starts; one hairline fills along the whole task with a small square riding its end (exactly, if you pass
 * `progress`; a short run of ink inside the step if not); an index lists the steps with the time each one took,
 * and a clock counts. Done: happy eyes and a DONE stamp with the total time. Error: it frowns, the step is struck
 * out and Retry. Two versions: the card, and an inline row for buttons, toasts and chat rows. White and black.
 * React + Tailwind, no other dependencies (uses the Bot from Kit 01). Respects reduced motion.
 */

export type LoaderStep = {
  label: string;
  /** What the Bot does during this step. Default "wait". */
  activity?: "read" | "think" | "work" | "wait";
};

type Props = {
  steps: LoaderStep[];
  /** The step running now (0-based). Steps before it are done. */
  current: number;
  /** "done" when everything finished, "error" when the current step failed. */
  status?: "loading" | "done" | "error";
  /** 0–1 within the current step, if you know it. Leave it out for a moving run of ink. */
  progress?: number;
  /** Shown instead of the step's name when status is "error". */
  error?: string;
  /** Shown with status "error". */
  onRetry?: () => void;
  /** What it says when done. */
  doneLabel?: string;
  variant?: "card" | "inline";
  /** List the steps under the line (card only). */
  showSteps?: boolean;
  theme?: "light" | "dark";
  /** The Bot's body and eyes (Kit 01). Its colours follow the theme. */
  bot?: Pick<ComponentProps<typeof Bot>, "shape" | "eyes">;
};

const EASE = "cubic-bezier(.25,1,.5,1)"; // quart out
const cap = "text-[11px] uppercase tracking-[0.08em]";
const mono = "font-mono text-[10px] tracking-[0.02em] tabular-nums";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// What the Bot's face does, step by step. Small jumps, not a smooth glide: eyes move in saccades.
function useActivity(activity: LoaderStep["activity"], on: boolean) {
  const [face, setFace] = useState<{ look?: { x: number; y: number }; mouth: number }>({ mouth: 0 });
  useEffect(() => {
    if (!on || reduced()) {
      setFace({ look: on ? { x: 0, y: 0.15 } : undefined, mouth: 0 });
      return;
    }
    let i = 0;
    const tick = () => {
      i++;
      if (activity === "read") {
        // Left to right in four jumps, then back to the start of the next line (three lines)
        const col = i % 5;
        const line = Math.floor(i / 5) % 3;
        setFace({ look: { x: col === 4 ? -0.5 : -0.5 + col * 0.33, y: 0.05 + line * 0.14 + (col === 4 ? 0.14 : 0) }, mouth: 0 });
      } else if (activity === "think") {
        const spots = [{ x: 0.4, y: -0.45 }, { x: 0.25, y: -0.55 }, { x: 0.45, y: -0.35 }, { x: -0.3, y: -0.5 }];
        setFace({ look: spots[i % spots.length], mouth: 0 });
      } else if (activity === "work") {
        setFace({ look: { x: (i % 6 < 3 ? -0.08 : 0.08), y: 0.45 }, mouth: i % 2 ? 0.4 : 0.06 });
      } else {
        setFace({ look: { x: i % 2 ? 0.3 : -0.3, y: 0.05 }, mouth: 0 });
      }
    };
    tick();
    const every = activity === "read" ? 260 : activity === "think" ? 1100 : activity === "work" ? 210 : 900;
    const id = window.setInterval(tick, every);
    return () => window.clearInterval(id);
  }, [activity, on]);
  return face;
}

export function BotLoader({
  steps,
  current,
  status = "loading",
  progress,
  error = "Something went wrong",
  onRetry,
  doneLabel = "Done",
  variant = "card",
  showSteps = true,
  theme = "light",
  bot,
}: Props) {
  const dark = theme === "dark";
  const inline = variant === "inline";
  const n = steps.length;
  const at = Math.min(Math.max(0, current), n - 1);
  const loading = status === "loading";
  const done = status === "done";
  const failed = status === "error";
  const step = steps[at];
  const face = useActivity(step?.activity ?? "wait", loading);

  const ink = dark ? "#F2F0EC" : "#111111";
  const paper = dark ? "#0B0A09" : "#FFFFFF";
  const bad = dark ? "#E88A86" : "#A3261B";
  const line = `color-mix(in srgb, ${ink} 16%, transparent)`;

  // The clock: seconds since this run started (a new run = back to step 0 while loading), and when each step ended
  const [secs, setSecs] = useState(0);
  const started = useRef(Date.now());
  const ends = useRef<number[]>([]);
  const [, redraw] = useState(0);
  useEffect(() => {
    if (current === 0 && loading) {
      started.current = Date.now();
      ends.current = [];
      setSecs(0);
    }
  }, [current, loading]);
  useEffect(() => {
    // the steps before this one just finished: note when
    const t = Math.round((Date.now() - started.current) / 1000);
    for (let i = 0; i < (done ? n : at); i++) if (ends.current[i] === undefined) ends.current[i] = t;
    redraw((r) => r + 1);
  }, [at, done, n]);
  useEffect(() => {
    if (!loading) return;
    const id = window.setInterval(() => setSecs(Math.floor((Date.now() - started.current) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [loading]);
  const took = (i: number) => (ends.current[i] === undefined ? null : ends.current[i] - (i ? ends.current[i - 1] ?? 0 : 0));

  const label = done ? doneLabel : failed ? error : step?.label ?? "";
  // The whole task on one line: steps done, plus how far into this one
  const within = progress === undefined ? 0 : Math.min(1, Math.max(0, progress));
  const p = done ? 1 : (at + (failed ? 0 : within)) / n;

  const css = `
    @keyframes bl-in{from{opacity:0;transform:translateY(.45em)}to{opacity:1;transform:none}}
    @keyframes bl-run{from{transform:translateX(-100%)}to{transform:translateX(300%)}}
    @keyframes bl-stamp{0%{opacity:0;transform:rotate(-9deg) scale(1.7)}55%{opacity:1;transform:rotate(-9deg) scale(.94)}100%{opacity:1;transform:rotate(-9deg) scale(1)}}
    @keyframes bl-blink{0%,100%{opacity:1}50%{opacity:.2}}
    @keyframes bl-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
    @media (prefers-reduced-motion:reduce){.bl-a{animation:none!important;transition:none!important}}
  `;

  // The line: hairline, ink to where the task is, a small square riding its end; no known progress = a run of ink in the step
  const bar = (h: number) => (
    <div aria-hidden className="relative w-full" style={{ height: Math.max(7, h) }}>
      <span className="absolute inset-x-0 top-1/2 h-px" style={{ background: line }} />
      {/* step ticks */}
      {steps.map((_, i) => (i ? <span key={i} className="absolute top-1/2 h-[5px] w-px -translate-y-1/2" style={{ left: `${(i / n) * 100}%`, background: line }} /> : null))}
      <span className="bl-a absolute left-0 top-1/2 h-px w-full origin-left" style={{ background: failed ? bad : ink, transform: `scaleX(${p})`, transition: `transform 640ms ${EASE}` }} />
      {loading && progress === undefined && !reduced() ? (
        <span className="absolute top-1/2 h-px overflow-hidden" style={{ left: `${(at / n) * 100}%`, width: `${100 / n}%` }}>
          <span className="bl-a absolute inset-y-0 left-0 w-1/3" style={{ background: ink, animation: "bl-run 1.3s cubic-bezier(.45,0,.55,1) infinite" }} />
        </span>
      ) : null}
      <span
        className="bl-a absolute top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${p * 100}%`, background: failed ? bad : ink, transition: `left 640ms ${EASE}` }}
      />
    </div>
  );

  const theBot = (size: number) => (
    <div className="bl-a" style={{ animation: failed ? "bl-shake .35s ease-in-out 2" : undefined }}>
      <Bot
        size={size}
        shape={bot?.shape ?? "pill"}
        eyes={bot?.eyes ?? "tall"}
        color={ink}
        eyeColor={paper}
        look={loading ? face.look : done ? { x: 0, y: -0.05 } : { x: 0, y: 0.3 }}
        mouth={loading ? face.mouth : 0}
        mood={failed ? -0.6 : 0}
        happy={done}
        poke={false}
      />
    </div>
  );

  const live = done ? doneLabel : failed ? error : `${step?.label ?? ""} (step ${at + 1} of ${n})`;
  const count = `${String(Math.min(n, done ? n : at + 1)).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;

  if (inline) {
    return (
      <div role="status" aria-live="polite" className="inline-flex h-11 max-w-full items-center gap-3 pl-2 pr-3" style={{ background: paper, color: ink, boxShadow: `inset 0 0 0 1px ${line}` }}>
        <style>{css}</style>
        <span className="sr-only">{live}</span>
        <span aria-hidden className="shrink-0">{theBot(28)}</span>
        <span aria-hidden key={`${label}-${status}`} className={`bl-a min-w-0 max-w-[220px] truncate ${cap}`} style={{ color: failed ? bad : undefined, animation: `bl-in 360ms ${EASE} both` }}>
          {label}
        </span>
        <span aria-hidden className="w-16 shrink-0">{bar(7)}</span>
        <span aria-hidden className={`${mono} shrink-0 opacity-60`}>{done || failed ? count : clockOf(secs)}</span>
        {failed && onRetry ? (
          <button type="button" onClick={onRetry} className={`shrink-0 underline underline-offset-4 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] ${cap}`}>
            Retry
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="relative w-full max-w-[400px] p-7" style={{ background: paper, color: ink }}>
      <style>{css}</style>
      <span className="sr-only">{live}</span>

      {/* The figure, where it is and the clock */}
      <div aria-hidden className="flex items-end gap-5">
        <div className="shrink-0">{theBot(52)}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-2 pb-1">
          <span className={`flex items-baseline justify-between ${cap}`}>
            <span>
              Step <span className={`${mono} normal-case opacity-60`}>{count}</span>
            </span>
            {!done ? <span className={`${mono} opacity-60`}>{clockOf(secs)}</span> : null}
          </span>
          <h2 className="line-clamp-2 pb-0.5 text-[24px] font-light leading-[1.1] tracking-[-0.02em]" style={{ color: failed ? bad : undefined }}>
            <Letters key={`${label}-${status}`} text={label} />
          </h2>
        </div>
      </div>

      {/* Done: a stamp with the total time */}
      {done ? (
        <span
          aria-hidden
          className={`bl-a absolute right-7 top-7 flex flex-col items-center border-[1.5px] px-3 py-2 ${cap} tracking-[0.22em]`}
          style={{ borderColor: ink, animation: "bl-stamp 520ms cubic-bezier(.2,.9,.3,1.2) 200ms both" }}
        >
          Done
          <span className="mt-0.5 font-mono text-[9px] normal-case tracking-[0.04em] opacity-70">{clockOf(ends.current[n - 1] ?? secs)}</span>
        </span>
      ) : null}

      <div className="mt-6">{bar(7)}</div>

      {showSteps ? (
        <ol aria-hidden className="mt-5">
          {steps.map((s, i) => {
            const state = done || i < at ? "done" : i === at ? (failed ? "failed" : "now") : "later";
            const t = took(i);
            return (
              <li
                key={i}
                className="flex items-baseline gap-4 py-2.5 text-[13px]"
                style={{ borderTop: `1px solid ${line}`, opacity: state === "later" ? 0.35 : 1, transition: `opacity 320ms ${EASE}` }}
              >
                <span className={`${mono} w-5 shrink-0 opacity-60`}>{String(i + 1).padStart(2, "0")}</span>
                <span
                  className="min-w-0 flex-1 truncate"
                  style={{ color: state === "failed" ? bad : undefined, textDecoration: state === "failed" ? "line-through" : undefined }}
                >
                  {s.label}
                </span>
                <span className={`${mono} shrink-0`} style={{ color: state === "failed" ? bad : undefined, opacity: state === "failed" ? 1 : 0.6 }}>
                  {state === "done" ? (t === null ? "✓" : clockOf(Math.max(0, t))) : state === "now" ? (
                    <span className="bl-a" style={{ animation: "bl-blink 1.2s ease-in-out infinite" }}>Now</span>
                  ) : state === "failed" ? "Failed" : "—"}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}

      {failed && onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={`mt-5 flex h-12 w-full items-center justify-center outline-none transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2 ${cap}`}
          style={{ background: ink, color: paper, ["--oc" as string]: ink }}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

/** The step's name, set letter by letter; it wraps between words, never inside one. */
function Letters({ text }: { text: string }) {
  let n = 0;
  return (
    <span aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {word.split("").map((ch) => {
            const i = n++;
            return <span key={i} aria-hidden className="bl-a inline-block" style={{ animation: `bl-in 460ms ${EASE} ${i * 22}ms both` }}>{ch}</span>;
          })}
          {w < text.split(" ").length - 1 ? <span aria-hidden>&nbsp;</span> : null}
        </span>
      ))}
    </span>
  );
}
