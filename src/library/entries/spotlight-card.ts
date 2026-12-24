import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, num, str } from "./_shared";

const controls: ControlDef[] = [
  { name: "title", label: "Title", type: "text", default: "Night exposures", maxLength: 40 },
  { name: "accent", label: "Light colour", type: "color", default: "#ffb25c" },
  { name: "size", label: "Spotlight size", type: "range", min: 120, max: 520, step: 10, default: 340, unit: "px" },
  { name: "intensity", label: "Intensity", type: "range", min: 0.15, max: 1, step: 0.05, default: 0.8 },
  { name: "radius", label: "Corner radius", type: "range", min: 0, max: 32, step: 1, default: 22, unit: "px" },
  { name: "borderWidth", label: "Border width", type: "range", min: 1, max: 4, step: 0.5, default: 1.5, unit: "px" },
];

function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Rotates a colour's hue by `deg`, keeping saturation and lightness. */
function hueShift([r, g, b]: [number, number, number], deg: number): [number, number, number] {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const m = [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ];
  const cl = (v: number) => Math.round(Math.max(0, Math.min(255, v)));
  return [cl(m[0] * r + m[1] * g + m[2] * b), cl(m[3] * r + m[4] * g + m[5] * b), cl(m[6] * r + m[7] * g + m[8] * b)];
}

/** CSS custom properties for the grid. Colours are "r,g,b" triplets used inside rgba(). */
export function spotVars(accent: string, size: number, intensity: number, radius: number, borderWidth: number): Record<string, string> {
  const a = rgbOf(accent);
  const b = hueShift(a, -32);
  return {
    "--sc-acc": a.join(","),
    "--sc-acc2": b.join(","),
    "--sc-size": `${size}px`,
    "--sc-int": String(Number(intensity.toFixed(3))),
    "--sc-r": `${radius}px`,
    "--sc-bw": `${borderWidth}px`,
  };
}

export const SPOT_CSS = `.sc-root { container-type: size; display: grid; place-items: center; overflow: hidden; color: #f3e9d8; background: radial-gradient(120% 100% at 50% 45%, transparent 45%, rgba(0,0,0,.5)), radial-gradient(70% 60% at 18% 8%, #4a4037, transparent 62%), linear-gradient(160deg, #2f2924, #1a1714); }
.sc-root::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,226,190,.42) 1.1px, transparent 1.7px); background-size: 22px 22px; -webkit-mask-image: radial-gradient(calc(var(--sc-size) * 1.3) circle at var(--gx, 50%) var(--gy, 40%), #000, transparent 70%); mask-image: radial-gradient(calc(var(--sc-size) * 1.3) circle at var(--gx, 50%) var(--gy, 40%), #000, transparent 70%); pointer-events: none; }
.sc-grid { position: relative; display: grid; grid-template-columns: 1.35fr 1fr; grid-template-rows: 1fr 1fr; gap: clamp(8px, 2.4cqh, 16px); width: min(92cqw, 780px); height: min(86cqh, 460px); }
.sc-card { position: relative; border-radius: var(--sc-r); padding: var(--sc-bw); background: radial-gradient(calc(var(--sc-size) * .8) circle at var(--x, 50%) var(--y, 30%), rgba(255,255,255, calc(var(--o, .8) * var(--sc-int) * .95)), rgba(var(--sc-acc), calc(var(--o, .8) * var(--sc-int))) 14%, rgba(var(--sc-acc2), calc(var(--o, .8) * var(--sc-int) * .6)) 42%, transparent 72%), rgba(255,240,220,.1); box-shadow: 0 1px 1px rgba(0,0,0,.5), 0 24px 40px -22px rgba(0,0,0,.85); }
.sc-main { grid-row: span 2; }
.sc-inner { position: relative; box-sizing: border-box; height: 100%; overflow: hidden; display: flex; flex-direction: column; gap: clamp(6px, 2.2cqh, 14px); padding: clamp(12px, 4.4cqh, 28px); border-radius: max(0px, calc(var(--sc-r) - var(--sc-bw))); background: radial-gradient(var(--sc-size) circle at var(--x, 50%) var(--y, 30%), rgba(var(--sc-acc), calc(var(--o, .8) * var(--sc-int) * .55)), rgba(var(--sc-acc2), calc(var(--o, .8) * var(--sc-int) * .2)) 40%, transparent 68%), repeating-linear-gradient(90deg, rgba(255,240,220,.025) 0 1px, transparent 1px 3px), linear-gradient(170deg, #3b352f, #24201c 70%); box-shadow: inset 0 1px 0 rgba(255,240,220,.12); }
.sc-orb { position: absolute; right: -18%; top: -22%; width: 70%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, rgba(var(--sc-acc), .9), rgba(var(--sc-acc2), .55) 45%, transparent 70%); filter: blur(28px); opacity: .55; pointer-events: none; }
.sc-badge { position: relative; display: grid; place-items: center; width: clamp(28px, 10cqh, 48px); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff1dc, rgb(var(--sc-acc)) 45%, rgb(var(--sc-acc2))); box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 10px 26px -8px rgba(var(--sc-acc), .8); }
.sc-badge svg { width: 56%; height: 56%; }
.sc-title { position: relative; margin: auto 0 0; font-weight: 700; letter-spacing: -0.035em; line-height: 1; font-size: clamp(18px, 9.5cqh, 44px); }
.sc-body { position: relative; margin: 0; max-width: 34ch; font-size: clamp(11px, 3.4cqh, 15px); line-height: 1.5; color: rgba(243,233,216,.64); }
.sc-btn { position: relative; align-self: flex-start; font: inherit; font-size: clamp(11px, 3.2cqh, 14px); font-weight: 600; color: #fff4e2; transition: transform .5s linear(0, .2 4%, .7 11%, 1.08 19%, 1.14 24%, 1.06 34%, .98 45%, 1.005 60%, 1); padding: .6em 1.1em; border-radius: 999px; border: 1px solid rgba(var(--sc-acc), .55); background: rgba(var(--sc-acc), .12); cursor: pointer; }
.sc-btn:active { transform: scale(.94); transition-duration: .1s; }
.sc-btn[aria-pressed="true"] { color: #2a2018; background: linear-gradient(135deg, rgba(var(--sc-acc), .7), rgba(var(--sc-acc2), .7)); border-color: transparent; }
.sc-label { position: relative; margin: 0; font-size: clamp(10px, 3cqh, 13px); color: rgba(243,233,216,.6); }
.sc-stat { position: relative; margin: 0; font-weight: 700; letter-spacing: -0.04em; line-height: 1; font-size: clamp(18px, 9cqh, 42px); background: linear-gradient(180deg, #fff4e2, rgba(var(--sc-acc), 1)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sc-bars { position: relative; display: flex; align-items: flex-end; gap: 3%; height: 30%; margin-top: auto; }
.sc-bars i { flex: 1; border-radius: 3px; background: linear-gradient(180deg, rgb(var(--sc-acc)), rgba(var(--sc-acc2), .25)); }
.sc-spark { position: relative; width: 100%; height: 36%; margin-top: auto; overflow: visible; }
.sc-root::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; mix-blend-mode: screen; background: radial-gradient(calc(var(--sc-size) * .55) circle at var(--gx, 50%) var(--gy, 40%), rgba(var(--sc-acc), calc(var(--o, .8) * var(--sc-int) * .5)), rgba(var(--sc-acc2), calc(var(--o, .8) * var(--sc-int) * .16)) 45%, transparent 72%); }
@container (max-height: 300px) { .sc-body { display: none; } }`;

