import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

export const MOB_SIZES: Record<string, { height: number; padX: number; font: number }> = {
  sm: { height: 44, padX: 20, font: 14 },
  md: { height: 56, padX: 26, font: 17 },
  lg: { height: 68, padX: 32, font: 20 },
};

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Feel the pull", maxLength: 32 },
  { name: "background", label: "Enamel colour", type: "color", default: "#b8361f" },
  { name: "textColor", label: "Text colour", type: "color", default: "#fbf0e2" },
  { name: "radius", label: "Corner radius", type: "range", min: 0, max: 40, step: 1, default: 40, unit: "px" },
  {
    name: "size",
    label: "Size",
    type: "select",
    options: [
      { value: "sm", label: "Small" },
      { value: "md", label: "Medium" },
      { value: "lg", label: "Large" },
    ],
    default: "lg",
  },
  { name: "strength", label: "Magnetic strength", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "duration", label: "Bearing lap", type: "range", min: 800, max: 6000, step: 100, default: 3200, unit: "ms" },
  {
    name: "hoverEffect",
    label: "Hover effect",
    type: "select",
    options: [
      { value: "orbit", label: "Faster orbit" },
      { value: "glow", label: "Orbit and lift" },
      { value: "invert", label: "Orbit and colour swap" },
    ],
    default: "glow",
  },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .22  0 0 0 0 .16  0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Button styles. Every length is multiplied by --s (default 1), so a host can
 * enlarge the whole button without transforms. Inline vars per button:
 * --c (enamel), --fg (text), --r (radius px), --h (height px), --px (padding px), --fs (font px).
 */
