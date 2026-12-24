import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

const DEFAULT_PHRASES = "Dear Ines,|The plums were perfect.|Back on Thursday with the keys.";

const controls: ControlDef[] = [
  { name: "phrases", label: "Lines (separate with |)", type: "text", default: DEFAULT_PHRASES, maxLength: 160 },
  { name: "color", label: "Ribbon ink", type: "color", default: "#25252d" },
  { name: "card", label: "Index card", type: "color", default: "#f6f0e2" },
  { name: "speed", label: "Typing speed", type: "range", min: 4, max: 24, step: 1, default: 11, unit: "keys/s" },
  { name: "hold", label: "Pause after a line", type: "range", min: 300, max: 4000, step: 100, default: 1400, unit: "ms" },
  { name: "columns", label: "Line length", type: "range", min: 14, max: 36, step: 1, default: 22, unit: "characters" },
  { name: "grid", label: "Graph-ruled card", type: "toggle", default: true },
];

export function tgPhrases(raw: string): string[] {
  const list = raw
    .split("|")
    .map((p) => p.trim())
    .filter(Boolean);
  return list.length ? list.slice(0, 6) : ["Dear Ines,"];
}

export const TG_FONT_HREF = "https://fonts.googleapis.com/css2?family=Special+Elite&display=swap";
export const TG_FONT = `"Special Elite", "American Typewriter", "Courier Prime", "Courier New", monospace`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .24  0 0 0 0 .16  0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Vars on .tw-root: --ink, --card, --cols, --tw-font. The engine sets --fs, --cw (cell width) and --lh (line height) in px. */
export const TG_CSS = `.tw-root { position: relative; overflow: hidden; isolation: isolate; container-type: size; --bail: 76%;
  background: radial-gradient(60% 90% at 30% 0%, rgba(255,255,255,.4), transparent 70%), linear-gradient(180deg, #86a596 0%, #b3cabd 52%, #9cb8a9 74%, #7e9c8d 100%); }
.tw-root::before { content: ""; position: absolute; left: 0; right: 0; top: 58%; height: 2.2cqh; background: linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0)); pointer-events: none; }
.tw-root::after { content: ""; position: absolute; inset: 0; z-index: 8; pointer-events: none;
  background: radial-gradient(120% 95% at 50% 40%, transparent 55%, rgba(24, 40, 32, .34)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .85; }
.tw-paper { position: absolute; left: 0; right: 0; top: 0; height: var(--bail); overflow: hidden; }
.tw-card { position: absolute; left: 0; top: 0; width: calc((var(--cols) + 4) * var(--cw)); height: calc(var(--lh) * 13); will-change: transform;
  background-color: var(--card); border-radius: 2px;
  background-image: linear-gradient(180deg, transparent calc(var(--lh) * .9), rgba(196, 64, 52, .55) calc(var(--lh) * .9), rgba(196, 64, 52, .55) calc(var(--lh) * .9 + 1.5px), transparent calc(var(--lh) * .9 + 1.5px)),
    linear-gradient(180deg, transparent calc(var(--lh) - 1px), rgba(64, 110, 168, .26) calc(var(--lh) - 1px));
  background-size: 100% 100%, 100% var(--lh); background-position: 0 0, 0 calc(var(--lh) * 1.2);
  box-shadow: 0 1px 2px rgba(40, 28, 16, .25), 0 1.4cqh 3cqh -1cqh rgba(40, 28, 16, .4); }
.tw-root.tw-grid .tw-card { background-image: linear-gradient(180deg, transparent calc(var(--lh) * .9), rgba(196, 64, 52, .55) calc(var(--lh) * .9), rgba(196, 64, 52, .55) calc(var(--lh) * .9 + 1.5px), transparent calc(var(--lh) * .9 + 1.5px)),
    linear-gradient(180deg, transparent calc(var(--lh) - 1px), rgba(64, 110, 168, .26) calc(var(--lh) - 1px)), linear-gradient(90deg, transparent calc(var(--cw) - 1px), rgba(64, 110, 168, .14) calc(var(--cw) - 1px));
  background-size: 100% 100%, 100% var(--lh), var(--cw) 100%; background-position: 0 0, 0 calc(var(--lh) * 1.2), calc(var(--cw) * 2) 0; }
.tw-card::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background-image: ${GRAIN}; background-size: 200px 200px; opacity: .45; mix-blend-mode: multiply; }
.tw-lines { position: absolute; left: calc(var(--cw) * 2); top: calc(var(--lh) * 1.2); color: var(--ink); font-family: var(--tw-font); font-size: calc(var(--fs) * 1px); }
.tw-line { display: flex; height: var(--lh); align-items: flex-end; white-space: pre; }
.tw-k { display: inline-block; width: var(--cw); text-align: center; line-height: 1; padding-bottom: calc(var(--lh) * .16); opacity: var(--o, 1);
  transform: translateY(var(--j, 0)) rotate(var(--r, 0deg)); text-shadow: 0 0 .6px color-mix(in srgb, var(--ink) 70%, transparent); animation: tw-strike .2s cubic-bezier(.2, .8, .2, 1); }
@keyframes tw-strike { from { transform: translateY(calc(var(--j, 0) - .05em)) scale(1.16); opacity: 1; filter: blur(.7px); } }
.tw-bail { position: absolute; left: 0; right: 0; top: var(--bail); height: max(10px, 3.6cqh); z-index: 3;
  background: linear-gradient(180deg, #fbfbf8 0%, #c5c6c1 32%, #f1f1ee 52%, #8d8e89 100%); box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 .8cqh 1.4cqh rgba(20, 14, 8, .45); }
.tw-bail::after { content: ""; position: absolute; left: 0; right: 0; top: 18%; height: 38%; opacity: .55;
  background: repeating-linear-gradient(90deg, #3a3a38 0 1px, transparent 1px var(--cw)); background-position: calc(50% + var(--cw) / 2) 0; }
.tw-guide { position: absolute; left: 50%; bottom: 100%; width: max(10px, 2.4cqw); aspect-ratio: 1.3; translate: -50% 12%;
  background: linear-gradient(180deg, #f6f6f3, #9b9c97); clip-path: polygon(0 0, 100% 0, 62% 100%, 38% 100%); filter: drop-shadow(0 1px 1px rgba(0,0,0,.35)); }
.tw-platen { position: absolute; left: 0; right: 0; top: calc(var(--bail) + max(10px, 3.6cqh)); bottom: 0; z-index: 2;
  background: linear-gradient(180deg, #34312d 0%, #181715 26%, #2a2826 46%, #121110 72%, #070707 100%); }
.tw-platen::before { content: ""; position: absolute; left: 0; right: 0; top: 32%; height: 6%; background: rgba(255,255,255,.07); filter: blur(1px); }
.tw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .tw-k { animation: none; } }`;

