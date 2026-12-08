'use client'

import { useEffect, useId, useRef, useState } from "react";
import { Bot, type BotShape } from "./bot";

/**
 * Label maker · StackD Kit 31 · editorial
 * A tag input that works like a label printer in a clothing shop. A thin ruled machine with the Bot standing beside it;
 * type and every letter is printed onto the strip coming out of its slot (the machine gives a small kerchunk and the
 * Bot blinks). Backspace pulls the last letter back in. Press Enter (or Cut) and the strip is cut: it drops and
 * hangs on the rail below as a hang tag on a thread, with its number, and swings a little before it settles.
 * Click a tag to cut its thread: it falls away.
 * One real text input underneath, so typing, paste, mobile keyboards and screen readers work.
 * React + Tailwind and the StackD Bot, no other libraries. Respects reduced motion.
 */

type Props = {
  /** The labels already on the rail. */
  defaultLabels?: string[];
  /** Called with a new label when it's cut, and with the label when one is taken off. */
  onAdd?: (label: string) => void;
  onRemove?: (label: string) => void;
  /** Longest label, in letters. Default: as many as fit. */
  maxLength?: number;
  width?: number;
  /** "light": ink on white (default). "dark": light ink on black. */
  theme?: "light" | "dark";
  bot?: BotShape;
  /** What a screen reader calls the input. */
  label?: string;
};

const MACHINE = { w: 140, h: 52 };
const BOT = 44; // standing beside it, on the right
const STRIP_H = 30;
const TOP = 0;
const LETTER = 11; // px a letter takes on the strip
const EASE = "cubic-bezier(.25,1,.5,1)"; // quart out
const cap = "text-[11px] uppercase tracking-[0.08em]";
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The letters the printer has; anything else is left out
const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9 &!?.,:'\-+#@/]/g, "");

