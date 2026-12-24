import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "text", label: "Text", type: "text", default: "Sour peach", maxLength: 40 },
  { name: "color", label: "Gummy colour", type: "color", default: "#f2335a" },
  { name: "fontSize", label: "Max font size", type: "range", min: 32, max: 200, step: 2, default: 150, unit: "px" },
  {
    name: "direction",
    label: "Entrance",
    type: "select",
    options: [
      { value: "up", label: "Drop onto the floor" },
      { value: "down", label: "Pop up from the floor" },
      { value: "scale", label: "Inflate" },
    ],
    default: "up",
  },
  { name: "bounce", label: "Bounce", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "duration", label: "Spring duration", type: "range", min: 400, max: 2400, step: 50, default: 1300, unit: "ms" },
  { name: "stagger", label: "Stagger", type: "range", min: 10, max: 160, step: 5, default: 70, unit: "ms" },
];

export const ELR_DIRECTIONS = ["up", "down", "scale"];

/**
 * Samples a damped spring and turns it into two @keyframes blocks: the letter's
 * motion (with squash on impact and stretch while falling) and its contact shadow.
 * Shared verbatim with the generated code.
 */
const KEYFRAMES_SRC = `function gummyKeyframes(bounce/*: number*/, direction/*: string*/, name/*: string*/)/*: string*/ {
  const zeta = 1 - Math.min(1, Math.max(0, bounce)) * 0.72;
  const w = 7.5 / zeta;
  const spring = (t/*: number*/) => {
    if (zeta >= 0.999) return 1 - Math.exp(-w * t) * (1 + w * t);
    const root = Math.sqrt(1 - zeta * zeta);
    const wd = w * root;
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta / root) * Math.sin(wd * t));
  };
  const N = 48;
  let body = "";
  let shadow = "";
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = i === N ? 1 : spring(t);
    const v = (spring(t + 0.01) - spring(Math.max(0, t - 0.01))) / 0.02;
    const pct = (t * 100).toFixed(2) + "%";
    const fade = Math.min(1, t * 8).toFixed(3);
    let tf = "";
    if (direction === "up") {
      // Fall from above; past the floor the overshoot becomes squash instead of sinking.
      const y = Math.min(0, (1 - x) * -1.7);
      const over = Math.max(0, x - 1);
      const fall = x < 1 ? Math.min(0.14, Math.abs(v) * 0.012) : 0;
      const sy = i === N ? 1 : Math.max(0.62, 1 - over * 2.6) + fall;
      const sx = i === N ? 1 : 1 + (1 - sy) * 0.85;
      tf = "translateY(" + y.toFixed(4) + "em) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
    } else if (direction === "down") {
      const sy = Math.max(0, x);
      const sx = i === N ? 1 : 1 + (1 - Math.min(1, x)) * 0.35 - Math.max(0, x - 1) * 0.5;
      tf = "scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
    } else {
      tf = "scale(" + Math.max(0, x).toFixed(4) + ") rotate(" + ((1 - x) * -14).toFixed(3) + "deg)";
    }
    body += pct + "{transform:" + tf + ";opacity:" + fade + "}";
    const lift = Math.min(1, Math.max(0, x));
    shadow += pct + "{transform:scaleX(" + (0.3 + 0.7 * lift).toFixed(4) + ");opacity:" + (lift * Math.min(1, t * 8)).toFixed(3) + "}";
  }
  return "@keyframes " + name + "-in{" + body + "}@keyframes " + name + "-shadow{" + shadow + "}";
}`;

