import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, num, str } from "./_shared";

export const CIR_ORIGINS: Record<string, [string, string]> = {
  center: ["50%", "64%"],
  corner: ["82%", "80%"],
  top: ["18%", "22%"],
};
export const CIR_EASINGS: Record<string, string> = {
  smooth: "cubic-bezier(.65,0,.35,1)",
  snappy: "cubic-bezier(.2,.9,.1,1)",
  overshoot: "cubic-bezier(.34,1.3,.64,1)",
  spring: "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)",
};

const controls: ControlDef[] = [
  { name: "base", label: "First scene colour", type: "color", default: "#ffb547" },
  { name: "accent", label: "Second scene colour", type: "color", default: "#1f6f86" },
  { name: "headline", label: "Second scene headline", type: "text", default: "After dark", maxLength: 32 },
  {
    name: "origin",
    label: "Button position",
    type: "select",
    options: [
      { value: "center", label: "Centre" },
      { value: "corner", label: "Bottom right" },
      { value: "top", label: "Top left" },
    ],
    default: "center",
  },
  { name: "duration", label: "Duration", type: "range", min: 300, max: 2000, step: 50, default: 1100, unit: "ms" },
  {
    name: "easing",
    label: "Easing",
    type: "select",
    options: [
      { value: "smooth", label: "Smooth" },
      { value: "snappy", label: "Snappy" },
      { value: "overshoot", label: "Overshoot" },
      { value: "spring", label: "Spring" },
    ],
    default: "spring",
  },
];

function rgbOf(hex: string): [number, number, number] {
  const h = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
/** Picks near-black or white text for a background colour. */
export function inkFor(hex: string): string {
  const [r, g, b] = rgbOf(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 ? "#1a0f08" : "#ffffff";
}
function shade(hex: string, k: number): string {
  return "#" + rgbOf(hex).map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)).toString(16).padStart(2, "0")).join("");
}

/** Every colour, the origin and the timing as CSS custom properties. */
export function cirVars(base: string, accent: string, origin: [string, string], duration: number, easing: string): Record<string, string> {
  return {
    "--cir-base": base,
    "--cir-base-hi": shade(base, 0.55),
    "--cir-base-lo": shade(base, -0.3),
    "--cir-base-deep": shade(base, -0.55),
    "--cir-ink": inkFor(base),
    "--cir-accent": accent,
    "--cir-accent-hi": shade(accent, 0.5),
    "--cir-accent-ink": inkFor(accent),
    "--ox": origin[0],
    "--oy": origin[1],
    "--cir-d": `${duration}ms`,
    "--cir-e": easing,
  };
}

