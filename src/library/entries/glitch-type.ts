import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

/*
 * Key kept as "glitch-type" for links and purchases; the piece is now an
 * original two-plate print whose plates slip out of register and spring back.
 */

const controls: ControlDef[] = [
  { name: "text", label: "Headline", type: "text", default: "Off register", maxLength: 24 },
  { name: "plateA", label: "First plate ink", type: "color", default: "#e0412c" },
  { name: "plateB", label: "Second plate ink", type: "color", default: "#1f3d86" },
  { name: "paper", label: "Paper stock", type: "color", default: "#f0e8d9" },
  { name: "slip", label: "Slip distance", type: "range", min: 4, max: 40, step: 1, default: 18, unit: "px" },
  {
    name: "press",
    label: "Press",
    type: "select",
    options: [
      { value: "worn", label: "Worn press (loose, wobbly)" },
      { value: "taut", label: "Taut press (snaps back)" },
    ],
    default: "worn",
  },
];

export const MR_PRESSES = ["worn", "taut"];

export const MR_FONT_HREF = "https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@1&display=swap";
export const MR_DISPLAY = `"Anton", "Impact", "Haettenschweiler", "Arial Narrow", sans-serif`;
export const MR_SERIF = `"Instrument Serif", "Iowan Old Style", Georgia, serif`;

