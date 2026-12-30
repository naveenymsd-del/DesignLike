"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { PosterProps } from "../types";

/**
 * Ticker headline hero: a dark hero whose first word sits in a split-flap (Solari) board.
 * Each cell is a real flap mechanism: a static top and bottom half, an upper flap that falls
 * from the hinge and a lower flap that lands with a small bounce. Cells step through the drum
 * in order, so a change ripples through the letters with slightly uneven timing, and the
 * metric row below flips its figures in step.
 *
 * Motion rules: on the stage it loops with a Pause motion button; in a gallery card it flips
 * once when it scrolls into view and keeps going only while the card is hovered or focused.
 * It stops off-screen and when the tab is hidden. Reduced motion shows the first word and a
 * static list of the others; nothing moves.
 */

const serif = "var(--font-fraunces), Georgia, serif";
const sans = "var(--font-geist), system-ui, sans-serif";

const C = {
  page: "#0e0d0c",
  ivory: "#efe8dc",
  muted: "#a39b8e",
  quiet: "#7d766b",
  rule: "#2a2825",
  glyph: "#f3ecdf",
};

const WORD_CELLS = 6;
const VALUE_CELLS = 5;
const WORD_DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const VALUE_DRUM = " +0123456789.,%";
const DWELL_MS = 2600;
const STEP_MS = 78;

interface Metric {
  label: string;
  value: string;
  unit: string;
}

interface Departure {
  word: string;
  colour: string;
  metrics: [Metric, Metric, Metric];
}

/** Sample copy for a fictional product, Relay. Plain design content, not real figures. */
const BOARD: Departure[] = [
  {
    word: "SHIP",
    colour: "#e8a33d",
    metrics: [
      { label: "Releases this week", value: "1,284", unit: "" },
      { label: "Median review", value: "11", unit: "min" },
      { label: "Rolled back", value: "3", unit: "" },
    ],
  },
  {
    word: "TEST",
    colour: "#6fb7a8",
    metrics: [
      { label: "Suites passing", value: "99.2%", unit: "" },
      { label: "Median run", value: "4.2", unit: "min" },
      { label: "Flaky tests", value: "7", unit: "" },
    ],
  },
  {
    word: "PRICE",
    colour: "#e07a5f",
    metrics: [
      { label: "Plans in test", value: "12", unit: "" },
      { label: "Checkout lift", value: "+6.1%", unit: "" },
      { label: "Refund rate", value: "0.8%", unit: "" },
    ],
  },
  {
    word: "LAUNCH",
    colour: "#8db3e2",
    metrics: [
      { label: "Regions live", value: "9", unit: "" },
      { label: "Flags switched on", value: "46", unit: "" },
      { label: "Error budget left", value: "98.7%", unit: "" },
    ],
  },
];

const title = (w: string) => w.charAt(0) + w.slice(1).toLowerCase();
const padWord = (w: string) => w.padEnd(WORD_CELLS, " ");
const padValue = (v: string) => v.padStart(VALUE_CELLS, " ");

/* ------------------------------------------------------------------ flap mechanics */

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

interface CellParts {
  top: HTMLElement;
  bottom: HTMLElement;
  flapTop: HTMLElement;
  flapBottom: HTMLElement;
}

function partsOf(cell: HTMLElement): CellParts | null {
  const q = (p: string) => cell.querySelector<HTMLElement>(`[data-part="${p}"]`);
  const top = q("top");
  const bottom = q("bottom");
  const flapTop = q("flap-top");
  const flapBottom = q("flap-bottom");
  return top && bottom && flapTop && flapBottom ? { top, bottom, flapTop, flapBottom } : null;
}

function setGlyph(half: HTMLElement, ch: string) {
  const g = half.querySelector<HTMLElement>("[data-glyph]");
  if (g) g.textContent = ch === " " ? "\u00a0" : ch;
}

function shade(half: HTMLElement) {
  return half.querySelector<HTMLElement>("[data-shade]");
}