export const CIR_CSS = `.cir { overflow: hidden; container-type: size; isolation: isolate; }
.cir::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: radial-gradient(130% 100% at 50% 45%, transparent 55%, rgba(40,20,10,.28)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
.cir-scene { position: absolute; inset: 0; display: grid; padding: 8%; overflow: hidden; }
.cir[data-origin="center"] .cir-scene { justify-items: center; align-items: start; text-align: center; }
.cir[data-origin="corner"] .cir-scene { justify-items: start; align-items: center; }
.cir[data-origin="top"] .cir-scene { justify-items: end; align-items: center; text-align: right; }
.cir-scene > div { position: relative; z-index: 1; }
.cir-first { color: var(--cir-ink); background: linear-gradient(180deg, var(--cir-base-hi), var(--cir-base) 70%); }
.cir-hills { position: absolute; inset: auto 0 0 0; height: 42%; background: radial-gradient(70% 100% at 18% 100%, var(--cir-base-lo) 62%, transparent 63%), radial-gradient(80% 90% at 88% 100%, var(--cir-base-deep) 62%, transparent 63%); }
.cir-sun { position: absolute; right: 9%; top: 9%; width: 26cqmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 38% 34%, #fffbea, #ffe08a 38%, #ff9a3d 100%); box-shadow: 0 0 0 2.4cqmin rgba(255,255,255,.18), 0 0 0 5cqmin rgba(255,255,255,.1), 0 0 18cqmin 4cqmin rgba(255,200,110,.75); }
.cir-second { color: #fff; background: radial-gradient(70% 60% at var(--ox) var(--oy), var(--cir-accent), transparent 70%), radial-gradient(45% 40% at 85% 12%, color-mix(in srgb, var(--cir-accent-hi) 45%, transparent), transparent 70%), #0d1b2a; clip-path: circle(0% at var(--ox) var(--oy)); transition: clip-path var(--cir-d) var(--cir-e); }
.cir.is-open .cir-second { clip-path: circle(150% at var(--ox) var(--oy)); }
.cir-stars { position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,.85) 1px, transparent 1.4px), radial-gradient(rgba(200,215,255,.55) .8px, transparent 1.2px); background-size: 61px 53px, 37px 41px; background-position: 7px 11px, 23px 3px; -webkit-mask-image: linear-gradient(180deg, #000 30%, transparent 85%); mask-image: linear-gradient(180deg, #000 30%, transparent 85%); }
.cir-moon { position: absolute; right: 10%; top: 10%; width: 1em; aspect-ratio: 1; font-size: 24cqmin; border-radius: 50%; box-shadow: inset -.26em -.1em 0 0 #f4f3ff, 0 0 .9em -.1em color-mix(in srgb, var(--cir-accent-hi) 70%, transparent); transform: rotate(-12deg); }
.cir[data-origin="top"] .cir-sun, .cir[data-origin="top"] .cir-moon { right: auto; top: auto; left: 9%; bottom: 10%; }
.cir-kicker { display: block; margin: 0 0 1.6cqh; font-size: clamp(11px, 2.6cqh, 15px); font-weight: 600; opacity: .75; }
.cir-title { margin: 0; padding-bottom: .1em; font-weight: 800; letter-spacing: -0.045em; line-height: .92; font-size: clamp(30px, 11cqw, 132px); }
.cir-second .cir-title { background: linear-gradient(180deg, #fff 35%, var(--cir-accent-hi)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.cir-btn { position: absolute; z-index: 2; left: var(--ox); top: var(--oy); translate: -50% -50%; display: inline-flex; align-items: center; gap: .55em; padding: 13px 22px 13px 16px; border: 0; border-radius: 999px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; color: var(--cir-accent-ink); background: linear-gradient(rgba(255,255,255,.35), rgba(255,255,255,0) 60%), var(--cir-accent); box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 2px 3px rgba(40,20,10,.25), 0 14px 30px -12px rgba(40,20,10,.55); transition: scale .6s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1), background-color calc(var(--cir-d) * .5), color calc(var(--cir-d) * .5); }
.cir-btn::after { content: ""; position: absolute; inset: -5px; border-radius: inherit; border: 2px solid var(--cir-accent); opacity: 0; animation: cir-pulse 2.6s cubic-bezier(.2,.7,.3,1) 1s 3; pointer-events: none; }
.cir.is-open .cir-btn { color: var(--cir-ink); background: linear-gradient(rgba(255,255,255,.45), rgba(255,255,255,0) 60%), var(--cir-base); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 14px 34px -10px var(--cir-base); }
.cir.is-open .cir-btn::after { border-color: var(--cir-base); }
.cir-btn svg { width: 18px; height: 18px; }
.cir-btn:active { scale: .94; transition-duration: .1s; }
.cir-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
@keyframes cir-pulse { 0% { transform: scale(.96); opacity: .7; } 100% { transform: scale(1.35, 1.6); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .cir-second, .cir.is-open .cir-second { clip-path: none; transition: opacity 200ms ease; }
  .cir-second { opacity: 0; }
  .cir.is-open .cir-second { opacity: 1; }
  .cir-btn::after { animation: none; }
}`;

const SUN_ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;
const MOON_ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>`;
const SUN_JSX = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>`;
const MOON_JSX = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>`;

function varsCss(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

export const entry: LibraryEntry = {
  key: "circular-reveal",
  name: "Circular reveal",
  group: "transition",
  summary: "A sunlit scene gives way to a starry night inside a circle that grows out of the button that triggers it.",
  description:
    "Circular reveal anchors the transition to the control that caused it. The second scene sits on top of the first, clipped to a circle of zero radius centred on the button. Pressing the button grows the circle until it covers the frame; pressing it again shrinks it back into the button, which itself trades colours with the scene it just revealed.\n\nThe default pair is a complete day-and-night hero: a golden sky with a haloed sun over layered dunes, and a starfield under a crescent moon with a gradient headline. Both scenes are pure CSS gradients and real text, and the whole transition is a single clip-path change driven by custom properties, so the origin is exact without measuring anything.\n\nIt works well for theme switches, before and after comparisons and menu takeovers. Pass your own first and second scenes to reuse the transition.",
  controls,
  generate(values) {
    const base = color(values, "base", "#ffb547");
    const accent = color(values, "accent", "#1f6f86");
    const headline = str(values, "headline", "After dark") || "After dark";
    const originKey = CIR_ORIGINS[str(values, "origin", "center")] ? str(values, "origin", "center") : "center";
    const duration = num(values, "duration", 1100);
    const easingKey = CIR_EASINGS[str(values, "easing", "spring")] ? str(values, "easing", "spring") : "smooth";
    const vars = cirVars(base, accent, CIR_ORIGINS[originKey], duration, CIR_EASINGS[easingKey]);

    const react = `"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

