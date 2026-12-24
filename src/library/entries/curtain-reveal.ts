import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, num, str } from "./_shared";

const DIRECTIONS = ["up", "down", "split"];

const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "The lark ascends", maxLength: 40 },
  { name: "panels", label: "Panels", type: "range", min: 3, max: 12, step: 1, default: 7 },
  { name: "panelColor", label: "Velvet", type: "color", default: "#8c1c2b" },
  { name: "accent", label: "Gold trim", type: "color", default: "#d9a441" },
  {
    name: "direction",
    label: "Direction",
    type: "select",
    options: [
      { value: "up", label: "Lift up" },
      { value: "down", label: "Drop down" },
      { value: "split", label: "Alternate" },
    ],
    default: "up",
  },
  { name: "duration", label: "Panel duration", type: "range", min: 400, max: 2000, step: 50, default: 1050, unit: "ms" },
  { name: "stagger", label: "Stagger", type: "range", min: 0, max: 200, step: 5, default: 65, unit: "ms" },
];

function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function shade(hex: string, k: number): string {
  return "#" + rgbOf(hex).map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)).toString(16).padStart(2, "0")).join("");
}

/** Colour variables shared by the preview and both outputs. */
export function curtainVars(panelColor: string, accent: string): Record<string, string> {
  return {
    "--cr-panel": panelColor,
    "--cr-panel-2": shade(panelColor, -0.18),
    "--cr-accent": accent,
    "--cr-accent-hi": shade(accent, 0.45),
    "--cr-accent-lo": shade(accent, -0.35),
  };
}

/** Static styles. Timing is set per element inline; colours come from the --cr-* variables. */
export const CURTAIN_CSS = `.cr { overflow: hidden; container-type: size; background: #efe2cb; }
.cr-stage { position: absolute; inset: 0; }
.cr-scene { position: absolute; inset: 0; display: grid; place-items: center; padding: 6cqh 8cqw; text-align: center; overflow: hidden; }
.cr-bg { position: absolute; inset: -8%; background: radial-gradient(42% 50% at 50% 46%, #fff8ea, transparent 72%), radial-gradient(70% 40% at 50% 112%, color-mix(in srgb, var(--cr-accent) 35%, transparent), transparent 70%), radial-gradient(130% 100% at 50% 45%, transparent 50%, rgba(80,40,20,.35)), linear-gradient(180deg, #f2e6d0, #e3cfae); animation: cr-zoom var(--cr-total, 2s) cubic-bezier(.2,.8,.2,1) both; }
.cr-bg::after { content: ""; position: absolute; inset: 0; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .15 0 0 0 .14 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
.cr-content { position: relative; animation: cr-rise 1100ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1) both; }
.cr-kicker { display: inline-flex; align-items: center; gap: .7em; margin-bottom: 2.4cqh; font-size: clamp(12px, 2.6cqh, 16px); font-weight: 600; color: #7a5a3a; }
.cr-kicker::before, .cr-kicker::after { content: ""; width: 2.4em; height: 1px; background: var(--cr-accent); }
.cr-title { margin: 0; padding-bottom: .08em; font-weight: 800; letter-spacing: -0.045em; line-height: .92; font-size: clamp(30px, 11cqw, 140px); color: var(--cr-panel); text-wrap: balance; text-shadow: 0 1px 0 rgba(255,255,255,.6), 0 14px 30px rgba(90,30,20,.18); }
.cr-rule { display: block; width: 18cqw; height: 2px; margin: 3cqh auto 0; background: linear-gradient(90deg, transparent, var(--cr-accent), transparent); }
.cr-panels { position: absolute; inset: 0; display: flex; }
.cr-panel { position: relative; flex: 1; height: 100%; margin-right: -1px; background: linear-gradient(90deg, rgba(0,0,0,.42), rgba(255,255,255,.1) 32%, rgba(255,255,255,.16) 46%, rgba(0,0,0,.08) 70%, rgba(0,0,0,.45)), radial-gradient(120% 60% at 30% 0%, rgba(255,255,255,.12), transparent 60%), linear-gradient(180deg, var(--cr-panel), var(--cr-panel-2)); animation: cr-lift 1s cubic-bezier(.7,0,.2,1) both; }
.cr-panel::before { content: ""; position: absolute; inset: 0; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .15 0 0 0 .14 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); opacity: .7; mix-blend-mode: overlay; }
.cr-panel::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: clamp(8px, 2.4cqh, 16px); background: repeating-linear-gradient(90deg, var(--cr-accent) 0 2px, var(--cr-accent-lo) 2px 4px); box-shadow: 0 -2px 0 var(--cr-accent-hi), 0 4px 8px rgba(40,10,10,.4); }
.cr-panel.is-down { --cr-to: 101%; }
.cr-panel.is-down::after { top: 0; bottom: auto; box-shadow: 0 2px 0 var(--cr-accent-hi), 0 -4px 8px rgba(40,10,10,.4); }
.cr-replay { position: absolute; right: 16px; bottom: 16px; z-index: 2; padding: 8px 15px; border-radius: 999px; border: 0; background: #2a1414; color: #f6ead6; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 8px 16px -8px rgba(40,10,10,.5); }
.cr-replay:focus-visible { outline: 2px solid #2a1414; outline-offset: 3px; }
@keyframes cr-lift { from { transform: translateY(0); } to { transform: translateY(var(--cr-to, -101%)); } }
@keyframes cr-rise { from { opacity: 0; transform: translateY(6cqh) scale(.94); } to { opacity: 1; transform: none; } }
@keyframes cr-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
@keyframes cr-fade { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .cr-panels { display: none; } .cr-bg { animation: none; } .cr-content { animation: cr-fade 300ms ease-out both; } }`;