/* The same function, compiled into this module for the live preview. */
export function gummyKeyframes(bounce: number, direction: string, name: string): string {
  const zeta = 1 - Math.min(1, Math.max(0, bounce)) * 0.72;
  const w = 7.5 / zeta;
  const spring = (t: number) => {
    if (zeta >= 0.999) return 1 - Math.exp(-w * t) * (1 + w * t);
    const root = Math.sqrt(1 - zeta * zeta);
    const wd = w * root;
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta / root) * Math.sin(wd * t));
  };
  const N = 48;
  let body = "";
  let shadow = "";
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = i === N ? 1 : spring(t);
    const v = (spring(t + 0.01) - spring(Math.max(0, t - 0.01))) / 0.02;
    const pct = (t * 100).toFixed(2) + "%";
    const fade = Math.min(1, t * 8).toFixed(3);
    let tf = "";
    if (direction === "up") {
      const y = Math.min(0, (1 - x) * -1.7);
      const over = Math.max(0, x - 1);
      const fall = x < 1 ? Math.min(0.14, Math.abs(v) * 0.012) : 0;
      const sy = i === N ? 1 : Math.max(0.62, 1 - over * 2.6) + fall;
      const sx = i === N ? 1 : 1 + (1 - sy) * 0.85;
      tf = "translateY(" + y.toFixed(4) + "em) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
    } else if (direction === "down") {
      const sy = Math.max(0, x);
      const sx = i === N ? 1 : 1 + (1 - Math.min(1, x)) * 0.35 - Math.max(0, x - 1) * 0.5;
      tf = "scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
    } else {
      tf = "scale(" + Math.max(0, x).toFixed(4) + ") rotate(" + ((1 - x) * -14).toFixed(3) + "deg)";
    }
    body += pct + "{transform:" + tf + ";opacity:" + fade + "}";
    const lift = Math.min(1, Math.max(0, x));
    shadow += pct + "{transform:scaleX(" + (0.3 + 0.7 * lift).toFixed(4) + ");opacity:" + (lift * Math.min(1, t * 8)).toFixed(3) + "}";
  }
  return "@keyframes " + name + "-in{" + body + "}@keyframes " + name + "-shadow{" + shadow + "}";
}

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .15  0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";

/**
 * Static styles. Inputs on .elr-stage: --elr-accent (gummy), --elr-size, --elr-font.
 * Each letter sits in a .elr-slot with its own contact shadow on the floor.
 */
export const ELR_CSS = `.elr-stage { position: relative; display: grid; place-items: center; overflow: hidden; isolation: isolate; container-type: inline-size;
  background:
    radial-gradient(60% 55% at 22% 8%, rgba(255, 250, 244, .95), transparent 70%),
    radial-gradient(70% 40% at 50% 74%, rgba(255, 236, 224, .55), transparent 75%),
    linear-gradient(180deg, #f7d6c3 0%, #f9dfcf 46%, #f1c6ae 74%, #e6af95 100%); }
.elr-stage::before { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none;
  background: radial-gradient(110% 90% at 50% 45%, transparent 55%, rgba(120, 42, 30, .22) 100%); }
.elr-stage::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background-image: ${GRAIN}; opacity: .2; mix-blend-mode: multiply; }
.elr-text { position: relative; z-index: 1; margin: 0; padding: 0 5cqw; text-align: center; font-family: var(--elr-font); font-weight: 800; font-variation-settings: "opsz" 96; letter-spacing: -.025em; line-height: 1.04;
  font-size: min(var(--elr-size), var(--elr-fit, 16cqw)); }
.elr-visual { display: block; transition: opacity .5s cubic-bezier(.3,0,.2,1), transform .5s cubic-bezier(.3,0,.2,1); }
.elr-visual[data-leaving] { opacity: 0; transform: translateY(.08em) scale(.985); }
.elr-word { display: inline-block; white-space: nowrap; }
.elr-slot { position: relative; display: inline-block; }
.elr-letter { position: relative; z-index: 1; display: inline-block; transform-origin: 50% 100%; color: var(--elr-accent);
  text-shadow:
    0 .03em 0 color-mix(in srgb, var(--elr-accent) 72%, #4a0716),
    0 .055em 0 color-mix(in srgb, var(--elr-accent) 55%, #3a0612),
    -.02em -.015em .02em rgba(255, 240, 236, .55),
    0 .12em .18em color-mix(in srgb, var(--elr-accent) 35%, transparent); }
.elr-letter::before { content: attr(data-ch); position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(172deg, rgba(255,255,255,.92) 0%, rgba(255,255,255,.35) 22%, transparent 40%, transparent 72%, rgba(255, 205, 190, .5) 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; }
.elr-shadow { position: absolute; left: 6%; right: 6%; bottom: .02em; height: .14em; z-index: 0; border-radius: 50%; transform-origin: 50% 50%;
  background: radial-gradient(closest-side, rgba(110, 28, 34, .42), rgba(110, 28, 34, .12) 60%, transparent); filter: blur(.02em); }
.elr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.elr-hint { position: absolute; left: 20px; bottom: 16px; z-index: 4; margin: 0; font: 500 12px/1.3 ui-sans-serif, system-ui, sans-serif; color: rgba(90, 40, 34, .55); }
@media (prefers-reduced-motion: reduce) { .elr-letter, .elr-shadow { animation: none !important; } .elr-visual { transition: none; } }`;