const BARS = [42, 64, 50, 78, 58, 90, 70, 96, 62, 84, 74, 100];

/** Markup for the three cards. `jsx` switches attribute syntax for React output. */
function cardsMarkup(jsx: boolean, titleExpr: string, button: string): string {
  const cls = jsx ? "className" : "class";
  const bars = BARS.map((v) => (jsx ? `<i style={{ height: "${v}%" }} />` : `<i style="height: ${v}%"></i>`)).join("");
  const sw = jsx ? "strokeWidth" : "stroke-width";
  const slc = jsx ? "strokeLinecap" : "stroke-linecap";
  const slj = jsx ? "strokeLinejoin" : "stroke-linejoin";
  const stop = (v: string) => (jsx ? `style={{ stopColor: "rgb(var(${v}))" }}` : `style="stop-color: rgb(var(${v}))"`);
  const gradId = jsx ? "{sparkId}" : '"sc-spark"';
  const gradUrl = jsx ? '{"url(#" + sparkId + ")"}' : '"url(#sc-spark)"';
  const ah = jsx ? 'aria-hidden="true"' : 'aria-hidden="true"';
  return `<article ${cls}="sc-card sc-main">
          <div ${cls}="sc-inner">
            <span ${cls}="sc-orb" ${ah}></span>
            <span ${cls}="sc-badge" ${ah}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#2a2018" ${sw}="1.8" ${slj}="round"><circle cx="12" cy="12" r="7.5" /><path d="M12 4.5 14.5 10M19.5 12l-5 2M12 19.5 9.5 14M4.5 12l5-2" /></svg>
            </span>
            <h3 ${cls}="sc-title">${titleExpr}</h3>
            <p ${cls}="sc-body">A tungsten torch sweeps over brushed-metal plates and catches the edge of every one it passes.</p>
            ${button}
          </div>
        </article>
        <article ${cls}="sc-card">
          <div ${cls}="sc-inner">
            <p ${cls}="sc-label">Shutter speed</p>
            <p ${cls}="sc-stat">1/250</p>
            <div ${cls}="sc-bars" ${ah}>${bars}</div>
          </div>
        </article>
        <article ${cls}="sc-card">
          <div ${cls}="sc-inner">
            <p ${cls}="sc-label">Colour temperature</p>
            <p ${cls}="sc-stat">3200 K</p>
            <svg ${cls}="sc-spark" viewBox="0 0 120 40" preserveAspectRatio="none" ${ah}>
              <defs><linearGradient id=${gradId} x1="0" x2="1"><stop offset="0" ${stop("--sc-acc2")} /><stop offset="1" ${stop("--sc-acc")} /></linearGradient></defs>
              <path d="M0 30 C12 28 16 12 28 16 S44 34 58 24 S78 6 90 12 S108 20 120 4" fill="none" stroke=${gradUrl} ${sw}="3" ${slc}="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </article>`.replace(/vectorEffect/g, jsx ? "vectorEffect" : "vector-effect");
}