export const MOB_CSS = `.mob-zone { position: relative; display: inline-grid; place-items: center; padding: 56px; -webkit-tap-highlight-color: transparent; }
.mob-btn { --u: calc(var(--s, 1) * 1px); --hi: color-mix(in srgb, var(--c), #fff 30%); --lo: color-mix(in srgb, var(--c), #000 40%);
  position: relative; display: inline-flex; align-items: center; height: calc(var(--h) * var(--u)); padding: 0 calc(var(--px) * var(--u) * 0.4) 0 calc(var(--px) * var(--u));
  border: 0; border-radius: calc(var(--r) * var(--u)); background: transparent; color: var(--fg); cursor: pointer; white-space: nowrap;
  font-family: inherit; font-weight: 600; font-size: calc(var(--fs) * var(--u)); line-height: 1; letter-spacing: -0.015em;
  transition: scale .3s cubic-bezier(.34,1.56,.64,1), color .3s, box-shadow .5s cubic-bezier(.2,.8,.2,1); }
.mob-btn:focus-visible { outline: 2px solid var(--lo); outline-offset: calc(8 * var(--u)); }
.mob-btn.is-pressed { scale: .96; }
.mob-shadow, .mob-face, .mob-orbit, .mob-bead { position: absolute; pointer-events: none; }
.mob-shadow { left: 7%; right: 7%; bottom: calc(-13 * var(--u)); height: calc(24 * var(--u)); z-index: -2; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(52,26,12,.55), rgba(52,26,12,.2) 62%, transparent); filter: blur(calc(5 * var(--u))); transition: opacity .5s, scale .5s cubic-bezier(.2,.8,.2,1); }
.mob-orbit, .mob-btn::after { left: -10%; right: -10%; top: -30%; bottom: -30%; z-index: -1; border-radius: 50%; rotate: -8deg; scale: var(--tight, 1); background: conic-gradient(from 210deg, #fbfaf7, #9a948a 12%, #f4f1ea 22%, #57524b 35%, #d9d4cb 50%, #fdfcf9 62%, #7c766d 75%, #efebe4 88%, #fbfaf7); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3.5 * var(--u)), #000 calc(100% - 3 * var(--u))); mask: radial-gradient(farthest-side, transparent calc(100% - 3.5 * var(--u)), #000 calc(100% - 3 * var(--u))); }
.mob-btn::after { content: ""; position: absolute; z-index: 3; pointer-events: none; clip-path: inset(50% 0 0 0); }
.mob-btn::before { content: ""; position: absolute; inset: calc(-3 * var(--u)); z-index: 0; pointer-events: none; border-radius: calc((var(--r) + 3) * var(--u));
  background: linear-gradient(180deg, #f6ebcf, #c9a35e 28%, #7a5a2a 50%, #b8924f 70%, #f1dfb2); box-shadow: 0 calc(1 * var(--u)) calc(2 * var(--u)) rgba(50,30,10,.45), inset 0 0 0 calc(.5 * var(--u)) rgba(255,255,255,.35); }
.mob-face { inset: 0; overflow: hidden; border-radius: inherit; transition: background .35s, filter .4s;
  background: radial-gradient(130% 110% at 26% -12%, rgba(255,255,255,.42), rgba(255,255,255,0) 46%), repeating-conic-gradient(from 0deg at 18% 50%, rgba(255,255,255,.055) 0 1.2deg, rgba(0,0,0,.04) 1.2deg 2.4deg, transparent 2.4deg 4deg), linear-gradient(180deg, var(--hi), var(--c) 46%, var(--lo));
  box-shadow: inset 0 calc(1.5 * var(--u)) 0 rgba(255,255,255,.55), inset 0 calc(-2 * var(--u)) calc(1 * var(--u)) rgba(0,0,0,.28), inset 0 calc(-12 * var(--u)) calc(18 * var(--u)) rgba(0,0,0,.16),
    inset calc(-4 * var(--u)) 0 calc(8 * var(--u)) calc(-3 * var(--u)) rgba(255,214,180,.35), 0 calc(1 * var(--u)) calc(1 * var(--u)) rgba(60,26,10,.4); }
.mob-face::before { content: ""; position: absolute; left: 7%; right: 38%; top: 6%; height: 26%; border-radius: 999px; background: linear-gradient(180deg, rgba(255,255,255,.7), rgba(255,255,255,0)); opacity: .4; }
.mob-face::after { content: ""; position: absolute; inset: 0; translate: -130% 0; background: linear-gradient(105deg, transparent 32%, rgba(255,255,255,.42) 50%, transparent 68%); transition: translate 1.1s cubic-bezier(.2,.8,.2,1); }
.mob-bead { left: 0; top: 0; width: calc(var(--h) * .3 * var(--u)); height: calc(var(--h) * .3 * var(--u)); border-radius: 50%;
  background: radial-gradient(circle at 36% 28%, #fff 0 6%, rgba(255,255,255,0) 13%), linear-gradient(172deg, #fbfaf6 0%, #d8d3ca 30%, #8f897f 46%, #2c2925 50%, #5b564f 58%, #c9c3b8 78%, #f4f1ea 100%);
  box-shadow: 0 calc(3 * var(--u)) calc(5 * var(--u)) rgba(45,22,10,.42), inset calc(-1 * var(--u)) calc(-1.5 * var(--u)) calc(2 * var(--u)) rgba(0,0,0,.35), inset 0 0 0 calc(.5 * var(--u)) rgba(0,0,0,.25); }
.mob-content { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: .6em; text-shadow: 0 1px 0 rgba(0,0,0,.18); }
.mob-icon { display: grid; place-items: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: rgba(255,255,255,.16);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.38), inset 0 -1px 2px rgba(0,0,0,.18); transition: rotate .7s cubic-bezier(.34,1.8,.5,1), background .3s, color .3s; }
.mob-icon svg { width: 1em; height: 1em; }
.mob-btn.is-hot .mob-face::after { translate: 130% 0; }
.mob-btn.is-hot .mob-icon { rotate: -24deg; background: var(--fg); color: var(--c); }
.mob-btn[data-effect="glow"].is-hot .mob-face { filter: brightness(1.07) saturate(1.06); }
.mob-btn[data-effect="glow"].is-hot .mob-shadow { opacity: .62; scale: 1.1 1.35; }
.mob-btn[data-effect="glow"].is-hot { box-shadow: 0 calc(18 * var(--u)) calc(40 * var(--u)) calc(-16 * var(--u)) color-mix(in srgb, var(--c), transparent 35%); }
.mob-btn[data-effect="invert"].is-hot { color: var(--c); }
.mob-btn[data-effect="invert"].is-hot .mob-face { background: radial-gradient(130% 110% at 26% -12%, rgba(255,255,255,.8), rgba(255,255,255,0) 46%), linear-gradient(180deg, #fff, var(--fg) 55%, color-mix(in srgb, var(--fg), #000 12%)); }
.mob-btn[data-effect="invert"].is-hot .mob-icon { background: var(--c); color: var(--fg); }
@media (prefers-reduced-motion: reduce) { .mob-face::after, .mob-icon, .mob-shadow { transition: none; } }`;