export const ELR_FONT = "'Bricolage Grotesque', 'Arial Rounded MT Bold', ui-rounded, system-ui, sans-serif";
export const ELR_FONT_HREF = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap";

/** Font size (cqw) at which the line fills ~86% of the container. */
export function elrFit(text: string): number {
  const chars = Array.from(text).length || 1;
  return Number(Math.min(22, 86 / (chars * 0.56 + 0.4)).toFixed(2));
}

export function elrName(direction: string, bounce: number): string {
  return `elr-${direction}-${Math.round(bounce * 100)}`;
}

export const entry: LibraryEntry = {
  key: "elastic-letter-reveal",
  name: "Elastic letter reveal",
  group: "typography",
  summary: "Glossy gummy letters drop onto a peach studio floor one by one, squash on impact and wobble to rest.",
  description:
    "Each letter is a little piece of gummy candy. It falls into place with a short stagger, stretches as it drops, squashes when it hits the floor and wobbles back to its shape, while its soft contact shadow tightens underneath as it lands. The motion comes from a real damped spring: the bounce control changes the damping ratio and the curve is resampled into CSS keyframes, so impact, rebound and settle all follow the same physics.\n\nThe material is built from type alone: a translucent raspberry body, an extruded underside, a bright specular streak from the key light and a warm rim at the base, photographed on a seamless peach sweep with a soft vignette and fine grain.\n\nThe runtime cost is zero JavaScript per frame; the browser runs CSS animations on transform and opacity. Choose between dropping onto the floor, popping up out of it, or inflating in place. It suits launch moments, playful product names and section openers.",
  controls,
  generate(values) {
    const text = str(values, "text", "Sour peach") || "Sour peach";
    const accent = color(values, "color", "#f2335a");
    const fontSize = num(values, "fontSize", 150);
    const dirRaw = str(values, "direction", "up");
    const direction = ELR_DIRECTIONS.includes(dirRaw) ? dirRaw : "up";
    const bounce = num(values, "bounce", 0.6);
    const duration = num(values, "duration", 1300);
    const stagger = num(values, "stagger", 70);
    const name = elrName(direction, bounce);

    const react = `"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

/*
 * Fonts: Bricolage Grotesque 800 loads once from Google Fonts. With next/font, load it, pass its name via fontFamily and delete FONT_HREF.
 */
const FONT_HREF = ${lit(ELR_FONT_HREF)};

const CSS = ${lit(ELR_CSS)};

${toTs(KEYFRAMES_SRC)}

export interface ElasticLetterRevealProps {
  text?: string;
  /** Colour of the gummy. */
  color?: string;
  /** Largest font size in px; the line also shrinks to fit its container. */
  fontSize?: number;
  /** "up" drops onto the floor, "down" pops up out of it, "scale" inflates in place. */
  direction?: "up" | "down" | "scale";
  /** 0 – 1: spring bounciness. */
  bounce?: number;
  /** Milliseconds for one letter's spring. */
  duration?: number;
  /** Milliseconds between letters. */
  stagger?: number;
  /** Replay every N ms after the letters settle. 0 plays once. */
  loopDelay?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
}

export function ElasticLetterReveal({
  text = ${lit(text)},
  color = "${accent}",
  fontSize = ${fontSize},
  direction = "${direction}",
  bounce = ${n(bounce, 2)},
  duration = ${duration},
  stagger = ${stagger},
  loopDelay = 2400,
  fontFamily = ${lit(ELR_FONT)},
  className,
  style,
}: ElasticLetterRevealProps) {
  const [run, setRun] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const words = text.split(/\\s+/).filter(Boolean);
  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  const letterCount = words.reduce((s, w) => s + Array.from(w).length, 0);
  const name = "elr-" + direction + "-" + Math.round(bounce * 100);
  const keyframes = useMemo(() => gummyKeyframes(bounce, direction, name), [bounce, direction, name]);

  useEffect(() => {
    if (!loopDelay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const settle = duration + stagger * letterCount + loopDelay;
    const a = window.setTimeout(() => setLeaving(true), settle);
    const b = window.setTimeout(() => {
      setLeaving(false);
      setRun((r) => r + 1);
    }, settle + 550);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [run, loopDelay, duration, stagger, letterCount]);

  const chars = Array.from(text).length || 1;
  const fit = Math.min(22, 86 / (chars * 0.56 + 0.4)).toFixed(2) + "cqw";
  const vars = { "--elr-accent": color, "--elr-size": fontSize + "px", "--elr-font": fontFamily, "--elr-fit": fit } as CSSProperties;
  let index = 0;
  return (
    <div className={"elr-stage " + (className ?? "")} style={{ minHeight: 360, ...vars, ...style }}>
      <style>{CSS + keyframes}</style>
      <p className="elr-text">
        <span className="elr-sr">{text}</span>
        <span key={run} className="elr-visual" aria-hidden="true" data-leaving={leaving ? "" : undefined}>
          {words.map((word, wi) => (
            <span key={wi}>
              <span className="elr-word">
                {Array.from(word).map((ch, ci) => {
                  const timing = duration + "ms linear " + index++ * stagger + "ms both";
                  return (
                    <span key={ci} className="elr-slot">
                      <span className="elr-shadow" style={{ animation: name + "-shadow " + timing }} />
                      <span className="elr-letter" data-ch={ch} style={{ animation: name + "-in " + timing }}>
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>
              {wi < words.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      </p>
    </div>
  );
}
`;

    let idx = 0;
    const markup = text
      .split(/\s+/)
      .filter(Boolean)
      .map(
        (word) =>
          `<span class="elr-word">${Array.from(word)
            .map((ch) => `<span class="elr-slot" style="--d:${idx++ * stagger}ms"><span class="elr-shadow"></span><span class="elr-letter" data-ch="${html(ch)}">${html(ch)}</span></span>`)
            .join("")}</span>`,
      )
      .join(" ");
    const settle = duration + stagger * idx + 2400;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Elastic letter reveal</title>
<!-- Bricolage Grotesque 800 from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(ELR_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; background: #f7d6c3; }
  .elr-stage { height: 100%; --elr-accent: ${accent}; --elr-size: ${fontSize}px; --elr-font: ${ELR_FONT}; --elr-fit: ${elrFit(text)}cqw; }
${ELR_CSS}
  .elr-letter { animation: ${name}-in ${duration}ms linear var(--d) both; }
  .elr-shadow { animation: ${name}-shadow ${duration}ms linear var(--d) both; }
  .elr-replay { position: fixed; right: 16px; bottom: 14px; z-index: 5; font: 500 13px/1 system-ui, sans-serif; padding: 9px 14px; border-radius: 999px; border: 0; background: #2a1014; color: #ffe9e0; cursor: pointer; }
</style>
<style>${gummyKeyframes(bounce, direction, name)}</style>
</head>
<body>
<div class="elr-stage">
  <p class="elr-text"><span class="elr-sr">${html(text)}</span><span class="elr-visual" aria-hidden="true">${markup}</span></p>
  <p class="elr-hint">Press Replay to drop the letters again</p>
</div>
<button class="elr-replay" type="button">Replay</button>
<script>
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = 0;
  function replay() {
    const visual = document.querySelector(".elr-visual");
    const fresh = visual.cloneNode(true);
    fresh.removeAttribute("data-leaving");
    visual.replaceWith(fresh);
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (reduced) return;
    timer = setTimeout(() => {
      document.querySelector(".elr-visual").setAttribute("data-leaving", "");
      timer = setTimeout(replay, 550);
    }, ${settle});
  }
  document.querySelector(".elr-replay").addEventListener("click", replay);
  schedule();
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy elastic-letter-reveal.tsx into your components folder.",
    "It loads Bricolage Grotesque from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <ElasticLetterReveal /> where the heading should appear and give it a height (it defaults to a 360px minimum).",
    "Set loopDelay={0} to play the entrance once.",
  ],
  usage: `<ElasticLetterReveal text="Sour peach" color="#f2335a" direction="up" className="h-[70svh]" />`,
  accessibility:
    "The sentence is exposed once as visually hidden text; the per-letter spans and their shadows are aria-hidden so screen readers do not spell it out. With prefers-reduced-motion the letters render at rest with no animation and the loop does not run. The HTML version's replay control is a real button.",
  browserNotes:
    "CSS keyframe animations, color-mix(), background-clip: text and container query units: Chrome and Edge 111+, Firefox 113+, Safari 16.4+.",
  tags: ["text", "letters", "spring", "entrance", "css", "playful"],
  tier: "free",
  tone: "light",
};
