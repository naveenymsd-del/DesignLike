import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Pour the colour", maxLength: 28 },
  { name: "background", label: "Lacquer", type: "color", default: "#1b2a3f" },
  { name: "liquid", label: "Enamel", type: "color", default: "#e8452c" },
  { name: "textColor", label: "Text colour", type: "color", default: "#fbf1e2" },
  { name: "surface", label: "Surface", type: "color", default: "#e7ddcd" },
  { name: "goo", label: "Gooeyness", type: "range", min: 3, max: 14, step: 1, default: 9 },
  { name: "wobble", label: "Wobble speed", type: "range", min: 0.2, max: 2.5, step: 0.1, default: 1 },
  { name: "radius", label: "Corner radius", type: "range", min: 0, max: 40, step: 1, default: 36, unit: "px" },
];

function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function toHex(rgb: number[]): string {
  return "#" + rgb.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("");
}
/** Mixes a colour toward white (k > 0) or black (k < 0). */
export function shade(hex: string, k: number): string {
  const rgb = rgbOf(hex);
  return toHex(rgb.map((c) => (k >= 0 ? c + (255 - c) * k : c * (1 + k))));
}
function alpha(hex: string, a: number): string {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Colour variables shared by the preview and both generated outputs. */
export function liquidVars(bg: string, liq: string, fg: string, radius: number, surface = "#e7ddcd"): Record<string, string> {
  return {
    "--lb-bg": bg,
    "--lb-bg-hi": shade(bg, 0.12),
    "--lb-fg": fg,
    "--lb-liq": liq,
    "--lb-liq-hi": shade(liq, 0.38),
    "--lb-ring": alpha(shade(liq, 0.2), 0.5),
    "--lb-glow": alpha(liq, 0.75),
    "--lb-glow-soft": alpha(liq, 0.3),
    "--lb-surf": surface,
    "--lb-surf-hi": shade(surface, 0.55),
    "--lb-surf-lo": shade(surface, -0.16),
    "--lb-shadow": alpha(shade(surface, -0.8), 0.55),
    "--lb-r": `${radius}px`,
  };
}

/** Static styles. Colours arrive through the --lb-* custom properties above. */
export const LIQUID_CSS = `.lb-btn { position: relative; isolation: isolate; overflow: hidden; border: 0; cursor: pointer; height: 80px; min-width: 300px; padding: 0 50px; font: inherit; font-size: 21px; font-weight: 650; letter-spacing: -0.015em; border-radius: var(--lb-r); color: var(--lb-fg); background: radial-gradient(120% 90% at 30% 0%, var(--lb-bg-hi), var(--lb-bg) 62%); box-shadow: inset 0 1px 0 rgba(255,255,255,.34), inset 0 -10px 22px rgba(0,0,0,.42), inset 0 0 0 1px rgba(255,255,255,.07), 0 1px 1px var(--lb-shadow), 0 6px 10px -4px var(--lb-shadow), 0 26px 40px -18px var(--lb-shadow), 0 34px 60px -34px var(--lb-glow); transition: transform .7s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); -webkit-box-reflect: below 10px linear-gradient(transparent 62%, rgba(0,0,0,.1)); }
.lb-btn:active, .lb-btn.is-pressed { transform: scale(.955) translateY(2px); transition-duration: .12s; transition-timing-function: ease-out; }
.lb-btn:focus-visible { outline: 2px solid var(--lb-bg); outline-offset: 6px; }
.lb-btn svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.lb-gloss { position: absolute; z-index: 1; inset: 3px 10px 54% 10px; border-radius: calc(var(--lb-r) - 3px) calc(var(--lb-r) - 3px) 40% 40% / calc(var(--lb-r) - 3px) calc(var(--lb-r) - 3px) 100% 100%; background: linear-gradient(180deg, rgba(255,255,255,.42), rgba(255,255,255,.06) 75%, rgba(255,255,255,0)); pointer-events: none; }
.lb-btn::after { content: ""; position: absolute; z-index: 1; inset: 0; border-radius: inherit; background: radial-gradient(30% 60% at 88% 110%, rgba(255,255,255,.22), transparent 70%); pointer-events: none; }
.lb-label { position: relative; z-index: 2; display: inline-block; white-space: nowrap; transition: transform .6s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); text-shadow: 0 1px 0 rgba(0,0,0,.35), 0 1px 14px rgba(0,0,0,.3); }
.lb-btn.is-hot .lb-label { transform: translateY(-2px) scale(1.03); }
.lb-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(70% 55% at 28% 12%, var(--lb-surf-hi), transparent 70%), linear-gradient(180deg, var(--lb-surf) 0%, var(--lb-surf) 52%, var(--lb-surf-lo) 100%); }
.lb-stage::before { content: ""; position: absolute; left: 50%; top: calc(50% + 30px); width: 360px; height: 46px; transform: translateX(-46%); border-radius: 50%; background: radial-gradient(closest-side, var(--lb-shadow), transparent); filter: blur(6px); pointer-events: none; }
.lb-stage::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: multiply; background: radial-gradient(130% 90% at 50% 40%, transparent 55%, rgba(60,40,20,.28)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
.lb-stage > * { position: relative; z-index: 1; }`;

/** The liquid layer. Gradient id and filter id are passed in so several buttons can share a page. */
function svgMarkup(goo: number, jsx: boolean): string {
  const f = jsx ? '{"url(#" + filterId + ")"}' : '"url(#liquid-goo)"';
  const g = jsx ? '{"url(#" + gradId + ")"}' : '"url(#liquid-grad)"';
  const fid = jsx ? "{filterId}" : '"liquid-goo"';
  const gid = jsx ? "{gradId}" : '"liquid-grad"';
  const sd = jsx ? `{${goo}}` : `"${goo}"`;
  return `<defs>
          <linearGradient id=${gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" ${jsx ? 'style={{ stopColor: "var(--lb-liq-hi)" }}' : 'style="stop-color: var(--lb-liq-hi)"'} />
            <stop offset="0.7" ${jsx ? 'style={{ stopColor: "var(--lb-liq)" }}' : 'style="stop-color: var(--lb-liq)"'} />
          </linearGradient>
          <filter id=${fid} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation=${sd} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
          </filter>
        </defs>
        <g filter=${f} fill=${g}>`;
}

/** Shared physics, written once and inlined into the React output, the HTML output and (in spirit) the preview. */
function physics(wobble: number): string {
  return `const s = state;
    const targetX = s.hot ? s.tx : w / 2;
    const targetY = s.hot ? s.ty : h * 1.15;
    const targetR = s.pressed ? Math.hypot(w, h) : s.hot ? h * 0.85 : h * 0.3;
    if (dt === 0) {
      m.x = targetX; m.y = targetY; m.r = targetR;
    } else {
      // Under-damped spring: the blob overshoots and wobbles like a drop.
      m.vx = (m.vx + (targetX - m.x) * 180 * dt) * Math.pow(0.0015, dt);
      m.vy = (m.vy + (targetY - m.y) * 180 * dt) * Math.pow(0.0015, dt);
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.r += (targetR - m.r) * Math.min(1, dt * 7);
    }
    main.setAttribute("cx", m.x.toFixed(1));
    main.setAttribute("cy", m.y.toFixed(1));
    main.setAttribute("r", Math.max(0, m.r).toFixed(1));
    const level = s.hot ? 0.86 : 1;
    pool.forEach((c, i) => {
      c.setAttribute("cx", (((i + 0.5) / pool.length) * w).toFixed(1));
      c.setAttribute("cy", (h * level + Math.sin(t * 2.2 * ${n(wobble)} + i * 1.3) * h * 0.1).toFixed(1));
      c.setAttribute("r", Math.max(0, h * 0.44 + Math.sin(t * 1.7 * ${n(wobble)} + i) * h * 0.05).toFixed(1));
    });`;
}

function cssVarsInline(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

export const entry: LibraryEntry = {
  key: "liquid-button",
  name: "Liquid button",
  group: "interactive",
  summary: "A lacquered paint-tin button with a pool of wet enamel inside: a drop chases your pointer and the colour floods the shell when pressed.",
  description:
    "The idea is a tin of enamel paint: a pool of glossy colour rests in the bottom of a deep lacquered shell and bobs gently. When the pointer enters, a drop detaches and chases it on an under-damped spring, so it overshoots and settles the way a real droplet does. Press and the drop swells until the whole button is flooded, while the button itself sinks with a springy squash.\n\nThe effect is a classic metaball trick done in SVG: circles are blurred, then an alpha contrast matrix snaps the blur back to a hard edge, which fuses nearby shapes into one surface. A vertical gradient gives the enamel body, a lacquer highlight sits over the top half, and the button sits on a warm stone surface with a soft contact shadow, a faint reflection and film grain. Gooeyness controls how readily the drops merge.\n\nIt is a native <button>. Keyboard focus raises the liquid level and Enter or Space floods it, so keyboard users get the same feedback as pointer users.",
  controls,
  generate(values) {
    const label = str(values, "label", "Pour the colour") || "Pour the colour";
    const bg = color(values, "background", "#1b2a3f");
    const liq = color(values, "liquid", "#e8452c");
    const fg = color(values, "textColor", "#fbf1e2");
    const goo = num(values, "goo", 9);
    const wobble = num(values, "wobble", 1);
    const radius = num(values, "radius", 36);
    const surface = color(values, "surface", "#e7ddcd");
    const body = physics(wobble);
    const vars = liquidVars(bg, liq, fg, radius, surface);
    const varsObj = Object.entries(vars)
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
      .join("\n");

    const react = `"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export interface LiquidButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

const POOL = 5;

/** Colours and radius. Edit here to re-theme the button. */
const VARS = {
${varsObj}
} as CSSProperties;

const CSS = ${lit(LIQUID_CSS)};

export function LiquidButton({ label = ${lit(label)}, style, className, ...rest }: LiquidButtonProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = "liquid-goo-" + uid;
  const gradId = "liquid-grad-" + uid;
  const btnRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<SVGCircleElement>(null);
  const poolRef = useRef<SVGGElement>(null);
  const stateRef = useRef({ tx: 0, ty: 0, hot: false, pressed: false });
  const redrawRef = useRef<() => void>(() => {});
  const [hot, setHot] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const btn = btnRef.current;
    const main = mainRef.current;
    const poolGroup = poolRef.current;
    if (!btn || !main || !poolGroup) return;
    const pool = Array.from(poolGroup.querySelectorAll("circle"));
    const state = stateRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = btn.clientWidth;
    let h = btn.clientHeight;
    const m = { x: w / 2, y: h * 1.2, r: h * 0.3, vx: 0, vy: 0 };
    let raf = 0;
    let last = 0;
    let time = 1;
    let onScreen = true;

    const frame = (t: number, dt: number) => {
    ${body}
    };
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
    // With reduced motion (or while paused) state changes snap straight to their target.
    redrawRef.current = () => {
      if (!raf) frame(time, 0);
    };
    const ro = new ResizeObserver(() => {
      w = btn.clientWidth;
      h = btn.clientHeight;
      redrawRef.current();
    });
    ro.observe(btn);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(btn);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    frame(time, 0);
    play();
    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      redrawRef.current = () => {};
    };
  }, []);

  const update = (patch: Partial<typeof stateRef.current>) => {
    Object.assign(stateRef.current, patch);
    if (patch.hot !== undefined) setHot(patch.hot);
    if (patch.pressed !== undefined) setPressed(patch.pressed);
    redrawRef.current();
  };
  const track = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    update({ tx: e.clientX - r.left, ty: e.clientY - r.top, hot: true });
  };

  return (
    <>
      <style>{CSS}</style>
      <button
        ref={btnRef}
        type="button"
        {...rest}
        className={"lb-btn" + (hot ? " is-hot" : "") + (pressed ? " is-pressed" : "") + (className ? " " + className : "")}
        style={{ ...VARS, ...style }}
        onPointerEnter={track}
        onPointerMove={track}
        onPointerLeave={() => update({ hot: false, pressed: false })}
        onPointerDown={() => update({ pressed: true })}
        onPointerUp={() => update({ pressed: false })}
        onPointerCancel={() => update({ hot: false, pressed: false })}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) {
            update({ hot: true, tx: e.currentTarget.clientWidth / 2, ty: e.currentTarget.clientHeight / 2 });
          }
          rest.onFocus?.(e);
        }}
        onBlur={(e) => { update({ hot: false, pressed: false }); rest.onBlur?.(e); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") update({ pressed: true }); rest.onKeyDown?.(e); }}
        onKeyUp={(e) => { update({ pressed: false }); rest.onKeyUp?.(e); }}
      >
        <svg aria-hidden="true">
        ${svgMarkup(goo, true)}
            <circle ref={mainRef} r="0" />
            <g ref={poolRef}>
              {Array.from({ length: POOL }, (_, i) => <circle key={i} r="0" />)}
            </g>
          </g>
        </svg>
        <span className="lb-gloss" aria-hidden="true" />
        <span className="lb-label">{label}</span>
      </button>
    </>
  );
}

/** Optional stage: the spotlit floor and reflection shown in the DesignLike preview. */
export function LiquidButtonStage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={"lb-stage" + (className ? " " + className : "")} style={{ ...VARS, position: "relative", minHeight: 360 }}>
      {children}
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Liquid button</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; }
  :root { ${cssVarsInline(vars)} }
  .lb-stage { position: relative; min-height: 100%; }
${LIQUID_CSS}
</style>
</head>
<body>
<div class="lb-stage">
<button class="lb-btn" type="button">
  <svg aria-hidden="true">
    ${svgMarkup(goo, false)}
      <circle class="liquid-main" r="0"></circle>
      <circle class="liquid-pool" r="0"></circle><circle class="liquid-pool" r="0"></circle><circle class="liquid-pool" r="0"></circle><circle class="liquid-pool" r="0"></circle><circle class="liquid-pool" r="0"></circle>
    </g>
  </svg>
  <span class="lb-gloss" aria-hidden="true"></span>
  <span class="lb-label">${html(label)}</span>
</button>
</div>
<script>
(() => {
  const btn = document.querySelector(".lb-btn");
  const main = btn.querySelector(".liquid-main");
  const pool = Array.from(btn.querySelectorAll(".liquid-pool"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { tx: 0, ty: 0, hot: false, pressed: false };
  let w = btn.clientWidth, h = btn.clientHeight;
  const m = { x: w / 2, y: h * 1.2, r: h * 0.3, vx: 0, vy: 0 };
  let raf = 0, last = 0, time = 1, onScreen = true;
  function frame(t, dt) {
    ${body}
  }
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now; time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  }
  function play() { if (reduced || raf || !onScreen || document.hidden) return; last = 0; raf = requestAnimationFrame(tick); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  function update(patch) {
    Object.assign(state, patch);
    btn.classList.toggle("is-hot", state.hot);
    btn.classList.toggle("is-pressed", state.pressed);
    if (!raf) frame(time, 0);
  }
  function track(e) { const r = btn.getBoundingClientRect(); update({ tx: e.clientX - r.left, ty: e.clientY - r.top, hot: true }); }
  btn.addEventListener("pointerenter", track);
  btn.addEventListener("pointermove", track);
  btn.addEventListener("pointerleave", () => update({ hot: false, pressed: false }));
  btn.addEventListener("pointerdown", () => update({ pressed: true }));
  btn.addEventListener("pointerup", () => update({ pressed: false }));
  btn.addEventListener("pointercancel", () => update({ hot: false, pressed: false }));
  btn.addEventListener("focus", () => { if (btn.matches(":focus-visible")) update({ hot: true, tx: btn.clientWidth / 2, ty: btn.clientHeight / 2 }); });
  btn.addEventListener("blur", () => update({ hot: false, pressed: false }));
  btn.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") update({ pressed: true }); });
  btn.addEventListener("keyup", () => update({ pressed: false }));
  new ResizeObserver(() => { w = btn.clientWidth; h = btn.clientHeight; if (!raf) frame(time, 0); }).observe(btn);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : pause(); }).observe(btn);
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
    "Copy liquid-button.tsx into your components folder.",
    "Import LiquidButton and use it like a regular button. Wrap it in LiquidButtonStage for the spotlit floor.",
  ],
  usage: `<LiquidButtonStage>
  <LiquidButton label="Pour the colour" onClick={handleSubmit} />
</LiquidButtonStage>`,
  accessibility:
    "A native <button> with visible focus. Keyboard focus raises the liquid and Enter or Space floods it, matching pointer feedback. The SVG and the gloss layer are aria-hidden; the label stays real text with a soft text shadow for contrast over the liquid. With prefers-reduced-motion the liquid stops bobbing and every state change snaps instead of springing.",
  browserNotes:
    "SVG feGaussianBlur and feColorMatrix filters. The floor reflection uses -webkit-box-reflect (Chrome, Edge, Safari); Firefox simply shows no reflection. Very large gooeyness values cost more fill-rate on low-end mobile GPUs.",
  tags: ["button", "liquid", "gooey", "svg-filter", "metaball", "cta"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
};