/** Optional showcase set: a warm stone studio sweep lit from the upper left. */
export const MOB_STAGE_CSS = `.mob-stage { position: relative; display: grid; place-items: center; overflow: hidden; isolation: isolate; background-color: #cdc2b2;
  background-image: radial-gradient(70% 62% at 28% 14%, rgba(255,250,242,.8), transparent 62%), radial-gradient(90% 70% at 88% 112%, rgba(96,64,42,.34), transparent 62%), linear-gradient(180deg, #ded4c6 0%, #cbbfad 58%, #b6a792 100%); }
.mob-stage::before { content: ""; position: absolute; inset: 0; z-index: -1; background-image: ${GRAIN}; opacity: .32; mix-blend-mode: multiply; }
.mob-stage::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 52%, rgba(64,42,26,.3)); }`;

export const OPTIONS_TYPE = `interface MagneticOrbitOptions {
  /** 0 – 1: how far the button leans toward the pointer. */
  strength: number;
  /** Milliseconds for one lap of the bearing at rest. */
  lap: number;
  /** Self-demonstrate with a virtual pointer until a real one arrives. */
  demo: boolean;
}`;

/** Shared behaviour: springs, hover state, the orbiting bearing and the optional self-demo. */
export const ENGINE = `function mountMagneticOrbit(zone/*: HTMLElement*/, btn/*: HTMLElement*/, content/*: HTMLElement*/, bead/*: HTMLElement*/, shadow/*: HTMLElement*/, o/*: MagneticOrbitOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ptr = { x: 0, y: 0, inside: false };
  // Spring state: button x, vx, y, vy; label x, vx, y, vy; orbit tightness, v.
  const st = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0];
  const TILT = -8 * Math.PI / 180;
  let focused = false;
  let hot = false;
  let idle = 99;
  let clock = 0;
  let phase = 0.6;
  let rate = 1;
  let raf = 0;
  let last = 0;
  let onScreen = true;

  function setHot(v/*: boolean*/) {
    if (v === hot) return;
    hot = v;
    btn.classList.toggle("is-hot", v);
  }
  function spring(i/*: number*/, target/*: number*/, dt/*: number*/, k/*: number*/, c/*: number*/) {
    st[i + 1] += (k * (target - st[i]) - c * st[i + 1]) * dt;
    st[i] += st[i + 1] * dt;
  }
  // Places the bearing on its tilted orbit, behind the button on the far half and in front on the near half.
  function placeBead() {
    const W = btn.offsetWidth;
    const H = btn.offsetHeight;
    const b = bead.offsetWidth;
    const rx = W * 0.6 * st[8];
    const ry = H * 0.8 * st[8];
    const sx = Math.cos(phase) * rx;
    const sy = Math.sin(phase) * ry;
    const x = sx * Math.cos(TILT) - sy * Math.sin(TILT);
    const y = sx * Math.sin(TILT) + sy * Math.cos(TILT);
    const near = Math.sin(phase);
    bead.style.translate = (W / 2 + x - b / 2).toFixed(2) + "px " + (H / 2 + y - b / 2).toFixed(2) + "px";
    bead.style.scale = (0.84 + 0.2 * (near + 1) / 2).toFixed(3);
    bead.style.zIndex = near > 0 ? "3" : "-1";
    btn.style.setProperty("--tight", st[8].toFixed(4));
  }
  function step(dt/*: number*/) {
    clock += dt;
    idle += dt;
    const cx = btn.offsetLeft + btn.offsetWidth / 2;
    const cy = btn.offsetTop + btn.offsetHeight / 2;
    let dx = 0;
    let dy = 0;
    let near = false;
    const demo = o.demo && !ptr.inside && idle > 2.5;
    zone.classList.toggle("is-demo", demo);
    if (ptr.inside) {
      dx = ptr.x - cx;
      dy = ptr.y - cy;
      near = Math.abs(dx) < btn.offsetWidth * 1.3 && Math.abs(dy) < btn.offsetHeight * 2.6;
    } else if (demo) {
      // A calm loop: drift in from the side, hover the button, drift away.
      const u = (clock % 6) / 6;
      const close = Math.pow(Math.sin(Math.PI * u), 1.8);
      const reach = Math.max(zone.clientWidth, zone.clientHeight) * 0.55;
      const r = reach * (1 - close) + btn.offsetWidth * 0.18 * close;
      const th = 0.5 + u * Math.PI * 1.5;
      dx = Math.cos(th) * r;
      dy = Math.sin(th) * r * 0.5 + btn.offsetHeight * 0.25 * close;
      near = close > 0.45;
      zone.style.setProperty("--cx", (cx + dx).toFixed(1) + "px");
      zone.style.setProperty("--cy", (cy + dy).toFixed(1) + "px");
    }
    setHot(near || focused);
    // Soft limit: the pull grows with distance but stays in the button's neighbourhood.
    const mx = btn.offsetWidth * 0.3;
    const my = btn.offsetHeight * 0.5;
    const k = near ? o.strength * 0.5 : 0;
    const tx = mx * Math.tanh((dx * k) / Math.max(1, mx));
    const ty = my * Math.tanh((dy * k) / Math.max(1, my));
    spring(0, tx, dt, 170, 13);
    spring(2, ty, dt, 170, 13);
    spring(4, tx * 0.35, dt, 120, 9);
    spring(6, ty * 0.35, dt, 120, 9);
    spring(8, hot ? 0.9 : 1, dt, 90, 7);
    btn.style.translate = st[0].toFixed(2) + "px " + st[2].toFixed(2) + "px";
    content.style.translate = st[4].toFixed(2) + "px " + st[6].toFixed(2) + "px";
    // The contact shadow stays on the floor: it moves less than the button.
    shadow.style.translate = (-st[0] * 0.55).toFixed(2) + "px " + (-st[2] * 0.8).toFixed(2) + "px";
    rate += ((hot ? 2.8 : 1) - rate) * Math.min(1, dt * 3);
    phase = (phase + (dt * Math.PI * 2 * rate) / Math.max(0.2, o.lap / 1000)) % (Math.PI * 2);
    placeBead();
  }
  function tick(now/*: number*/) {
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    step(dt);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function move(e/*: PointerEvent*/) {
    const r = zone.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.inside = true;
    idle = 0;
    if (reduced) setHot(true);
  }
  function leave() {
    ptr.inside = false;
    idle = 0;
    if (reduced) setHot(focused);
  }
  function focus() {
    focused = true;
    setHot(true);
  }
  function blur() {
    focused = false;
    if (reduced || !ptr.inside) setHot(false);
  }
  function press() {
    btn.classList.add("is-pressed");
  }
  function release() {
    btn.classList.remove("is-pressed");
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(zone);
  const ro = new ResizeObserver(() => {
    if (!raf) placeBead();
  });
  ro.observe(btn);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  zone.addEventListener("pointermove", move);
  zone.addEventListener("pointerdown", move);
  zone.addEventListener("pointerleave", leave);
  zone.addEventListener("pointercancel", leave);
  btn.addEventListener("focus", focus);
  btn.addEventListener("blur", blur);
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  placeBead();
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    zone.removeEventListener("pointermove", move);
    zone.removeEventListener("pointerdown", move);
    zone.removeEventListener("pointerleave", leave);
    zone.removeEventListener("pointercancel", leave);
    btn.removeEventListener("focus", focus);
    btn.removeEventListener("blur", blur);
    btn.removeEventListener("pointerdown", press);
    btn.removeEventListener("pointerup", release);
    btn.removeEventListener("pointerleave", release);
  };
}`;