export const TG_OPTIONS_TYPE = `interface TypewriterOptions {
  phrases: string[];
  /** Characters per line before the carriage returns. */
  columns: number;
  /** Keys per second. */
  speed: number;
  /** Seconds to rest after the last line of a phrase. */
  hold: number;
}`;

/**
 * Types into an index card held in a typewriter carriage. The card moves, not the caret:
 * each key ratchets the carriage one cell, a return springs it home and feeds one line.
 * When the card is full it is pulled out and a fresh one is fed in from the platen.
 */
export const TG_ENGINE = `function mountTypewriter(root/*: HTMLElement*/, card/*: HTMLElement*/, lines/*: HTMLElement*/, o/*: TypewriterOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cols = Math.max(4, Math.round(o.columns));
  // Word-wrap every phrase to the line length; each phrase starts on a fresh line.
  const script/*: { s: string; last: boolean }[]*/ = [];
  for (const p of o.phrases) {
    const out/*: string[]*/ = [];
    let cur = "";
    for (const word of p.split(" ")) {
      const next = cur ? cur + " " + word : word;
      if (Array.from(next).length <= cols) cur = next;
      else {
        if (cur) out.push(cur);
        cur = Array.from(word).slice(0, cols).join("");
      }
    }
    if (cur) out.push(cur);
    out.forEach((s, i) => script.push({ s, last: i === out.length - 1 }));
  }
  if (script.length > 9) script.length = 9;
  if (!script.length) script.push({ s: " ", last: true });
  const hash = (i/*: number*/) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  let w = 1;
  let h = 1;
  let cw = 10;
  let lh = 16;
  let bail = 1;
  const carriage = { x: 0, v: 0, goal: 0 };
  const feed = { y: 0, v: 0, goal: 0 };
  let knock = 0;
  let li = 0;
  let ci = 0;
  let strokes = 0;
  let lineEl/*: HTMLElement | null*/ = null;
  function newLine() {
    lineEl = document.createElement("div");
    lineEl.className = "tw-line";
    lines.appendChild(lineEl);
  }
  function strike(ch/*: string*/, animate/*: boolean*/) {
    if (!lineEl) newLine();
    const k = document.createElement("span");
    k.className = "tw-k";
    k.textContent = ch;
    const a = hash(strokes * 3 + 1);
    const b = hash(strokes * 3 + 2);
    const c = hash(strokes * 3 + 3);
    // Uneven key pressure: some letters print lighter, sit higher or lean.
    k.style.setProperty("--o", (0.74 + 0.26 * a).toFixed(2));
    k.style.setProperty("--j", ((b - 0.5) * 0.08).toFixed(3) + "em");
    k.style.setProperty("--r", ((c - 0.5) * 3.2).toFixed(2) + "deg");
    if (!animate) k.style.animation = "none";
    if (lineEl) lineEl.appendChild(k);
    strokes++;
  }
  function measure() {
    w = Math.max(1, root.clientWidth);
    h = Math.max(1, root.clientHeight);
    const fs = Math.min((w * 0.78) / (0.6 * cols), h * 0.105);
    cw = fs * 0.6;
    lh = fs * 1.6;
    bail = h * 0.76;
    root.style.setProperty("--fs", fs.toFixed(2));
    root.style.setProperty("--cw", cw.toFixed(2) + "px");
    root.style.setProperty("--lh", lh.toFixed(2) + "px");
  }
  // Card position that puts the next cell under the type guide and the current line just above the bail.
  const cardX = (col/*: number*/) => w / 2 - (2 + col + 0.5) * cw;
  const cardY = (line/*: number*/) => bail - 0.1 * lh - (1.2 + line + 1) * lh;
  function paint() {
    card.style.transform = "translate3d(" + cardX(carriage.x).toFixed(2) + "px, " + (cardY(feed.y) + knock).toFixed(2) + "px, 0)";
  }
  measure();
  if (reduced) {
    // A finished card: every line typed, the carriage resting at the end of the last one.
    script.forEach((line, i) => {
      newLine();
      for (const ch of Array.from(line.s)) strike(ch, false);
      if (i === script.length - 1) {
        carriage.x = Array.from(line.s).length;
        feed.y = i;
      }
    });
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(root);
    return () => {
      ro.disconnect();
      lines.textContent = "";
    };
  }
  // A designed first frame: the salutation is already on the card.
  newLine();
  if (script.length > 1) {
    for (const ch of Array.from(script[0].s)) strike(ch, false);
    li = 1;
    newLine();
  }
  feed.y = feed.goal = li;
  let phase = "type";
  let nextAt = 0.5;
  function step(t/*: number*/, dt/*: number*/) {
    while (t >= nextAt) {
      const line = script[li];
      if (phase === "type") {
        const chars = Array.from(line.s);
        const ch = chars[ci];
        strike(ch, true);
        ci++;
        carriage.goal = ci;
        knock = Math.min(cw * 0.05, 1.4);
        const base = 1 / o.speed;
        nextAt += base * (0.55 + 0.9 * hash(strokes * 7)) + (/[.,;:!?]/.test(ch) ? 0.22 : 0) - (ch === " " ? base * 0.3 : 0);
        if (ci >= chars.length) {
          phase = "return";
          nextAt = t + (line.last ? o.hold : 0.3);
        }
      } else if (phase === "return") {
        li++;
        ci = 0;
        if (li >= script.length) {
          phase = "eject";
          feed.goal = -14;
          nextAt = t + 1.1;
        } else {
          carriage.goal = 0;
          feed.goal = li;
          newLine();
          phase = "type";
          nextAt = t + 0.55;
        }
      } else {
        // Pull the full card and feed a blank one up from behind the platen.
        lines.textContent = "";
        lineEl = null;
        li = 0;
        newLine();
        carriage.x = carriage.goal = 0;
        carriage.v = 0;
        feed.y = 4;
        feed.v = 0;
        feed.goal = 0;
        phase = "type";
        nextAt = t + 1;
      }
    }
    // The carriage ratchets on a stiff spring; a return swings it home with a small bounce.
    carriage.v += (-620 * (carriage.x - carriage.goal) - 34 * carriage.v) * dt;
    carriage.x += carriage.v * dt;
    feed.v += (-170 * (feed.y - feed.goal) - 22 * feed.v) * dt;
    feed.y += feed.v * dt;
    knock *= Math.pow(0.0005, dt);
    paint();
  }
  const ro = new ResizeObserver(() => {
    measure();
    paint();
  });
  ro.observe(root);
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt / 2);
    step(time, dt / 2);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  paint();
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    lines.textContent = "";
  };
}`;