const CSS = ${lit(CIR_CSS)};

/** Colours, origin and timing generated from your settings. */
const VARS = ${JSON.stringify(vars, null, 2)};

export interface CircularRevealProps {
  headline?: string;
  /** Optional custom content for each scene. */
  first?: ReactNode;
  second?: ReactNode;
  /** Text placement preset; keep it in step with the origin variables. */
  origin?: "center" | "corner" | "top";
  className?: string;
}

export function CircularReveal({ headline = ${lit(headline)}, first, second, origin = "${originKey}", className }: CircularRevealProps) {
  const [open, setOpen] = useState(false);

  return (
    <div
      data-origin={origin}
      className={"cir" + (open ? " is-open" : "") + (className ? " " + className : "")}
      style={{ position: "relative", minHeight: 400, fontFamily: "system-ui, sans-serif", ...VARS } as CSSProperties}
    >
      <style>{CSS}</style>
      <section className="cir-scene cir-first" aria-hidden={open} inert={open}>
        <span className="cir-sun" aria-hidden="true" />
        <span className="cir-hills" aria-hidden="true" />
        {first ?? (
          <div>
            <span className="cir-kicker">Golden hour</span>
            <p className="cir-title">First light</p>
          </div>
        )}
      </section>
      <section className="cir-scene cir-second" aria-hidden={!open} inert={!open}>
        <span className="cir-stars" aria-hidden="true" />
        <span className="cir-moon" aria-hidden="true" />
        {second ?? (
          <div>
            <span className="cir-kicker">Night mode</span>
            <p className="cir-title">{headline}</p>
          </div>
        )}
      </section>
      <button type="button" className="cir-btn" onClick={() => setOpen((o) => !o)}>
        {open ? ${SUN_JSX} : ${MOON_JSX}}
        {open ? "Bring back the sun" : "Draw the night"}
      </button>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Circular reveal</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; }
  .cir { position: relative; height: 100%; ${varsCss(vars)} }
${CIR_CSS}
</style>
</head>
<body>
<div class="cir" data-origin="${originKey}">
  <section class="cir-scene cir-first">
    <span class="cir-sun" aria-hidden="true"></span><span class="cir-hills" aria-hidden="true"></span>
    <div><span class="cir-kicker">Golden hour</span><p class="cir-title">First light</p></div>
  </section>
  <section class="cir-scene cir-second" aria-hidden="true" inert>
    <span class="cir-stars" aria-hidden="true"></span><span class="cir-moon" aria-hidden="true"></span>
    <div><span class="cir-kicker">Night mode</span><p class="cir-title">${html(headline)}</p></div>
  </section>
  <button class="cir-btn" type="button">${MOON_ICON}<span>Draw the night</span></button>
</div>
<script>
(() => {
  const root = document.querySelector(".cir");
  const btn = root.querySelector(".cir-btn");
  const [first, second] = root.querySelectorAll(".cir-scene");
  const SUN = ${JSON.stringify(SUN_ICON)};
  const MOON = ${JSON.stringify(MOON_ICON)};
  btn.addEventListener("click", () => {
    const open = root.classList.toggle("is-open");
    btn.innerHTML = (open ? SUN : MOON) + "<span>" + (open ? "Bring back the sun" : "Draw the night") + "</span>";
    first.toggleAttribute("inert", open);
    first.setAttribute("aria-hidden", String(open));
    second.toggleAttribute("inert", !open);
    second.setAttribute("aria-hidden", String(!open));
  });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy circular-reveal.tsx into your components folder.", "Render <CircularReveal /> in a container with a height; pass first and second to use your own scenes."],
  usage: `<CircularReveal className="h-[480px]" headline="After dark" />`,
  accessibility:
    "The trigger is a native <button> whose label says what it will do; its icon is decorative. The hidden scene is aria-hidden and inert, so focus and screen readers only reach the visible one. With prefers-reduced-motion the circle is replaced by a 200ms cross-fade and the button stops pulsing.",
  browserNotes:
    "Uses clip-path: circle() transitions with custom properties, the inert attribute, color-mix(), container query units and the CSS translate property: Chrome 111+, Firefox 113+, Safari 16.4+.",
  tags: ["reveal", "clip-path", "theme switch", "transition", "css"],
  tier: "free",
  tone: "both",
};