/** Horseshoe magnet glyph (16 × 16). */
export const MAGNET_PATH = "M4 2.5v5.25a4 4 0 0 0 8 0V2.5M2.6 2.5h2.8M10.6 2.5h2.8";

export const entry: LibraryEntry = {
  key: "magnetic-orbit-button",
  name: "Magnetic orbit button",
  group: "interactive",
  summary: "An enamel call-to-action that leans toward the cursor on a spring while a chrome bearing orbits it, passing behind and in front.",
  description:
    "The button is made like a piece of jewellery: translucent fired enamel over a guilloché sunburst, set in a polished brass bezel, with a soft key light from the upper left and a contact shadow that stays on the floor while the button leans. A mirror-chrome bearing runs in a machined steel hoop around it. Hoop and bearing are depth-sorted, so they pass behind the button on the far side and across the front on the near side, and the hoop tightens with the orbit when the magnet wakes.\n\nMove toward it and the magnet wakes up. The button and its label lean toward the pointer on two damped springs, the bearing speeds up and its orbit tightens, a sheen sweeps the enamel and the magnet glyph swings round with a little overshoot. Move away and everything settles back to rest.\n\nIt is a real <button>, so keyboard, form and screen reader behaviour are native, and keyboard focus lights it exactly like hover. Every length scales with one CSS variable, and an optional demo mode lets it show itself off with a virtual pointer until a visitor reaches for it.",
  controls,
  generate(values) {
    const label = str(values, "label", "Feel the pull") || "Feel the pull";
    const bg = color(values, "background", "#b8361f");
    const fg = color(values, "textColor", "#fbf0e2");
    const radius = num(values, "radius", 40);
    const sizeKey = str(values, "size", "lg");
    const safeSize = MOB_SIZES[sizeKey] ? sizeKey : "md";
    const size = MOB_SIZES[safeSize];
    const strength = num(values, "strength", 0.6);
    const lap = num(values, "duration", 3200);
    const effect = str(values, "hoverEffect", "glow");
    const safeEffect = ["orbit", "glow", "invert"].includes(effect) ? effect : "glow";

    const react = `"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";

const CSS = ${lit(MOB_CSS)};
const STAGE_CSS = ${lit(MOB_STAGE_CSS)};

const SIZES = {
  sm: { height: 44, padX: 20, font: 14 },
  md: { height: 56, padX: 26, font: 17 },
  lg: { height: 68, padX: 32, font: 20 },
} as const;

${OPTIONS_TYPE}

${toTs(ENGINE)}

export interface MagneticOrbitButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  label?: string;
  /** Enamel colour. */
  background?: string;
  textColor?: string;
  radius?: number;
  size?: keyof typeof SIZES;
  /** 0 – 1: how far the button leans toward the pointer. */
  strength?: number;
  /** Milliseconds for one lap of the bearing at rest. */
  orbitDuration?: number;
  hoverEffect?: "orbit" | "glow" | "invert";
  /** Shows itself off with a virtual pointer until a real pointer arrives. */
  demo?: boolean;
  /** Scales every length of the button. */
  scale?: number;
}

export function MagneticOrbitButton({
  label = ${lit(label)},
  background = "${bg}",
  textColor = "${fg}",
  radius = ${radius},
  size = "${safeSize}",
  strength = ${n(strength)},
  orbitDuration = ${lap},
  hoverEffect = "${safeEffect}",
  demo = false,
  scale = 1,
  style,
  ...rest
}: MagneticOrbitButtonProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const beadRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const s = SIZES[size];

  useEffect(() => {
    const zone = zoneRef.current;
    const btn = btnRef.current;
    const content = contentRef.current;
    const bead = beadRef.current;
    const shadow = shadowRef.current;
    if (!zone || !btn || !content || !bead || !shadow) return;
    return mountMagneticOrbit(zone, btn, content, bead, shadow, { strength, lap: orbitDuration, demo });
  }, [strength, orbitDuration, demo]);

  const vars = { "--c": background, "--fg": textColor, "--r": radius, "--h": s.height, "--px": s.padX, "--fs": s.font, "--s": scale } as CSSProperties;

  return (
    <div ref={zoneRef} className="mob-zone">
      <style>{CSS}</style>
      <button ref={btnRef} type="button" className="mob-btn" data-effect={hoverEffect} {...rest} style={{ ...vars, ...style }}>
        <span ref={shadowRef} className="mob-shadow" aria-hidden="true" />
        <span className="mob-orbit" aria-hidden="true" />
        <span className="mob-face" aria-hidden="true" />
        <span ref={beadRef} className="mob-bead" aria-hidden="true" />
        <span ref={contentRef} className="mob-content">
          {label}
          <span className="mob-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <path d="${MAGNET_PATH}" />
            </svg>
          </span>
        </span>
      </button>
    </div>
  );
}

/** Optional showcase set: a warm stone studio sweep lit from the upper left. */
export function MagneticOrbitStage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={"mob-stage " + (className ?? "")} style={{ minHeight: 360 }}>
      <style>{STAGE_CSS}</style>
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
<title>Magnetic orbit button</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  body > .mob-stage { min-height: 100%; }
${MOB_CSS}
${MOB_STAGE_CSS}
</style>
</head>
<body>
<div class="mob-stage">
  <div class="mob-zone">
    <button class="mob-btn" type="button" data-effect="${safeEffect}" style="--c: ${bg}; --fg: ${fg}; --r: ${radius}; --h: ${size.height}; --px: ${size.padX}; --fs: ${size.font}">
      <span class="mob-shadow" aria-hidden="true"></span>
      <span class="mob-orbit" aria-hidden="true"></span>
      <span class="mob-face" aria-hidden="true"></span>
      <span class="mob-bead" aria-hidden="true"></span>
      <span class="mob-content">${html(label)}<span class="mob-icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${MAGNET_PATH}"/></svg></span></span>
    </button>
  </div>
</div>
<script>
(() => {
${toJs(ENGINE)}
  const zone = document.querySelector(".mob-zone");
  const q = (sel) => zone.querySelector(sel);
  mountMagneticOrbit(zone, q(".mob-btn"), q(".mob-content"), q(".mob-bead"), q(".mob-shadow"), { strength: ${n(strength)}, lap: ${lap}, demo: false });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy magnetic-orbit-button.tsx into your components folder.",
    "Import MagneticOrbitButton and pass onClick like any button. Wrap it in MagneticOrbitStage for the warm stone showcase set.",
  ],
  usage: `<MagneticOrbitButton label="Feel the pull" onClick={() => router.push("/contact")} />`,
  accessibility:
    "Renders a native <button>, so Enter, Space, focus and form submission work as usual, and keyboard focus triggers the same lit state as the pointer. The shadow, orbit, face, bearing and magnet glyph are aria-hidden decoration; the label is the accessible name. With prefers-reduced-motion the springs and the orbit stop, the bearing rests in front of the button and only colour and lighting change. The animation loop pauses off screen and in hidden tabs.",
  browserNotes: "Uses the CSS translate, rotate and scale properties and color-mix(). Supported in current Chrome, Edge, Firefox and Safari 16.4+.",
  tags: ["button", "magnetic", "cta", "hover", "spring", "enamel"],
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  tone: "light",
  featured: true,
};