export const entry: LibraryEntry = {
  key: "typewriter-grid",
  name: "Typewriter grid",
  group: "typography",
  summary: "A note typed onto a graph-ruled index card held in a typewriter carriage that ratchets, dings home and feeds each new line.",
  description:
    "This is a typewriter seen from the typist's chair: an index card rising out of the black platen behind a chrome paper bail with its scale and type guide. The caret never moves. The card does: every key ratchets the carriage one cell to the left, a carriage return swings it home on a spring with a small bounce and feeds the card up one line, and when the card is full it is pulled out and a blank one is fed in from behind the roller.\n\nEach key strike lands with uneven pressure, the way a real ribbon prints: some letters come out lighter, sit a hair high or lean, and each one appears with a short impact blur while the card knocks against the platen. The rhythm is human rather than metronomic, with quick spaces and a breath after punctuation. The card's graph ruling is locked to the typing cells, with a red header rule and blue lines.\n\nThe type is Special Elite, a worn typewriter face, set in fixed cells so the grid stays exact with any fallback font. One requestAnimationFrame loop runs the carriage and line-feed springs and pauses off screen and in hidden tabs.",
  controls,
  generate(values) {
    const phrases = tgPhrases(str(values, "phrases", DEFAULT_PHRASES));
    const ink = color(values, "color", "#25252d");
    const cardColor = color(values, "card", "#f6f0e2");
    const speed = Math.max(1, num(values, "speed", 11));
    const holdMs = num(values, "hold", 1400);
    const columns = num(values, "columns", 22);
    const grid = bool(values, "grid", true);
    const phrasesLit = `[${phrases.map(lit).join(", ")}]`;

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * Typewriter grid: an original DesignLike piece.
 * Fonts: Special Elite loads once from Google Fonts. With next/font, load it, pass its name via --tw-font and delete FONT_HREF.
 */
const FONT_HREF = ${lit(TG_FONT_HREF)};

const CSS = ${lit(TG_CSS)};

${TG_OPTIONS_TYPE}

${toTs(TG_ENGINE)}

export interface TypewriterGridProps {
  phrases?: string[];
  /** Ribbon ink. */
  color?: string;
  card?: string;
  /** Keys per second. */
  speed?: number;
  /** Pause after each phrase, in ms. */
  hold?: number;
  /** Characters per line. */
  columns?: number;
  grid?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function TypewriterGrid({
  phrases = ${phrasesLit},
  color = "${ink}",
  card = "${cardColor}",
  speed = ${n(speed)},
  hold = ${n(holdMs)},
  columns = ${n(columns)},
  grid = ${grid},
  className,
  style,
}: TypewriterGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const key = phrases.join("\\u0000");

  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const cardEl = cardRef.current;
    const lines = linesRef.current;
    if (!root || !cardEl || !lines) return;
    return mountTypewriter(root, cardEl, lines, { phrases: key.split("\\u0000"), columns, speed, hold: hold / 1000 });
  }, [key, columns, speed, hold]);

  const vars = { minHeight: 320, "--ink": color, "--card": card, "--cols": columns, "--tw-font": ${lit(TG_FONT)}, ...style } as CSSProperties;

  return (
    <div ref={rootRef} className={"tw-root" + (grid ? " tw-grid " : " ") + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <span className="tw-sr">{phrases.join(" ")}</span>
      <div className="tw-paper" aria-hidden="true">
        <div ref={cardRef} className="tw-card">
          <div ref={linesRef} className="tw-lines" />
        </div>
      </div>
      <div className="tw-bail" aria-hidden="true">
        <span className="tw-guide" />
      </div>
      <div className="tw-platen" aria-hidden="true" />
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Typewriter grid</title>
<!-- Special Elite from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(TG_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; }
  body > .tw-root { height: 100%; }
${TG_CSS}
</style>
</head>
<body>
<div class="tw-root${grid ? " tw-grid" : ""}" style="--ink: ${ink}; --card: ${cardColor}; --cols: ${n(columns)}; --tw-font: ${html(TG_FONT)}">
  <span class="tw-sr">${html(phrases.join(" "))}</span>
  <div class="tw-paper" aria-hidden="true"><div class="tw-card"><div class="tw-lines"></div></div></div>
  <div class="tw-bail" aria-hidden="true"><span class="tw-guide"></span></div>
  <div class="tw-platen" aria-hidden="true"></div>
</div>
<script>
(() => {
${toJs(TG_ENGINE)}
  const root = document.querySelector(".tw-root");
  mountTypewriter(root, root.querySelector(".tw-card"), root.querySelector(".tw-lines"), { phrases: ${phrasesLit}, columns: ${n(columns)}, speed: ${n(speed)}, hold: ${n(holdMs / 1000)} });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy typewriter-grid.tsx into your components folder.",
    "It loads Special Elite from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <TypewriterGrid /> inside a container with a width and height.",
  ],
  usage: `<TypewriterGrid className="h-[420px]" phrases={["Dear Ines,", "The plums were perfect.", "Back on Thursday with the keys."]} />`,
  accessibility:
    "Screen readers get every line once from a visually hidden copy; the card, keys and machine parts are aria-hidden, so nothing is announced letter by letter. With prefers-reduced-motion the card shows the finished note with no carriage movement. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "CSS container query units, color-mix() and clip-path. Current Chrome, Edge, Firefox and Safari 16+. Characters sit in fixed-width cells, so the ruled grid stays aligned even if Special Elite falls back to Courier.",
  tags: ["typography", "typewriter", "paper", "spring", "letter", "type-on"],
  tier: "free",
  tone: "light",
};