/** Light-following loop, shared by the React and HTML outputs. Requires `root`, `grid`, `cards`, `reduced`, `pointer`, `focused`. */
const LIGHT = `let w = grid.offsetWidth;
  let h = grid.offsetHeight;
  let x = w * 0.3;
  let y = h * 0.3;
  let o = 0.8;
  let vx = 0;
  let vy = 0;
  function frame(t, dt) {
    let tx, ty, to = 1;
    if (pointer.active) { tx = pointer.x; ty = pointer.y; }
    else if (focused.on) { tx = w * 0.3; ty = h * 0.5; }
    else if (reduced) { tx = w * 0.3; ty = h * 0.3; to = 0.85; }
    else {
      // Idle: a slow Lissajous wander across the whole grid so it never looks switched off.
      tx = w * (0.5 + Math.cos(t * 0.45 + 2.2) * 0.4);
      ty = h * (0.5 + Math.sin(t * 0.73 - 0.5) * 0.36);
      to = 0.9;
    }
    const k = reduced || dt === 0 ? 1 : 1 - Math.exp(-dt * 7);
    if (k === 1) { x = tx; y = ty; vx = 0; vy = 0; }
    else {
      // A slightly under-damped spring, so the torch swings past the pointer and settles back.
      vx += ((tx - x) * 70 - vx * 12) * dt;
      vy += ((ty - y) * 70 - vy * 12) * dt;
      x += vx * dt;
      y += vy * dt;
    }
    o += (to - o) * k;
    root.style.setProperty("--gx", (grid.offsetLeft + x).toFixed(1) + "px");
    root.style.setProperty("--gy", (grid.offsetTop + y).toFixed(1) + "px");
    root.style.setProperty("--o", o.toFixed(3));
    for (const card of cards) {
      card.style.setProperty("--x", (x - card.offsetLeft).toFixed(1) + "px");
      card.style.setProperty("--y", (y - card.offsetTop).toFixed(1) + "px");
      card.style.setProperty("--o", o.toFixed(3));
    }
  }`;