export function LabelMaker({
  defaultLabels = ["DESIGN", "REACT", "STACKD"],
  onAdd,
  onRemove,
  maxLength,
  width = 560,
  theme = "light",
  bot = "hexagon",
  label = "New label",
}: Props) {
  const dark = theme === "dark";
  const ink = dark ? "#F2F0EC" : "#111111";
  const paper = dark ? "#0B0A09" : "#FFFFFF";
  const line = `color-mix(in srgb, ${ink} 16%, transparent)`;
  const help = `lm-${useId().replace(/:/g, "")}`;
  const fit = Math.floor((width - MACHINE.w - BOT - 60) / LETTER);
  const max = Math.min(maxLength ?? fit, fit);

  const [text, setText] = useState("");
  const [labels, setLabels] = useState(defaultLabels.map((t, i) => ({ id: i, text: t, fresh: false })));
  const [focused, setFocused] = useState(false);
  const [blink, setBlink] = useState(false);
  const [cutting, setCutting] = useState<string | null>(null);
  const [falling, setFalling] = useState<number[]>([]);
  const nextId = useRef(defaultLabels.length);
  const input = useRef<HTMLInputElement>(null);
  const machine = useRef<HTMLDivElement>(null);
  const still = calm();

  // The kerchunk: the machine dips, the Bot blinks
  const punch = () => {
    if (!still) machine.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(1.5px)" }, { transform: "translateY(0)" }], { duration: 110, easing: "ease-out" });
    setBlink(true);
    setTimeout(() => setBlink(false), 130);
  };

  const change = (raw: string) => {
    const next = clean(raw).slice(0, max);
    if (next === text) return;
    if (next.length > text.length) punch();
    setText(next);
  };

  const cut = () => {
    const t = text.trim();
    if (!t || cutting) return;
    setCutting(t);
    setText("");
    setTimeout(() => {
      setLabels((ls) => [...ls, { id: nextId.current++, text: t, fresh: true }]);
      setCutting(null);
      onAdd?.(t);
    }, still ? 0 : 380);
  };

  const remove = (id: number, t: string) => {
    if (falling.includes(id)) return;
    setFalling((p) => [...p, id]);
    setTimeout(() => {
      setLabels((ls) => ls.filter((l) => l.id !== id));
      setFalling((p) => p.filter((x) => x !== id));
      onRemove?.(t);
    }, still ? 0 : 460);
  };

  // Keep the caret at the end: one input stands in for the strip
  useEffect(() => {
    const el = input.current;
    if (el && focused) el.setSelectionRange(el.value.length, el.value.length);
  }, [text, focused]);

  return (
    <div className="relative select-none" style={{ width, color: ink }}>
      <style>{`
        @keyframes lm-feed{from{transform:translateX(${LETTER}px)}to{transform:none}}
        @keyframes lm-print{0%{opacity:0;filter:blur(2px)}100%{opacity:1;filter:none}}
        @keyframes lm-cut{0%{transform:none;opacity:1}100%{transform:translateY(56px);opacity:0}}
        @keyframes lm-hang{0%{opacity:0;transform:translateY(-18px) rotate(0)}30%{opacity:1;transform:translateY(0) rotate(7deg)}52%{transform:rotate(-4.5deg)}70%{transform:rotate(2.5deg)}85%{transform:rotate(-1deg)}100%{transform:rotate(0)}}
        @keyframes lm-fall{0%{transform:none;opacity:1}100%{transform:translateY(46px) rotate(14deg);opacity:0}}
        @keyframes lm-snap{to{transform:scaleY(0)}}
        @keyframes lm-caret{0%,100%{opacity:1}50%{opacity:0}}
        @media (prefers-reduced-motion:reduce){[data-lm] *{animation:none!important}}
      `}</style>

      {/* The strip and the machine, centred: the strip grows out of the machine's left side */}
      <div data-lm className="relative flex items-start justify-center" style={{ minHeight: TOP + MACHINE.h, marginBottom: 28 }}>
        <input
          ref={input}
          value={text}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              cut();
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-label={label}
          aria-describedby={help}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={max * 2}
          // Over the whole row, under the machine (so Cut stays clickable)
          className="absolute inset-0 z-0 cursor-text bg-transparent text-transparent caret-transparent outline-none"
          style={{ fontSize: 16 }}
        />
        <span id={help} className="sr-only">
          Type a label and press Enter to cut it.
        </span>

        {/* The strip (or, before anything is typed, where to type) */}
        <div className="pointer-events-none relative z-[1] flex items-center" style={{ marginTop: TOP + MACHINE.h / 2 - STRIP_H / 2, height: STRIP_H }}>
          {text || cutting ? (
            <div
              key={cutting ? `cut-${cutting}` : text.length}
              className="flex h-full items-center pl-3 pr-2 font-mono text-[13px] tracking-[0.12em]"
              style={{
                background: paper,
                boxShadow: `inset 1px 0 0 ${ink}, inset 0 1px 0 ${ink}, inset 0 -1px 0 ${ink}`,
                whiteSpace: "pre",
                animation: cutting ? `lm-cut .38s cubic-bezier(.5,0,.6,1) forwards` : text ? "lm-feed .14s ease-out" : undefined,
              }}
            >
              {(cutting ?? text).split("").map((ch, i, all) => (
                <span key={i} className="inline-block" style={{ animation: !cutting && i === all.length - 1 ? "lm-print .2s ease-out" : undefined }}>
                  {ch === " " ? " " : ch}
                </span>
              ))}
            </div>
          ) : (
            <div aria-hidden className={`flex items-center gap-2 pr-4 ${cap}`} style={{ opacity: focused ? 0.8 : 0.45 }}>
              {focused ? <span className="inline-block h-[14px] w-px" style={{ background: ink, animation: "lm-caret 1s steps(1) infinite" }} /> : null}
              <span className="whitespace-nowrap">{focused ? "Type, then Enter" : "Click to type"}</span>
            </div>
          )}
        </div>

        {/* The machine: a thin ruled box with the Bot sitting on top. Clicks go through to the input, except on Cut */}
        <div className="pointer-events-none relative z-[2] shrink-0" style={{ paddingTop: TOP }}>
          <div ref={machine} className="relative" style={{ width: MACHINE.w, height: MACHINE.h, background: paper, boxShadow: `inset 0 0 0 1px ${ink}` }}>
            {/* The slot the strip comes out of */}
            <div className="absolute" style={{ left: 6, top: MACHINE.h / 2 - 10, width: 1, height: 20, background: ink }} />
            <span className="absolute left-[16px] top-1/2 -translate-y-1/2 font-mono text-[10px] tabular-nums tracking-[0.02em] opacity-60" aria-hidden>
              {String(text.length).padStart(2, "0")}/{String(max).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={cut}
              disabled={!text.trim()}
              className={`pointer-events-auto absolute right-[7px] top-1/2 h-[38px] -translate-y-1/2 px-4 outline-none transition-opacity focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2 disabled:opacity-25 ${cap}`}
              style={{ background: ink, color: paper, ["--oc" as string]: ink }}
            >
              Cut
            </button>
          </div>
        </div>
        {/* The Bot stands beside the machine, watching the strip come out */}
        <div className="pointer-events-none relative z-[2] ml-2 flex shrink-0 items-end" style={{ height: MACHINE.h }}>
          <Bot size={BOT} shape={bot} eyes="tall" color={ink} eyeColor={paper} look={{ x: -0.7, y: 0.15 }} happy={blink || !!cutting} poke={false} />
        </div>
      </div>

      {/* The rail: each tag hangs from it on a thread */}
      <ul className="m-0 flex list-none flex-wrap justify-center gap-y-6 p-0" aria-label="Labels">
        {labels.map((l, i) => {
          const gone = falling.includes(l.id);
          return (
            <li key={l.id} className="flex flex-col items-center px-3" style={{ borderTop: `1px solid ${ink}` }}>
              {/* the thread; it snaps when the tag is taken off */}
              <span className="block h-3 w-px origin-top" style={{ background: ink, animation: gone ? "lm-snap .12s ease-in forwards" : undefined }} />
              <button
                type="button"
                onClick={() => remove(l.id, l.text)}
                aria-label={`${l.text}, remove`}
                className="relative flex origin-top flex-col items-center gap-1 px-3.5 pb-2 pt-4 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:[outline-color:var(--oc)] focus-visible:outline-offset-2"
                style={{
                  background: paper,
                  boxShadow: `inset 0 0 0 1px ${ink}`,
                  ["--oc" as string]: ink,
                  animation: gone ? "lm-fall .46s cubic-bezier(.5,0,.75,0) forwards" : l.fresh ? `lm-hang 1.3s ${EASE}` : undefined,
                }}
              >
                {/* the punched hole the thread goes through */}
                <span aria-hidden className="absolute left-1/2 top-[5px] h-[6px] w-[6px] -translate-x-1/2 rounded-full" style={{ boxShadow: `inset 0 0 0 1px ${ink}` }} />
                <span className="whitespace-pre text-[12px] uppercase tracking-[0.1em]">{l.text}</span>
                <span aria-hidden className="font-mono text-[9px] tracking-[0.04em] opacity-50">Nº {String(i + 1).padStart(2, "0")}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!labels.length ? <p className={`text-center ${cap}`} style={{ color: line }}>The rail is empty</p> : null}
    </div>
  );
}
