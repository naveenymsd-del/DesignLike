import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "words", label: "Words (comma separated)", type: "text", default: "Drafted,Inked,Signed,Sealed", maxLength: 80 },
  { name: "color", label: "Ink colour", type: "color", default: "#1c2844" },
  { name: "paper", label: "Paper colour", type: "color", default: "#efe5d3" },
  { name: "fontSize", label: "Font size", type: "range", min: 40, max: 160, step: 2, default: 148, unit: "px" },
  {
    name: "fontWeight",
    label: "Weight",
    type: "select",
    options: [
      { value: "400", label: "Regular" },
      { value: "600", label: "Semibold" },
      { value: "800", label: "Extra bold" },
    ],
    default: "600",
  },
  { name: "morphTime", label: "Bleed time", type: "range", min: 0.3, max: 3, step: 0.1, default: 1.2, unit: "s" },
  { name: "holdTime", label: "Hold time", type: "range", min: 0.2, max: 4, step: 0.1, default: 1.8, unit: "s" },
];

export function parseWords(raw: string): string[] {
  const list = raw
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean);
  return list.length ? list.slice(0, 8) : ["Inked"];
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .33  0 0 0 0 .26  0 0 0 0 .18  0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Vars on .tm-root: --ink, --paper, --fs (px), --fw. */
export const TM_CSS = `.tm-root { position: relative; display: grid; place-items: center; overflow: hidden; isolation: isolate; container-type: inline-size; color: var(--ink);
  font-family: var(--tm-font, "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif);
  background-color: var(--paper);
  background-image: radial-gradient(75% 70% at 20% 8%, rgba(255,255,255,.7), transparent 62%), radial-gradient(110% 85% at 92% 112%, rgba(84,58,34,.26), transparent 62%),
    linear-gradient(90deg, transparent calc(9% - 1px), rgba(176,58,46,.32) calc(9% - 1px), rgba(176,58,46,.32) 9%, transparent 9%),
    repeating-linear-gradient(180deg, transparent 0 calc(2.1em - 1px), rgba(40,70,120,.09) calc(2.1em - 1px) 2.1em); }
.tm-root::before { content: ""; position: absolute; inset: 0; z-index: -1; background-image: ${GRAIN}; opacity: .42; mix-blend-mode: multiply; pointer-events: none; }
.tm-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(70,48,28,.26)); }
.tm-stack { position: relative; display: grid; justify-items: center; gap: .9em; }
.tm-word { display: grid; place-items: center; line-height: 1; letter-spacing: -0.02em; font-weight: var(--fw, 600); font-size: min(calc(var(--fs) * 1px), 19cqw); padding: .1em .2em; }
.tm-word > span { grid-area: 1 / 1; white-space: nowrap; will-change: filter, opacity; }
.tm-ticks { display: flex; gap: .55em; font-size: clamp(9px, 1.6cqw, 14px); }
.tm-tick { width: 2.2em; height: .2em; border-radius: 1em; background: currentColor; opacity: .18; transition: opacity .6s cubic-bezier(.2,.8,.2,1), scale .6s cubic-bezier(.34,1.56,.64,1); transform-origin: left; scale: .6 1; }
.tm-tick.is-on { opacity: .85; scale: 1 1; }`;

/** The ink filter: threshold the blurred overlap, rough it with paper fibre, add a faint soak halo. */
export function inkFilter(id: string, jsx: boolean): string {
  const a = (k: string) => (jsx ? k.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase()) : k);
  return `<filter id="${id}" x="-10%" y="-20%" width="120%" height="140%">
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140" result="ink" />
  <feTurbulence type="fractalNoise" ${a("base-frequency")}="0.85" ${a("num-octaves")}="2" seed="7" result="fibre" />
  <feDisplacementMap in="ink" in2="fibre" scale="2.6" ${a("x-channel-selector")}="R" ${a("y-channel-selector")}="G" result="edge" />
  <feGaussianBlur in="edge" ${a("std-deviation")}="2.6" result="soak" />
  <feColorMatrix in="soak" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.24 0" result="halo" />
  <feMerge><feMergeNode in="halo" /><feMergeNode in="edge" /></feMerge>
</filter>`;
}