function varsCss(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

export const entry: LibraryEntry = {
  key: "spotlight-card",
  name: "Spotlight card",
  group: "interactive",
  summary: "Three brushed-metal plates in a dark studio, swept by one tungsten torch that swings after your pointer and catches every rim it passes.",
  description:
    "Spotlight card draws two radial gradients from the same point on every card: a strong two-tone one in the thin border layer and a faint one on the surface. Because all cards share one light, it travels across the whole grid, catching each rim in turn, while a dot grid behind the cards is revealed only where the light falls.\n\nThe concept is a photographer checking plates with a torch: warm tungsten light on brushed gunmetal in a dark umber studio. The light rides a slightly under-damped spring, so it swings past the pointer and settles back. Touch drags move it too. When nothing is pointing at the grid the light wanders slowly on its own, and when anything inside has keyboard focus it settles on the main card, so keyboard users get the same moment of emphasis.\n\nThe effect is pure CSS gradients driven by a few custom properties, so the content inside each card stays ordinary, selectable markup. Swap the sample stats for your own.",
  controls,
  generate(values) {
    const title = str(values, "title", "Night exposures") || "Night exposures";
    const accent = color(values, "accent", "#ffb25c");
    const size = num(values, "size", 340);
    const intensity = num(values, "intensity", 0.8);
    const radius = num(values, "radius", 22);
    const borderWidth = num(values, "borderWidth", 1.5);
    const vars = spotVars(accent, size, intensity, radius, borderWidth);
    const lightTs = LIGHT.replace("function frame(t, dt) {", "const frame = (t: number, dt: number) => {").replace("let tx, ty, to = 1;", "let tx: number, ty: number, to = 1;");

    const reactButton = `<button type="button" className="sc-btn" aria-pressed={saved} onClick={() => setSaved((s) => !s)}>
              {saved ? "Pinned to the wall" : "Pin this frame"}
            </button>`;

    const react = `"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface SpotlightGridProps {
  title?: string;
  /** Light colour; a second tone is derived by rotating its hue. */
  accent?: string;
  className?: string;
}

const CSS = ${lit(SPOT_CSS)};

/** Generated from your settings: light colours, size, intensity, radius and border width. */
const VARS = ${JSON.stringify(vars, null, 2)} as CSSProperties;

export function SpotlightGrid({ title = ${lit(title)}, className }: SpotlightGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef({ on: false });
  const redrawRef = useRef<() => void>(() => {});
  const [saved, setSaved] = useState(false);
  const sparkId = "sc-spark-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const root = rootRef.current;
    const grid = gridRef.current;
    if (!root || !grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".sc-card"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    const focused = focusRef.current;
    ${lightTs}
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = true;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      frame(time, dt);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (reduced || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    redrawRef.current = () => {
      if (!raf) frame(time, 0);
    };
    const move = (e: PointerEvent) => {
      const r = grid.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
      redrawRef.current();
    };
    const leave = () => {
      pointer.active = false;
      redrawRef.current();
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerdown", move);
    root.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(() => {
      w = grid.offsetWidth;
      h = grid.offsetHeight;
      redrawRef.current();
    });
    ro.observe(grid);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(root);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    frame(time, 0);
    play();
    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", move);
      root.removeEventListener("pointerleave", leave);
      redrawRef.current = () => {};
    };
  }, []);

  return (
    <div ref={rootRef} className={"sc-root " + (className ?? "")} style={{ position: "relative", minHeight: 420, fontFamily: "system-ui, sans-serif", ...VARS }}>
      <style>{CSS}</style>
      <div
        ref={gridRef}
        className="sc-grid"
        onFocus={() => { focusRef.current.on = true; redrawRef.current(); }}
        onBlur={() => { focusRef.current.on = false; redrawRef.current(); }}
      >
        ${cardsMarkup(true, "{title}", reactButton)}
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
<title>${html(title)}</title>
<style>
  html, body { margin: 0; height: 100%; background: #070a12; font-family: system-ui, sans-serif; }
  .sc-root { position: relative; height: 100%; min-height: 420px; ${varsCss(vars)} }
${SPOT_CSS}
</style>
</head>
<body>
<div class="sc-root">
  <div class="sc-grid">
        ${cardsMarkup(false, html(title), '<button type="button" class="sc-btn" aria-pressed="false">Pin this frame</button>')}
  </div>
</div>
<script>
(() => {
  const root = document.querySelector(".sc-root");
  const grid = root.querySelector(".sc-grid");
  const cards = Array.from(grid.querySelectorAll(".sc-card"));
  const button = grid.querySelector(".sc-btn");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  const focused = { on: false };
  ${LIGHT}
  let raf = 0, last = 0, time = 0, onScreen = true;
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now; time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  }
  function play() { if (reduced || raf || !onScreen || document.hidden) return; last = 0; raf = requestAnimationFrame(tick); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  function redraw() { if (!raf) frame(time, 0); }
  function move(e) { const r = grid.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = true; redraw(); }
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", move);
  root.addEventListener("pointerleave", () => { pointer.active = false; redraw(); });
  grid.addEventListener("focusin", () => { focused.on = true; redraw(); });
  grid.addEventListener("focusout", () => { focused.on = false; redraw(); });
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Pinned to the wall" : "Pin this frame";
  });
  new ResizeObserver(() => { w = grid.offsetWidth; h = grid.offsetHeight; redraw(); }).observe(grid);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : pause(); }).observe(root);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  frame(time, 0);
  play();
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy spotlight-card.tsx into your components folder.",
    "Render <SpotlightGrid /> in a container with a height, then replace the sample card contents with your own.",
  ],
  usage: `<SpotlightGrid className="h-[480px]" title="Night exposures" />`,
  accessibility:
    "The light is decoration made of CSS gradients, so content keeps its native semantics: real headings, paragraphs and a toggle button with aria-pressed. Keyboard focus anywhere inside the grid moves the light onto the main card, matching pointer emphasis. With prefers-reduced-motion the idle wander is off and the light jumps to the pointer without easing. The idle loop pauses off screen and in hidden tabs.",
  browserNotes:
    "Uses CSS custom properties inside radial-gradient, calc() in rgba alpha, mask-image for the lit dot grid and container queries for type that scales with the grid (Safari 16+).",
  tags: ["card", "spotlight", "hover", "glow", "pointer", "bento"],
  tier: "free",
  tone: "dark",
};