/** Headline size (cqw of the sheet) so the longest word fills ~86% of the width. */
export function mrFit(text: string): number {
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => Array.from(w).length));
  return Number(Math.min(30, 86 / (longest * 0.5)).toFixed(2));
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .18  0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Vars on .mr-root: --paper, --a, --b, --fit (cqw), --mr-filter (url(#id)), --mr-display, --mr-serif. */
export const MR_CSS = `.mr-root { position: relative; display: grid; place-items: center; overflow: hidden; isolation: isolate; touch-action: pan-y;
  background: radial-gradient(70% 65% at 28% 14%, #f6f4ef, transparent 70%), linear-gradient(180deg, #dedad1 0%, #d2cdc3 55%, #bdb7ab 100%); }
.mr-root::after { content: ""; position: absolute; inset: 0; z-index: 4; pointer-events: none;
  background: radial-gradient(120% 95% at 50% 42%, transparent 55%, rgba(52, 44, 34, .28)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .9; }
.mr-sheet { position: relative; width: 84%; height: 80%; container-type: size; rotate: -.8deg; color: #45423b;
  background-color: var(--paper);
  background-image: radial-gradient(90% 80% at 18% 0%, rgba(255,255,255,.62), transparent 62%), radial-gradient(110% 90% at 100% 105%, rgba(110, 80, 44, .16), transparent 60%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 1px 1px rgba(40,30,20,.2), 0 14px 24px -12px rgba(40,30,20,.38), 0 40px 70px -34px rgba(40,30,20,.4); }
.mr-sheet::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; background-image: ${GRAIN}; background-size: 200px 200px; opacity: .55; mix-blend-mode: multiply; }
.mr-plate { position: absolute; inset: 0; display: grid; place-items: center; mix-blend-mode: multiply; filter: var(--mr-filter); will-change: transform; }
.mr-a { color: var(--a); }
.mr-b { color: var(--b); }
.mr-word { max-width: 92%; margin-top: -3cqh; text-align: center; text-transform: uppercase; overflow-wrap: anywhere;
  font-family: var(--mr-display); font-weight: 400; line-height: .84; letter-spacing: .012em; font-size: min(calc(var(--fs) * 1px), calc(var(--fit) * 1cqw), 34cqh); }
.mr-b .mr-word { translate: .045em .05em; -webkit-mask-image: repeating-linear-gradient(-45deg, #000 0 1.4px, transparent 1.4px 4px); mask-image: repeating-linear-gradient(-45deg, #000 0 1.4px, transparent 1.4px 4px); }
.mr-reg { position: absolute; top: 6cqh; width: max(14px, 4.2cqw); aspect-ratio: 1; }
.mr-reg svg { display: block; width: 100%; height: 100%; }
.mr-tl { left: 4.5cqw; }
.mr-tr { right: 4.5cqw; }
.mr-note { position: absolute; z-index: 3; bottom: 5cqh; margin: 0; font-family: var(--mr-serif); font-style: italic; font-size: max(11px, 2.7cqw); line-height: 1; color: rgba(62, 58, 50, .72); }
.mr-note-l { left: 5cqw; }
.mr-note-r { right: 5cqw; letter-spacing: .04em; }
.mr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }`;

/** Rough ink: a fibre-displaced edge and uneven ink density, so each plate prints like a real pull. */
export function mrInkFilter(id: string, jsx: boolean): string {
  const a = (k: string) => (jsx ? k.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase()) : k);
  return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" ${a("base-frequency")}="0.9" ${a("num-octaves")}="2" seed="3" result="fibre" />
  <feDisplacementMap in="SourceGraphic" in2="fibre" scale="2.4" ${a("x-channel-selector")}="R" ${a("y-channel-selector")}="G" result="edge" />
  <feTurbulence type="fractalNoise" ${a("base-frequency")}="0.32" ${a("num-octaves")}="3" seed="11" result="mottle" />
  <feColorMatrix in="mottle" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.62" result="density" />
  <feComposite in="edge" in2="density" operator="in" />
</filter>`;
}

export const MR_OPTIONS_TYPE = `interface MisprintOptions {
  text: string;
  /** Largest offset of the second plate, in px at a 760px-wide sheet. */
  slip: number;
  press: "worn" | "taut";
}`;

/**
 * Builds the two plates inside the sheet and runs the spring that slips them.
 * Idle: the second plate slips on a slow cycle and springs back into register.
 * Pointer: the second plate follows the pointer like a loose screen; leaving lets it snap back.
 */
export const MR_ENGINE = `function mountMisprint(root/*: HTMLElement*/, sheet/*: HTMLElement*/, o/*: MisprintOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mark =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="10.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M20 1v38M1 20h38" stroke="currentColor" stroke-width="1.7"/></svg>';
  const plates/*: HTMLElement[]*/ = [];
  for (const name of ["a", "b"]) {
    const plate = document.createElement("div");
    plate.className = "mr-plate mr-" + name;
    plate.setAttribute("aria-hidden", "true");
    plate.innerHTML = '<span class="mr-reg mr-tl">' + mark + '</span><span class="mr-reg mr-tr">' + mark + "</span>";
    const word = document.createElement("div");
    word.className = "mr-word";
    word.textContent = o.text;
    plate.appendChild(word);
    sheet.insertBefore(plate, sheet.firstChild);
    plates.unshift(plate);
  }
  // Worn presses overshoot and wobble; taut ones snap home with a single small bounce.
  const press = o.press === "taut" ? { k: 360, c: 21 } : { k: 150, c: 8 };
  const s = [
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
  ];
  const pointer = { x: 0, y: 0, active: false };
  let scale = 1;
  function measure() {
    scale = Math.min(1.5, Math.max(0.42, sheet.clientWidth / 760));
  }
  function paint() {
    for (let i = 0; i < 2; i++) {
      const p = s[i];
      const r = p.x * 0.02 - p.y * 0.012;
      plates[i].style.transform = "translate3d(" + p.x.toFixed(2) + "px, " + p.y.toFixed(2) + "px, 0) rotate(" + r.toFixed(3) + "deg)";
    }
  }
  // Where the second plate wants to be. A real two-colour pull is never perfectly in register.
  function target(t/*: number*/)/*: [number, number]*/ {
    const slip = o.slip * scale;
    if (pointer.active) {
      const nx = Math.max(-1, Math.min(1, (pointer.x / Math.max(1, root.clientWidth)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (pointer.y / Math.max(1, root.clientHeight)) * 2 - 1));
      return [nx * slip * 1.4, ny * slip * 0.9];
    }
    const cycle = 3.4;
    const k = Math.floor(t / cycle);
    const phase = t - k * cycle;
    if (phase > 1.5 && phase < 2.35) {
      const angle = k * 2.39996 + 0.6;
      return [Math.cos(angle) * slip, Math.sin(angle) * slip * 0.6];
    }
    return [slip * 0.12, slip * 0.08];
  }
  function step(t/*: number*/, dt/*: number*/) {
    const [tx, ty] = target(t);
    // The first plate is the key plate: it drifts a little against the second, on a stiffer spring.
    const goals = [
      [-tx * 0.22, -ty * 0.22, 1.8],
      [tx, ty, 1],
    ];
    const h = dt / 2;
    for (let sub = 0; sub < 2; sub++) {
      for (let i = 0; i < 2; i++) {
        const p = s[i];
        const g = goals[i];
        const k = press.k * g[2];
        p.vx += (-k * (p.x - g[0]) - press.c * p.vx) * h;
        p.vy += (-k * (p.y - g[1]) - press.c * p.vy) * h;
        p.x += p.vx * h;
        p.y += p.vy * h;
      }
    }
    paint();
  }
  const onMove = (e/*: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(sheet);
  if (reduced) {
    // A still proof, printed slightly out of register.
    s[1].x = o.slip * scale * 0.4;
    s[1].y = o.slip * scale * 0.24;
    paint();
    return () => {
      ro.disconnect();
      plates.forEach((p) => p.remove());
    };
  }
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  let raf = 0;
  let last = 0;
  let time = 1.05;
  let onScreen = true;
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt);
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
  step(time, 0);
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    plates.forEach((p) => p.remove());
  };
}`;

export const entry: LibraryEntry = {
  key: "glitch-type",
  name: "Misregistered print",
  group: "typography",
  summary: "A two-plate poster proof whose second plate slips out of register under your hand and springs back with a wobble.",
  description:
    "The headline is pulled in two inks on a sheet of cream stock: a solid scarlet key plate and a hatched ink-blue second plate. Where they overlap the inks multiply into a deep aubergine, like a real two-colour screenprint. Every few seconds the second plate slips off its registration marks, the colours split into an offset shadow, and a spring pulls it back home with a little overshoot. Move across the sheet and you drag the loose plate yourself.\n\nEverything that would print does print twice: even the registration targets in the corners separate when the plates slip, which is how you know it is ink and not an effect. An SVG filter roughens each edge with paper fibre and mottles the ink density, the stock carries its own tooth and a pencilled edition number, and the sheet lies on a soft studio sweep with a contact shadow.\n\nThe headline is real text set in Anton, a condensed wood-type face, with Instrument Serif for the pencil notes. One requestAnimationFrame loop integrates two springs and writes two transforms per frame; it pauses off screen and in hidden tabs.",
  controls,
  generate(values) {
    const text = str(values, "text", "Off register").trim() || "Off register";
    const plateA = color(values, "plateA", "#e0412c");
    const plateB = color(values, "plateB", "#1f3d86");
    const paper = color(values, "paper", "#f0e8d9");
    const slip = num(values, "slip", 18);
    const pressRaw = str(values, "press", "worn");
    const press = MR_PRESSES.includes(pressRaw) ? pressRaw : "worn";
    const fit = mrFit(text);
    const optsLit = `{ text: ${lit(text)}, slip: ${n(slip)}, press: ${lit(press)} }`;

    const react = `"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

/*
 * Misregistered print: an original DesignLike piece.
 * Fonts: Anton (headline) and Instrument Serif italic (pencil notes) load once from Google Fonts.
 * With next/font, load the same two families, pass their names via --mr-display / --mr-serif and delete FONT_HREF.
 */
const FONT_HREF = ${lit(MR_FONT_HREF)};

const CSS = ${lit(MR_CSS)};

${MR_OPTIONS_TYPE}

${toTs(MR_ENGINE)}

export interface MisregisteredPrintProps {
  text?: string;
  /** Solid key plate. */
  plateA?: string;
  /** Hatched second plate. */
  plateB?: string;
  paper?: string;
  /** Largest slip of the second plate, in px at a 760px-wide sheet. */
  slip?: number;
  press?: "worn" | "taut";
  /** Largest headline size in px; it also shrinks to fit the sheet. */
  maxFontSize?: number;
  className?: string;
  style?: CSSProperties;
}

function fit(text: string): number {
  const longest = Math.max(1, ...text.split(/\\s+/).map((w) => Array.from(w).length));
  return Number(Math.min(30, 86 / (longest * 0.5)).toFixed(2));
}

export function MisregisteredPrint({
  text = ${lit(text)},
  plateA = "${plateA}",
  plateB = "${plateB}",
  paper = "${paper}",
  slip = ${n(slip)},
  press = ${lit(press)},
  maxFontSize = 220,
  className,
  style,
}: MisregisteredPrintProps) {
  const filterId = "mr-ink-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const sheet = sheetRef.current;
    if (!root || !sheet) return;
    return mountMisprint(root, sheet, { text, slip, press });
  }, [text, slip, press]);

  const vars = {
    minHeight: 320,
    "--paper": paper,
    "--a": plateA,
    "--b": plateB,
    "--fs": maxFontSize,
    "--fit": fit(text),
    "--mr-filter": "url(#" + filterId + ")",
    "--mr-display": ${lit(MR_DISPLAY)},
    "--mr-serif": ${lit(MR_SERIF)},
    ...style,
  } as CSSProperties;

  return (
    <div ref={rootRef} className={"mr-root " + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        ${mrInkFilter("{filterId}", true).replace('"{filterId}"', "{filterId}").split("\n").join("\n        ")}
      </svg>
      <div ref={sheetRef} className="mr-sheet">
        <span className="mr-sr">{text}</span>
        <p className="mr-note mr-note-l" aria-hidden="true">Proof, second state</p>
        <p className="mr-note mr-note-r" aria-hidden="true">7/40</p>
      </div>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Misregistered print</title>
<!-- Anton (headline) and Instrument Serif italic (pencil notes) from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(MR_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; }
  body > .mr-root { height: 100%; }
${MR_CSS}
</style>
</head>
<body>
<div class="mr-root" style="--paper: ${paper}; --a: ${plateA}; --b: ${plateB}; --fs: 220; --fit: ${n(fit)}; --mr-filter: url(#mr-ink); --mr-display: ${html(MR_DISPLAY)}; --mr-serif: ${html(MR_SERIF)}">
  <svg aria-hidden="true" width="0" height="0" style="position:absolute">
    ${mrInkFilter("mr-ink", false).split("\n").join("\n    ")}
  </svg>
  <div class="mr-sheet">
    <span class="mr-sr">${html(text)}</span>
    <p class="mr-note mr-note-l" aria-hidden="true">Proof, second state</p>
    <p class="mr-note mr-note-r" aria-hidden="true">7/40</p>
  </div>
</div>
<script>
(() => {
${toJs(MR_ENGINE)}
  const root = document.querySelector(".mr-root");
  mountMisprint(root, root.querySelector(".mr-sheet"), ${optsLit});
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy misregistered-print.tsx into your components folder.",
    "It loads Anton and Instrument Serif from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <MisregisteredPrint /> inside a container with a width and height.",
  ],
  usage: `<MisregisteredPrint className="h-[440px]" text="Off register" plateA="#e0412c" plateB="#1f3d86" />`,
  accessibility:
    "The headline is read once from a visually hidden copy; both printed plates, the registration marks and the pencil notes are aria-hidden. Nothing flashes: plates move a few pixels on a spring. With prefers-reduced-motion the sheet shows a still proof printed slightly out of register and no loop runs. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "SVG filters on HTML (feTurbulence, feDisplacementMap), mix-blend-mode multiply, CSS mask-image and container query units (cqw/cqh). Current Chrome, Edge, Firefox and Safari 16+. Without the web fonts it falls back to Impact and Georgia.",
  tags: ["typography", "print", "screenprint", "letterpress", "headline", "spring", "paper"],
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  tone: "light",
};