export const OPTIONS_TYPE = `interface TextMorphOptions {
  words: string[];
  /** Seconds the ink spends bleeding from one word into the next. */
  morph: number;
  /** Seconds each word rests. */
  hold: number;
}`;

/** Shared loop: crossfades two stacked words through blur; the SVG filter turns the overlap into ink. */
export const ENGINE = `function mountTextMorph(root/*: HTMLElement*/, a/*: HTMLElement*/, b/*: HTMLElement*/, ticks/*: HTMLElement[]*/, o/*: TextMorphOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const list = o.words.length ? o.words : ["Inked"];
  const cycle = o.hold + o.morph;
  let index = -1;
  let time = 0;
  let raf = 0;
  let last = 0;
  let onScreen = true;
  function paint(f/*: number*/) {
    const g = 1 - f;
    b.style.filter = "blur(" + Math.min(8 / f - 8, 100).toFixed(2) + "px)";
    b.style.opacity = (Math.pow(f, 0.4) * 100).toFixed(1) + "%";
    a.style.filter = "blur(" + Math.min(8 / g - 8, 100).toFixed(2) + "px)";
    a.style.opacity = (Math.pow(g, 0.4) * 100).toFixed(1) + "%";
  }
  function render() {
    const k = Math.floor(time / cycle);
    const i = k % list.length;
    if (i !== index) {
      index = i;
      a.textContent = list[i];
      b.textContent = list[(i + 1) % list.length];
      for (let t = 0; t < ticks.length; t++) ticks[t].classList.toggle("is-on", t <= i);
    }
    // Ease the bleed so ink spreads fast and settles slowly.
    const raw = Math.min(1, Math.max(0, (time - k * cycle - o.hold) / o.morph));
    const f = reduced ? 0 : 1 - Math.pow(1 - raw, 2.2);
    paint(f);
    // A small spring settle as each word lands.
    const since = time - k * cycle;
    const s = reduced ? 1 : 1 + 0.035 * Math.exp(-since * 5) * Math.cos(since * 11);
    a.style.scale = s.toFixed(4);
  }
  function tick(now/*: number*/) {
    time += last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    render();
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || list.length < 2 || raf || !onScreen || document.hidden) return;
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
  // Reduced motion and single words: the first word rests, fully inked.
  time = reduced ? 0 : 0.6;
  render();
  play();
  return () => {
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}`;

