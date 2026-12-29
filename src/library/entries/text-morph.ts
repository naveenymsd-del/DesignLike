import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "words", label: "Words (comma separated)", type: "text", default: "Drafted,Inked,Signed,Sealed", maxLength: 80 },
  { name: "color", label: "Ink colour", type: "color", default: "#17213b" },
  { name: "paper", label: "Paper colour", type: "color", default: "#f2ece1" },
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
  font-family: var(--tm-font, var(--font-fraunces, "Iowan Old Style"), "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif);
  background-color: var(--paper);
  background-image: radial-gradient(85% 75% at 16% -4%, rgba(255,255,255,.8), transparent 60%), radial-gradient(120% 90% at 104% 112%, rgba(72,48,26,.24), transparent 58%),
    radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(70,48,28,.2)); }
.tm-root::before { content: ""; position: absolute; inset: 0; z-index: -1; background-image: ${GRAIN}; opacity: .5; mix-blend-mode: multiply; pointer-events: none; }
.tm-root::after { content: ""; position: absolute; inset: clamp(14px, 4.5cqw, 40px); border-radius: 3px; pointer-events: none;
  box-shadow: inset 1px 1px 0 rgba(255,255,255,.9), inset -1px -1px 0 rgba(96,68,40,.16), 1px 1px 0 rgba(96,68,40,.13), -1px -1px 0 rgba(255,255,255,.85); }
.tm-stack { position: relative; display: grid; justify-items: center; gap: .7em; }
.tm-word { display: grid; place-items: center; line-height: 1; letter-spacing: -0.035em; font-weight: var(--fw, 600); font-optical-sizing: auto; font-variation-settings: "SOFT" 60, "WONK" 1;
  font-size: min(calc(var(--fs) * 1px), 21cqw); padding: .12em .24em; }
.tm-word > span { grid-area: 1 / 1; white-space: nowrap; will-change: filter, opacity; }
.tm-ticks { display: flex; gap: .7em; font-size: clamp(9px, 1.5cqw, 13px); }
.tm-tick { width: 1.9em; height: 1.5px; border-radius: 1em; background: currentColor; opacity: .16; transition: opacity .7s cubic-bezier(.2,.8,.2,1), scale .7s cubic-bezier(.34,1.56,.64,1); transform-origin: left; scale: .5 1; }
.tm-tick.is-on { opacity: .8; scale: 1 1; }`;

/**
 * The ink filter: threshold the blurred overlap into a crisp edge, rough it with paper fibre,
 * add a soak halo, and light the ink's bevel so fresh ink looks wet. The engine dries it by
 * lowering the specular constant while each word rests.
 */
export function inkFilter(id: string, jsx: boolean): string {
  const lc = jsx ? "lightingColor" : "lighting-color";
  const cif = jsx ? "colorInterpolationFilters" : "color-interpolation-filters";
  return `<filter id="${id}" x="-12%" y="-28%" width="124%" height="156%" ${cif}="sRGB">
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140" result="ink" />
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="fibre" />
  <feDisplacementMap in="ink" in2="fibre" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="edge" />
  <feGaussianBlur in="edge" stdDeviation="2.6" result="soak" />
  <feColorMatrix in="soak" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.22 0" result="halo" />
  <feGaussianBlur in="edge" stdDeviation="1.8" result="bump" />
  <feSpecularLighting in="bump" surfaceScale="3" specularConstant="1.1" specularExponent="42" ${lc}="#ffffff" result="spec">
    <feDistantLight azimuth="235" elevation="46" />
  </feSpecularLighting>
  <feComposite in="spec" in2="edge" operator="in" result="gloss" />
  <feMerge><feMergeNode in="halo" /><feMergeNode in="edge" /><feMergeNode in="gloss" /></feMerge>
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
  // Fresh ink is glossy; it dries (loses its sheen) while each word rests.
  const sheen = root.querySelector("feSpecularLighting");
  let wetShown = -1;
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
    const wet = reduced ? 0.25 : f > 0 ? 1 : 0.04 + 0.96 * Math.exp(-since * 1.8);
    if (sheen && Math.abs(wet - wetShown) > 0.01) {
      wetShown = wet;
      sheen.setAttribute("specularConstant", (wet * 1.1).toFixed(3));
    }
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
  summary: "Words written in wet ink: each one lands glossy, dries to a matte finish, then bleeds into the next on heavy cotton paper.",
  description:
    "Each word is written in wet blue-black ink on a sheet of heavy cotton stationery with a blind-embossed border. It lands glossy: an SVG lighting pass catches the bevel of the fresh ink, and the shine fades as the ink dries while the word rests. Then the word softens and spreads while the next one gathers out of the same pool, and the filter turns the overlap back into a crisp edge, roughened by paper fibre with a faint soak halo.\n\nThe default copy tells a small story, from Drafted to Sealed, and the hairline ticks under the word track how far along it is. The paper, light, vignette and embossed frame are CSS over a grain texture, so the whole set is one element with no images. The default face is Fraunces, whose soft ink traps suit wet ink; any serif works.\n\nThe text stays real, selectable DOM text. One requestAnimationFrame loop writes a few filter and opacity values per frame, and it pauses off screen and in hidden tabs.",
  controls,
  generate(values) {
    const words = parseWords(str(values, "words", "Drafted,Inked,Signed,Sealed"));
    const ink = color(values, "color", "#17213b");
    const paper = color(values, "paper", "#f2ece1");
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
  install: [
    "Copy text-morph.tsx into your components folder.",
    "Load Fraunces (Google Fonts, variable with the SOFT and WONK axes) and expose it as --font-fraunces, or set --tm-font to any serif.",
    "Render <TextMorph words={[...]} /> inside a container with a width and height.",
  ],
  usage: `<TextMorph className="h-[420px]" words={["Drafted", "Inked", "Signed", "Sealed"]} />`,
  accessibility:
    "The full word list is rendered once as visually hidden text, and the animated layers are aria-hidden, so screen readers hear every word once instead of a stream of changes. With prefers-reduced-motion the first word rests fully inked with no bleed. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "SVG filters (feColorMatrix, feTurbulence, feDisplacementMap, feSpecularLighting) on HTML, CSS container query units and the scale property. Current Chrome, Edge, Firefox and Safari 16+. Without Fraunces the serif stack falls back to Palatino or Georgia.",
  tags: ["text", "morph", "headline", "ink", "paper", "svg-filter", "wet-ink"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
  featured: true,
};