export function curtainTiming(panels: number, duration: number, stagger: number) {
  const total = duration + stagger * (panels - 1);
  return { total, contentDelay: Math.round(stagger * (panels - 1) * 0.5 + duration * 0.45) };
}

function varsCss(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

export const entry: LibraryEntry = {
  key: "curtain-reveal",
  name: "Curtain reveal",
  group: "transition",
  summary: "Velvet theatre curtain panels with gold fringe lift one after another to reveal an opening-night playbill under a warm stage light.",
  description:
    "Curtain reveal covers its content with a row of solid panels, then slides each one away with a shared ease and a small delay between neighbours. The concept is an opening night: every panel is a fold of oxblood velvet with a gold fringe along its trailing edge, so the wave reads like a theatre curtain lifting in sections onto a cream playbill under a warm stage light. Panels can lift up, drop down or alternate.\n\nBehind them the scene settles from a slight zoom while layered colour glows and a fine grain give it depth, and the headline rises out of a soft blur just as the curtain clears its centre. It is pure CSS keyframes with inline timing, so it costs nothing after the animation ends.\n\nReplaying is a remount: change the key (or press the replay button) and the sequence runs again from the top. Pass children to reveal your own content instead of the headline.",
  controls,
  generate(values) {
    const headline = str(values, "headline", "The lark ascends") || "The lark ascends";
    const panels = Math.round(num(values, "panels", 7));
    const panelColor = color(values, "panelColor", "#8c1c2b");
    const accent = color(values, "accent", "#d9a441");
    const dir = str(values, "direction", "up");
    const direction = DIRECTIONS.includes(dir) ? dir : "split";
    const duration = num(values, "duration", 1050);
    const stagger = num(values, "stagger", 65);
    const { total, contentDelay } = curtainTiming(panels, duration, stagger);
    const vars = curtainVars(panelColor, accent);

    const react = `"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

const CSS = ${lit(CURTAIN_CSS)};

export interface CurtainRevealProps {
  headline?: string;
  kicker?: string;
  /** Replaces the default headline scene. */
  children?: ReactNode;
  panels?: number;
  direction?: "up" | "down" | "split";
  /** Milliseconds per panel. */
  duration?: number;
  /** Milliseconds between neighbouring panels. */
  stagger?: number;
  showReplay?: boolean;
  className?: string;
}

/** Curtain and accent colours generated from your settings. */
const VARS = ${JSON.stringify(vars, null, 2)};

export function CurtainReveal({
  headline = ${lit(headline)},
  kicker = "Opening night",
  children,
  panels = ${panels},
  direction = "${direction}",
  duration = ${duration},
  stagger = ${stagger},
  showReplay = true,
  className,
}: CurtainRevealProps) {
  const [run, setRun] = useState(0);
  const total = duration + stagger * (panels - 1);
  const contentDelay = Math.round(stagger * (panels - 1) * 0.5 + duration * 0.45);

  return (
    <div className={"cr " + (className ?? "")} style={{ position: "relative", minHeight: 360, fontFamily: "system-ui, sans-serif", ...VARS, "--cr-total": total + 600 + "ms" } as CSSProperties}>
      <style>{CSS}</style>
      <div key={run} className="cr-stage">
        <div className="cr-scene">
          <div className="cr-bg" aria-hidden="true" />
          <div className="cr-content" style={{ animationDelay: contentDelay + "ms" }}>
            {children ?? (
              <>
                <span className="cr-kicker">{kicker}</span>
                <p className="cr-title">{headline}</p>
                <span className="cr-rule" aria-hidden="true" />
              </>
            )}
          </div>
        </div>
        <div className="cr-panels" aria-hidden="true">
          {Array.from({ length: panels }, (_, i) => {
            const down = direction === "down" || (direction === "split" && i % 2 === 1);
            return <div key={i} className={"cr-panel" + (down ? " is-down" : "")} style={{ animationDuration: duration + "ms", animationDelay: i * stagger + "ms" }} />;
          })}
        </div>
      </div>
      {showReplay && (
        <button type="button" className="cr-replay" onClick={() => setRun((r) => r + 1)}>
          Raise the curtain again
        </button>
      )}
    </div>
  );
}
`;

    const panelsHtml = Array.from({ length: panels }, (_, i) => {
      const down = direction === "down" || (direction === "split" && i % 2 === 1);
      return `<div class="cr-panel${down ? " is-down" : ""}" style="animation-duration: ${duration}ms; animation-delay: ${i * stagger}ms"></div>`;
    }).join("\n      ");

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Curtain reveal</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; background: #0a0610; }
  .cr { position: relative; height: 100%; ${varsCss(vars)} --cr-total: ${total + 600}ms; }
${CURTAIN_CSS}
</style>
</head>
<body>
<div class="cr">
  <div class="cr-stage">
    <div class="cr-scene">
      <div class="cr-bg" aria-hidden="true"></div>
      <div class="cr-content" style="animation-delay: ${contentDelay}ms"><span class="cr-kicker">Opening night</span><p class="cr-title">${html(headline)}</p><span class="cr-rule" aria-hidden="true"></span></div>
    </div>
    <div class="cr-panels" aria-hidden="true">
      ${panelsHtml}
    </div>
  </div>
  <button class="cr-replay" type="button">Raise the curtain again</button>
</div>
<script>
(() => {
  const root = document.querySelector(".cr");
  root.querySelector(".cr-replay").addEventListener("click", () => {
    const stage = root.querySelector(".cr-stage");
    // Re-inserting a clone restarts every CSS animation inside it.
    stage.replaceWith(stage.cloneNode(true));
  });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy curtain-reveal.tsx into your components folder.", "Render <CurtainReveal /> in a container with a height; pass children to reveal your own content."],
  usage: `<CurtainReveal className="h-[70vh]" headline="The lark ascends" direction="split" />`,
  accessibility:
    "Curtain panels and the backdrop are aria-hidden and never cover content for assistive technology; the headline is real text. With prefers-reduced-motion the panels and zoom are skipped and the content simply fades in. The replay control is a native <button> with a visible label.",
  browserNotes:
    "CSS keyframes and transforms, a custom property inside a keyframe, container query units for type (Safari 16+) and color-mix() for one backdrop glow (all evergreen browsers since 2023).",
  tags: ["curtain", "reveal", "intro", "css", "stagger"],
  tier: "free",
  tone: "light",
};