/** One flap: the upper leaf falls from the hinge, then the lower leaf lands (with a bounce on the last one). */
async function flap(p: CellParts, from: string, to: string, ms: number, last: boolean) {
  setGlyph(p.top, to);
  setGlyph(p.flapTop, from);
  setGlyph(p.flapBottom, to);
  setGlyph(p.bottom, from);
  p.flapTop.style.visibility = "visible";

  const fall = ms * 0.45;
  const leafTop = p.flapTop.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], {
    duration: fall,
    easing: "cubic-bezier(0.55, 0, 0.9, 0.45)",
    fill: "forwards",
  });
  shade(p.flapTop)?.animate([{ opacity: 0 }, { opacity: 0.75 }], { duration: fall, easing: "ease-in", fill: "forwards" });
  shade(p.top)?.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: ms * 0.8, easing: "ease-out" });
  shade(p.bottom)?.animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.55 }, { opacity: 0 }], { duration: ms });
  await leafTop.finished;

  p.flapTop.style.visibility = "hidden";
  p.flapBottom.style.visibility = "visible";
  const land = last ? ms * 1.4 : ms - fall;
  const keys: Keyframe[] = last
    ? [
        { transform: "rotateX(90deg)", easing: "cubic-bezier(0.5, 0, 1, 0.6)" },
        { transform: "rotateX(0deg)", offset: 0.5, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        { transform: "rotateX(13deg)", offset: 0.72, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" },
        { transform: "rotateX(0deg)", offset: 0.88, easing: "ease-out" },
        { transform: "rotateX(3deg)", offset: 0.94 },
        { transform: "rotateX(0deg)" },
      ]
    : [{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }];
  const leafBottom = p.flapBottom.animate(keys, {
    duration: land,
    easing: last ? "linear" : "cubic-bezier(0.5, 0, 1, 0.6)",
    fill: "forwards",
  });
  shade(p.flapBottom)?.animate([{ opacity: 0.7 }, { opacity: 0, offset: last ? 0.5 : 1 }, { opacity: 0 }], {
    duration: land,
    fill: "forwards",
  });
  await leafBottom.finished;

  setGlyph(p.bottom, to);
  setGlyph(p.flapTop, to);
  p.flapBottom.style.visibility = "hidden";
  for (const el of [p.flapTop, p.flapBottom, shade(p.flapTop), shade(p.flapBottom)]) el?.getAnimations().forEach((a) => a.cancel());
}

/** Steps a cell through its drum, in order, until it shows `target`. */
async function flipCell(cell: HTMLElement, target: string, drum: string, delay: number, alive: () => boolean) {
  const p = partsOf(cell);
  if (!p) return;
  await wait(delay);
  let i = Math.max(0, drum.indexOf(cell.dataset.char ?? " "));
  const goal = drum.indexOf(target);
  if (goal < 0) return;
  while (i !== goal) {
    if (!alive()) return;
    const next = (i + 1) % drum.length;
    const jitter = 0.82 + Math.random() * 0.36;
    await flap(p, drum[i], drum[next], STEP_MS * jitter, next === goal);
    i = next;
    cell.dataset.char = drum[i];
  }
}

/* ------------------------------------------------------------------ presentational parts */

function Half({ part, glyph, hidden = false }: { part: "top" | "bottom" | "flap-top" | "flap-bottom"; glyph: string; hidden?: boolean }) {
  const upper = part === "top" || part === "flap-top";
  const style: CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    top: upper ? 0 : "50%",
    height: "50%",
    overflow: "hidden",
    borderRadius: upper ? "0.07em 0.07em 0 0" : "0 0 0.07em 0.07em",
    background: upper
      ? "linear-gradient(180deg, #312e2b 0%, #272523 55%, #1f1d1b 100%)"
      : "linear-gradient(180deg, #1a1817 0%, #1c1a19 30%, #141312 100%)",
    boxShadow: upper
      ? "inset 0 0.018em 0 rgba(255,255,255,0.09), inset 0.02em 0 0 rgba(255,255,255,0.025), inset -0.02em 0 0 rgba(0,0,0,0.35)"
      : "inset 0 -0.025em 0 rgba(0,0,0,0.65), inset 0.02em 0 0 rgba(255,255,255,0.02), inset -0.02em 0 0 rgba(0,0,0,0.4)",
    transformOrigin: upper ? "50% 100%" : "50% 0%",
    backfaceVisibility: "hidden",
    visibility: hidden ? "hidden" : "visible",
    zIndex: part.startsWith("flap") ? 2 : 1,
  };
  return (
    <span data-part={part} style={style}>
      <span
        data-glyph
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: upper ? 0 : "-100%",
          height: "200%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: sans,
          fontWeight: 600,
          fontSize: "0.76em",
          letterSpacing: "-0.01em",
          lineHeight: 1,
          color: C.glyph,
          opacity: upper ? 1 : 0.93,
          textShadow: "0 0.015em 0.02em rgba(0,0,0,0.55)",
        }}
      >
        {glyph}
      </span>
      <span
        data-shade
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          background: upper ? "linear-gradient(180deg, rgba(0,0,0,0.9), rgba(0,0,0,0.55))" : "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.9))",
        }}
      />
    </span>
  );
}