export const entry: LibraryEntry = {
  key: "text-morph",
  name: "Text morph",
  group: "typography",
  summary: "Words bleed into one another like wet iron-gall ink soaking through ledger paper.",
  description:
    "Each word is written in wet ink on a sheet of ruled ledger paper. When it is time to move on, the word softens and spreads while the next one gathers out of the same pool, and an SVG filter turns the overlap back into a crisp ink edge. Paper fibre roughens that edge, a faint halo shows where the ink soaked in, and each new word lands with a tiny settle, like a nib lifting off the page.\n\nThe default copy tells a small story, from Drafted to Sealed, and the ink ticks under the word track how far along it is. The paper, the ruling and the margin line are pure CSS gradients over a grain texture, so the whole set is one element with no images.\n\nThe text stays real, selectable DOM text in a serif stack you can swap for your own font. One requestAnimationFrame loop writes two filter and opacity values per frame, and it pauses off screen and in hidden tabs.",
  controls,
  generate(values) {
    const words = parseWords(str(values, "words", "Drafted,Inked,Signed,Sealed"));
    const ink = color(values, "color", "#1c2844");
    const paper = color(values, "paper", "#efe5d3");
    const fontSize = num(values, "fontSize", 148);
    const weightRaw = str(values, "fontWeight", "600");
    const weight = ["400", "600", "800"].includes(weightRaw) ? weightRaw : "600";
    const morph = Math.max(0.1, num(values, "morphTime", 1.2));
    const hold = Math.max(0, num(values, "holdTime", 1.8));
    const wordsLit = `[${words.map(lit).join(", ")}]`;

    const react = `"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

const CSS = ${lit(TM_CSS)};

${OPTIONS_TYPE}

${toTs(ENGINE)}

export interface TextMorphProps {
  words?: string[];
  /** Ink colour. */
  color?: string;
  paper?: string;
  /** Maximum font size in px; it also shrinks to fit narrow containers. */
  fontSize?: number;
  fontWeight?: number;
  /** Seconds the ink spends bleeding between two words. */
  morphTime?: number;
  /** Seconds each word rests. */
  holdTime?: number;
  className?: string;
}

export function TextMorph({
  words = ${wordsLit},
  color = "${ink}",
  paper = "${paper}",
  fontSize = ${n(fontSize)},
  fontWeight = ${weight},
  morphTime = ${n(morph)},
  holdTime = ${n(hold)},
  className,
}: TextMorphProps) {
  const filterId = "tm-ink-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLSpanElement>(null);
  const bRef = useRef<HTMLSpanElement>(null);
  const ticksRef = useRef<HTMLDivElement>(null);
  const key = words.join("\\u0000");

  useEffect(() => {
    const root = rootRef.current;
    const a = aRef.current;
    const b = bRef.current;
    if (!root || !a || !b) return;
    const ticks = Array.from(ticksRef.current?.children ?? []) as HTMLElement[];
    return mountTextMorph(root, a, b, ticks, { words: key.split("\\u0000"), morph: morphTime, hold: holdTime });
  }, [key, morphTime, holdTime]);

  const vars = { "--ink": color, "--paper": paper, "--fs": fontSize, "--fw": fontWeight } as CSSProperties;

  return (
    <div ref={rootRef} className={"tm-root " + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        ${inkFilter("{filterId}", true).replace('"{filterId}"', "{filterId}").split("\n").join("\n        ")}
      </svg>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{words.join(", ")}</span>
      <div className="tm-stack" aria-hidden="true">
        <div className="tm-word" style={{ filter: "url(#" + filterId + ")" }}>
          <span ref={aRef}>{words[0]}</span>
          <span ref={bRef} style={{ opacity: 0 }}>{words[1 % words.length]}</span>
        </div>
        <div ref={ticksRef} className="tm-ticks">
          {words.map((w, i) => (
            <span key={i} className="tm-tick" />
          ))}
        </div>
      </div>
    </div>
  );
}
`;

    const ticksHtml = words.map(() => `<span class="tm-tick"></span>`).join("");
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Text morph</title>
<style>
  html, body { margin: 0; height: 100%; }
  body > .tm-root { height: 100%; }
${TM_CSS}
</style>
</head>
<body>
<div class="tm-root" style="--ink: ${ink}; --paper: ${paper}; --fs: ${n(fontSize)}; --fw: ${weight}">
  <svg aria-hidden="true" width="0" height="0" style="position:absolute">
    ${inkFilter("tm-ink", false).split("\n").join("\n    ")}
  </svg>
  <span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${html(words.join(", "))}</span>
  <div class="tm-stack" aria-hidden="true">
    <div class="tm-word" style="filter: url(#tm-ink)"><span>${html(words[0])}</span><span style="opacity:0">${html(words[1 % words.length])}</span></div>
    <div class="tm-ticks">${ticksHtml}</div>
  </div>
</div>
<script>
(() => {
${toJs(ENGINE)}
  const root = document.querySelector(".tm-root");
  const [a, b] = root.querySelectorAll(".tm-word > span");
  mountTextMorph(root, a, b, Array.from(root.querySelectorAll(".tm-tick")), { words: ${wordsLit}, morph: ${n(morph)}, hold: ${n(hold)} });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy text-morph.tsx into your components folder.", "Render <TextMorph words={[...]} /> inside a container with a width and height."],
  usage: `<TextMorph className="h-[420px]" words={["Drafted", "Inked", "Signed", "Sealed"]} />`,
  accessibility:
    "The full word list is rendered once as visually hidden text, and the animated layers are aria-hidden, so screen readers hear every word once instead of a stream of changes. With prefers-reduced-motion the first word rests fully inked with no bleed. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "SVG filters (feColorMatrix, feTurbulence, feDisplacementMap) on HTML, CSS container query units and the scale property. Current Chrome, Edge, Firefox and Safari 16+. The serif stack falls back to Georgia where Palatino is missing.",
  tags: ["text", "morph", "headline", "ink", "paper", "svg-filter"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
  featured: true,
};