function FlapCell({ char, group, w, h }: { char: string; group: string; w: string; h: string }) {
  const glyph = char === " " ? "\u00a0" : char;
  return (
    <span data-flap={group} data-char={char} className="relative inline-block shrink-0" style={{ width: w, height: h, fontSize: h, perspective: "3em" }}>
      <Half part="top" glyph={glyph} />
      <Half part="bottom" glyph={glyph} />
      <Half part="flap-top" glyph={glyph} hidden />
      <Half part="flap-bottom" glyph={glyph} hidden />
      {/* hinge gap and the two axle pins */}
      <span className="absolute inset-x-0" style={{ top: "calc(50% - 0.012em)", height: "0.024em", background: "#050505", zIndex: 3 }} />
      <span className="absolute inset-x-0" style={{ top: "calc(50% + 0.012em)", height: "0.01em", background: "rgba(255,255,255,0.05)", zIndex: 3 }} />
      <span className="absolute" style={{ left: "-0.035em", top: "calc(50% - 0.07em)", width: "0.05em", height: "0.14em", borderRadius: "0.02em", background: "#1f1d1b", boxShadow: "inset 0 0.01em 0 rgba(255,255,255,0.08)", zIndex: 4 }} />
      <span className="absolute" style={{ right: "-0.035em", top: "calc(50% - 0.07em)", width: "0.05em", height: "0.14em", borderRadius: "0.02em", background: "#1f1d1b", boxShadow: "inset 0 0.01em 0 rgba(255,255,255,0.08)", zIndex: 4 }} />
    </span>
  );
}

function Housing({ children, pad, gap, radius, colour }: { children: ReactNode; pad: string; gap: string; radius: string; colour?: string }) {
  return (
    <span
      className="relative inline-flex items-center"
      style={{
        padding: pad,
        paddingLeft: colour ? `calc(${pad} * 2.6)` : pad,
        gap,
        borderRadius: radius,
        background: "linear-gradient(180deg, #0b0a0a, #050505)",
        boxShadow: `inset 0 0.25cqw 0.7cqw rgba(0,0,0,0.9), inset 0 0 0 1px rgba(255,255,255,0.045), 0 0.1cqw 0 rgba(255,255,255,0.05), 0 2.2cqw 4cqw -1.2cqw rgba(0,0,0,0.85)`,
      }}
    >
      {colour && (
        <span
          data-route
          className="absolute"
          style={{ left: pad, top: pad, bottom: pad, width: `calc(${pad} * 0.9)`, borderRadius: "0.2cqw", background: colour, transition: "background-color 700ms ease", boxShadow: "inset 0 0.1cqw 0 rgba(255,255,255,0.25)" }}
        />
      )}
      {children}
      {/* the acrylic cover the board sits behind: one soft diagonal sheen */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{ borderRadius: radius, zIndex: 5, background: "linear-gradient(105deg, transparent 18%, rgba(255,248,235,0.055) 30%, transparent 44%, transparent 70%, rgba(255,248,235,0.03) 78%, transparent 86%)" }}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ poster */

export default function TickerHeadlineHeroPoster({ className }: PosterProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const controlRef = useRef<{ wake: (ms: number) => void; sleep: () => void } | null>(null);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const card = root.closest(".tile-frame") !== null;
    const article = root.closest("article");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dead = false;
    let visible = false;
    let hovered = false;
    let introDone = false;
    let busy = false;
    let timer = 0;
    let index = 0;

    const shouldRun = () => !dead && visible && !document.hidden && !pausedRef.current && !reduce.matches && (!card || hovered || !introDone);

    const show = async (i: number) => {
      const next = BOARD[i];
      setActive(i);
      const labels = root.querySelectorAll<HTMLElement>("[data-label]");
      labels.forEach((l) => l.animate([{ opacity: 1 }, { opacity: 0.15 }], { duration: 220, easing: "ease-out", fill: "forwards" }));
      const alive = () => !dead;
      const jobs: Promise<void>[] = [];
      const word = padWord(next.word);
      root.querySelectorAll<HTMLElement>('[data-flap="word"]').forEach((cell, c) => {
        jobs.push(flipCell(cell, word[c], WORD_DRUM, c * 45 + Math.random() * 40, alive));
      });
      next.metrics.forEach((m, r) => {
        const v = padValue(m.value);
        root.querySelectorAll<HTMLElement>(`[data-flap="m${r}"]`).forEach((cell, c) => {
          jobs.push(flipCell(cell, v[c], VALUE_DRUM, 160 + r * 90 + c * 35 + Math.random() * 40, alive));
        });
      });
      await Promise.all(jobs);
      if (dead) return;
      setShown(i);
      labels.forEach((l) => l.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 380, easing: "ease-out", fill: "forwards" }));
    };

    const tick = async () => {
      if (busy || !shouldRun()) return;
      busy = true;
      index = (index + 1) % BOARD.length;
      await show(index);
      busy = false;
      introDone = true;
      wake(DWELL_MS);
    };

    function wake(ms: number) {
      if (busy || timer || !shouldRun()) return;
      timer = window.setTimeout(() => {
        timer = 0;
        void tick();
      }, ms);
    }
    const sleep = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    controlRef.current = { wake, sleep };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake(card ? 700 : 1400);
        else sleep();
      },
      { threshold: 0.35 },
    );
    io.observe(root);

    const onVisibility = () => (document.hidden ? sleep() : wake(DWELL_MS / 2));
    const onMotion = () => (reduce.matches ? sleep() : wake(DWELL_MS / 2));
    const onEnter = () => {
      hovered = true;
      wake(250);
    };
    const onLeave = () => {
      hovered = false;
      sleep();
    };
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onMotion);
    if (card && article) {
      article.addEventListener("pointerenter", onEnter);
      article.addEventListener("pointerleave", onLeave);
      article.addEventListener("focusin", onEnter);
      article.addEventListener("focusout", onLeave);
    }

    return () => {
      dead = true;
      sleep();
      io.disconnect();
      controlRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotion);
      if (article) {
        article.removeEventListener("pointerenter", onEnter);
        article.removeEventListener("pointerleave", onLeave);
        article.removeEventListener("focusin", onEnter);
        article.removeEventListener("focusout", onLeave);
      }
    };
  }, []);

  const togglePause = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (next) controlRef.current?.sleep();
    else controlRef.current?.wake(500);
  };

  const now = BOARD[active];
  const first = BOARD[0];
  const others = BOARD.slice(1).map((d) => title(d.word).toLowerCase());
  const wordCell = { w: "5.35cqw", h: "7.7cqw" };
  const valueCell = { w: "1.95cqw", h: "2.9cqw" };

  return (
    <div
      ref={rootRef}
      className={`${className ?? ""} overflow-hidden`}
      style={{
        containerType: "size",
        background: `radial-gradient(70% 60% at 18% -8%, rgba(255, 214, 160, 0.10), transparent 70%), radial-gradient(60% 50% at 95% 110%, rgba(141, 179, 226, 0.05), transparent 70%), ${C.page}`,
        color: C.ivory,
        fontFamily: sans,
      }}
    >
      <p className="sr-only">
        Sample hero for a fictional product, Relay. Headline: {title(first.word)} it on Friday. Everyone reads one board. The first word sits in a split-flap
        board that flips through {BOARD.map((d) => title(d.word)).join(", ")}, and the row of figures below changes with it.
      </p>

      <div aria-hidden className="absolute inset-0 flex flex-col" style={{ padding: "4.2cqw 6cqw 0" }}>
        {/* top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: "0.9cqw" }}>
            <span className="relative inline-flex" style={{ gap: "0.15cqw", padding: "0.25cqw", borderRadius: "0.4cqw", background: "#060606", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }}>
              <FlapCell char="R" group="logo" w="1.55cqw" h="2.2cqw" />
            </span>
            <span style={{ fontFamily: serif, fontWeight: 600, fontSize: "2cqw", letterSpacing: "-0.02em" }}>Relay</span>
          </div>
          <div className="flex items-center" style={{ gap: "2.6cqw", fontSize: "1.2cqw", color: C.muted }}>
            <span>Product</span>
            <span>Changelog</span>
            <span>Pricing</span>
            <span style={{ color: C.ivory, padding: "0.55cqw 1.3cqw", borderRadius: 999, boxShadow: `inset 0 0 0 1px ${C.rule}` }}>Sign in</span>
          </div>
        </div>

        {/* headline */}
        <div style={{ marginTop: "6.4cqw", fontFamily: serif, fontSize: "7.6cqw", lineHeight: 1.02, letterSpacing: "-0.035em", fontVariationSettings: '"opsz" 144, "SOFT" 30' }}>
          <div className="flex items-center" style={{ gap: "2.2cqw" }}>
            <Housing pad="0.55cqw" gap="0.34cqw" radius="0.8cqw" colour={now.colour}>
              {padWord(first.word)
                .split("")
                .map((ch, i) => (
                  <FlapCell key={i} char={ch} group="word" w={wordCell.w} h={wordCell.h} />
                ))}
            </Housing>
            <span style={{ fontWeight: 400, transform: "translateY(-0.04em)" }}>it on Friday.</span>
          </div>
          <div style={{ marginTop: "0.9cqw", fontStyle: "italic", fontWeight: 300, color: C.muted }}>Everyone reads one board.</div>
        </div>

        <p className="invisible motion-reduce:visible" style={{ marginTop: "1.4cqw", fontSize: "1.45cqw", color: C.muted }}>
          Also on the board: {others.join(", ")}.
        </p>

        {/* lead and actions */}
        <div className="flex items-end justify-between" style={{ marginTop: "1.6cqw", gap: "4cqw" }}>
          <p style={{ maxWidth: "40cqw", fontSize: "1.5cqw", lineHeight: 1.55, color: C.muted }}>
            Relay puts every release, test run and price change on one live board, so product, support and sales know what is leaving, and when.
          </p>
          <div className="flex shrink-0 items-center" style={{ gap: "1cqw", fontSize: "1.3cqw", fontWeight: 500 }}>
            <span style={{ padding: "1.05cqw 2cqw", borderRadius: 999, background: C.ivory, color: "#16130f", boxShadow: "0 0.6cqw 1.6cqw -0.6cqw rgba(0,0,0,0.8), inset 0 -0.12cqw 0 rgba(0,0,0,0.12)" }}>
              Open the board
            </span>
            <span style={{ padding: "1.05cqw 2cqw", borderRadius: 999, boxShadow: `inset 0 0 0 1px ${C.rule}`, color: C.ivory }}>See Friday&rsquo;s release</span>
          </div>
        </div>

        {/* metric row: a second, smaller board that flips in step */}
        <div className="mt-auto flex items-center" style={{ borderTop: `1px solid ${C.rule}`, padding: "2cqw 0 2.4cqw", gap: "4.4cqw" }}>
          {first.metrics.map((m, r) => (
            <div key={r} className="flex flex-col" style={{ gap: "0.8cqw" }}>
              <span data-label style={{ fontSize: "1.1cqw", color: C.quiet }}>
                {BOARD[shown].metrics[r].label}
              </span>
              <span className="flex items-end" style={{ gap: "0.6cqw" }}>
                <Housing pad="0.28cqw" gap="0.16cqw" radius="0.45cqw">
                  {padValue(m.value)
                    .split("")
                    .map((ch, i) => (
                      <FlapCell key={i} char={ch} group={`m${r}`} w={valueCell.w} h={valueCell.h} />
                    ))}
                </Housing>
                <span data-label style={{ fontSize: "1.15cqw", color: C.muted, minWidth: "2.4cqw", paddingBottom: "0.35cqw" }}>
                  {BOARD[shown].metrics[r].unit}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* grain */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="ticker-hero-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ticker-hero-grain)" />
      </svg>

      <button
        type="button"
        onClick={togglePause}
        className="absolute z-10 inline-flex items-center motion-reduce:hidden [.tile-frame_&]:hidden"
        style={{ right: "6cqw", bottom: "2.6cqw", minHeight: 24, minWidth: 24, justifyContent: "center", gap: "max(5px, 0.7cqw)", padding: "max(3px, 0.75cqw) max(9px, 1.4cqw)", fontSize: "max(11px, 1.15cqw)", lineHeight: 1.2, color: C.ivory, background: "rgba(239,232,220,0.06)", border: `1px solid ${C.rule}`, borderRadius: 999 }}
      >
        <span aria-hidden className="inline-flex" style={{ gap: "0.25em" }}>
          {paused ? (
            <span style={{ width: 0, height: 0, borderTop: "0.42em solid transparent", borderBottom: "0.42em solid transparent", borderLeft: "0.68em solid currentColor" }} />
          ) : (
            <>
              <span style={{ width: "0.22em", height: "0.8em", background: "currentColor", borderRadius: 1 }} />
              <span style={{ width: "0.22em", height: "0.8em", background: "currentColor", borderRadius: 1 }} />
            </>
          )}
        </span>
        {/* on a narrow stage the poster is small, so the button keeps its name but shows only the icon */}
        <span className="@max-[520px]:sr-only">{paused ? "Play motion" : "Pause motion"}</span>
      </button>
    </div>
  );
}
