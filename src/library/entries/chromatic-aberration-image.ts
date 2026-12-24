import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, lit, n, num, str } from "./_shared";

export interface SubjectShape {
  el: "circle" | "rect" | "path";
  /** SVG attributes whose names are identical in JSX and HTML. */
  a: Record<string, string | number>;
  /** Ink per channel (0 = ground, 1 = full ink), so the recombined image is in full colour. */
  tone: [number, number, number];
}

const full = { x: 0, y: 0, width: 400, height: 300 };
const sh = (d: string, tone: [number, number, number]): SubjectShape => ({ el: "path", a: { d }, tone });

/**
 * Original still lifes drawn in a 400×300 viewBox. Tones are the light level of each shape per
 * R, G, B channel; in ink mode each plate prints the complement. Light falls from the left.
 */
export const SUBJECTS: Record<string, SubjectShape[]> = {
  still: [
    { el: "rect", a: full, tone: [0.95, 0.87, 0.74] },
    sh("M18 0 L150 0 L96 196 L-36 196 Z", [1, 0.95, 0.85]),
    { el: "rect", a: { x: 318, y: 0, width: 82, height: 206 }, tone: [0.86, 0.75, 0.62] },
    { el: "rect", a: { x: 0, y: 204, width: 400, height: 96 }, tone: [0.84, 0.4, 0.28] },
    { el: "rect", a: { x: 0, y: 204, width: 400, height: 4 }, tone: [0.95, 0.62, 0.46] },
    { el: "rect", a: { x: 0, y: 278, width: 400, height: 22 }, tone: [0.56, 0.22, 0.17] },
    sh("M196 236 L296 226 C306 234 298 244 284 246 L150 244 Z", [0.62, 0.27, 0.2]),
    sh("M262 238 L326 232 C332 240 322 245 304 246 L250 244 Z", [0.62, 0.27, 0.2]),
    sh("M120 238 L170 236 C172 242 160 246 140 246 L104 244 Z", [0.62, 0.27, 0.2]),
    sh("M168 112 C165 82 172 52 186 30 L190 32 C177 54 172 82 173 112 Z", [0.26, 0.42, 0.26]),
    sh("M178 62 C196 44 216 46 224 52 C208 64 192 66 178 62 Z", [0.36, 0.6, 0.38]),
    sh("M171 86 C152 72 134 72 124 80 C142 92 158 92 171 86 Z", [0.3, 0.5, 0.32]),
    sh("M184 44 C190 24 204 16 214 16 C208 32 198 40 184 44 Z", [0.36, 0.6, 0.38]),
    sh("M150 120 C150 110 190 110 190 120 L188 134 C214 150 218 205 196 238 L144 238 C122 205 126 150 152 134 Z", [0.16, 0.3, 0.66]),
    sh("M196 150 C212 168 214 206 196 238 L184 238 C198 206 198 170 186 146 Z", [0.07, 0.14, 0.38]),
    sh("M138 172 C138 152 148 142 156 139 C150 160 148 200 152 228 C143 214 138 192 138 172 Z", [0.55, 0.7, 0.95]),
    { el: "rect", a: { x: 150, y: 116, width: 40, height: 5 }, tone: [0.4, 0.55, 0.86] },
    { el: "circle", a: { cx: 112, cy: 222, r: 21 }, tone: [0.98, 0.52, 0.14] },
    sh("M122 204 C136 214 136 236 116 243 C128 232 130 216 122 204 Z", [0.8, 0.32, 0.08]),
    { el: "circle", a: { cx: 104, cy: 213, r: 5 }, tone: [1, 0.82, 0.58] },
    sh("M246 176 C236 176 234 190 236 200 C224 208 222 236 248 240 C274 240 272 208 260 200 C262 190 258 176 246 176 Z", [0.84, 0.8, 0.32]),
    sh("M256 196 C270 210 270 236 248 240 C262 232 264 212 254 200 Z", [0.58, 0.54, 0.16]),
    sh("M246 177 L249 163 L252 164 L249 178 Z", [0.33, 0.2, 0.1]),
    sh("M276 232 C276 214 296 206 312 210 C330 214 338 228 330 240 C322 248 290 248 280 242 C277 239 276 236 276 232 Z", [1, 0.85, 0.2]),
    sh("M322 216 C334 226 334 240 322 245 C328 236 328 226 322 216 Z", [0.88, 0.64, 0.06]),
    { el: "circle", a: { cx: 295, cy: 219, r: 5 }, tone: [1, 0.97, 0.78] },
  ],
  arch: [
    { el: "rect", a: full, tone: [0.6, 0.78, 0.93] },
    { el: "rect", a: { x: 0, y: 44, width: 400, height: 256 }, tone: [0.97, 0.74, 0.44] },
    { el: "rect", a: { x: 0, y: 44, width: 400, height: 12 }, tone: [0.86, 0.56, 0.32] },
    sh("M232 56 L400 56 L400 196 Z", [0.86, 0.6, 0.38]),
    sh("M48 268 L48 150 A36 36 0 0 1 120 150 L120 268 Z", [0.34, 0.17, 0.2]),
    sh("M164 268 L164 150 A36 36 0 0 1 236 150 L236 268 Z", [0.34, 0.17, 0.2]),
    sh("M280 268 L280 150 A36 36 0 0 1 352 150 L352 268 Z", [0.34, 0.17, 0.2]),
    sh("M174 268 L174 154 A26 26 0 0 1 226 154 L226 268 Z", [0.1, 0.42, 0.5]),
    sh("M200 128 L200 268 L226 268 L226 154 A26 26 0 0 0 200 128 Z", [0.06, 0.3, 0.38]),
    sh("M48 268 L48 196 L96 268 Z", [0.82, 0.52, 0.34]),
    sh("M280 268 L280 196 L328 268 Z", [0.82, 0.52, 0.34]),
    { el: "rect", a: { x: 0, y: 268, width: 400, height: 14 }, tone: [0.96, 0.9, 0.8] },
    { el: "rect", a: { x: 0, y: 282, width: 400, height: 18 }, tone: [0.78, 0.66, 0.54] },
    { el: "circle", a: { cx: 30, cy: 246, r: 24 }, tone: [0.26, 0.5, 0.3] },
    { el: "circle", a: { cx: 18, cy: 232, r: 14 }, tone: [0.4, 0.66, 0.38] },
    sh("M14 262 L46 262 L42 282 L18 282 Z", [0.76, 0.36, 0.22]),
    { el: "circle", a: { cx: 382, cy: 250, r: 22 }, tone: [0.24, 0.46, 0.28] },
    sh("M366 262 L398 262 L394 282 L370 282 Z", [0.7, 0.32, 0.2]),
  ],
  tulips: [
    { el: "rect", a: full, tone: [0.97, 0.83, 0.78] },
    sh("M240 40 C300 60 330 140 312 232 L230 232 Z", [0.88, 0.7, 0.66]),
    { el: "rect", a: { x: 0, y: 230, width: 400, height: 70 }, tone: [0.95, 0.9, 0.82] },
    { el: "rect", a: { x: 0, y: 230, width: 400, height: 3 }, tone: [0.82, 0.72, 0.64] },
    sh("M214 266 L320 258 C326 264 318 270 300 272 L196 272 Z", [0.82, 0.74, 0.66]),
    sh("M196 150 C188 112 180 84 160 62 L164 60 C186 82 194 110 201 150 Z", [0.3, 0.56, 0.32]),
    sh("M199 150 C200 110 204 80 214 46 L219 47 C209 80 205 112 204 150 Z", [0.3, 0.56, 0.32]),
    sh("M203 150 C214 118 232 96 254 82 L256 86 C236 100 219 120 208 152 Z", [0.3, 0.56, 0.32]),
    sh("M206 120 C226 112 244 118 250 128 C232 132 216 130 206 120 Z", [0.42, 0.68, 0.4]),
    sh("M190 112 C172 96 156 96 146 104 C162 116 178 118 190 112 Z", [0.36, 0.6, 0.36]),
    sh("M144 60 C142 40 152 30 160 36 C164 28 176 30 178 44 C182 58 172 74 160 74 C150 74 145 68 144 60 Z", [0.92, 0.2, 0.18]),
    sh("M162 38 C168 46 170 62 162 73 C172 70 180 58 178 44 C176 34 168 32 162 38 Z", [0.7, 0.1, 0.12]),
    sh("M198 30 C196 10 206 2 214 8 C220 0 232 4 232 18 C234 34 224 46 214 46 C204 46 199 40 198 30 Z", [1, 0.76, 0.18]),
    sh("M216 10 C222 18 224 34 216 45 C226 42 234 30 232 18 C230 8 222 4 216 10 Z", [0.88, 0.56, 0.08]),
    sh("M240 76 C240 56 252 48 260 54 C268 48 278 54 276 68 C276 84 266 92 256 92 C246 92 240 86 240 76 Z", [1, 0.5, 0.42]),
    sh("M262 54 C268 62 270 80 262 91 C272 88 278 78 276 66 C274 56 268 50 262 54 Z", [0.86, 0.32, 0.28]),
    sh("M176 150 C170 190 172 240 184 268 L226 268 C238 240 240 190 232 150 Z", [0.76, 0.88, 0.9]),
    sh("M184 268 L226 268 C230 258 232 248 232 238 L178 238 C178 248 180 258 184 268 Z", [0.6, 0.78, 0.82]),
    sh("M184 160 C182 190 182 230 190 260 L196 260 C188 230 188 190 190 160 Z", [0.95, 0.99, 1]),
    sh("M226 156 C232 190 232 236 222 266 L216 266 C226 236 226 190 220 156 Z", [0.58, 0.72, 0.78]),
  ],
};

export const CHANNELS = {
  // Three risograph drums: medium blue, fluorescent pink and yellow on uncoated paper.
  // Inks subtract light, so each plate prints the complement of its channel's light level.
  riso: { ground: "#ffffff", inks: ["#1f6fc2", "#ff4f9a", "#ffd51f"], blend: "multiply", invert: true },
  // Light on black, recombined additively like a projector that has slipped out of convergence.
  rgb: { ground: "#000000", inks: ["#ff0000", "#00ff00", "#0000ff"], blend: "screen", invert: false },
} as const;

/** Mixes two #rrggbb colours. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return "#" + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0");
}

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .2 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/**
 * The print and the wall it hangs on. Shared verbatim by the preview and both outputs.
 * --cai-paper is the stock colour; the wall is a warm studio grey lit from the left.
 */
export const CAI_CSS = `.cai-wall { container-type: size; display: grid; place-items: center; overflow: hidden; background: radial-gradient(85% 75% at 18% 12%, #eee8dd, transparent 62%), linear-gradient(170deg, #ddd5c8, #c4baab); }
.cai-wall::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 90% at 45% 40%, transparent 50%, rgba(58,44,30,.32)), ${GRAIN}; }
.cai-print { position: relative; z-index: 1; width: min(76cqw, 98cqh); padding: 4.2% 4.2% 4.2%; background: var(--cai-paper); border-radius: 2px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.04), 0 1px 1px rgba(50,38,26,.22), 14px 20px 26px -14px rgba(50,38,26,.42), 30px 40px 60px -30px rgba(50,38,26,.4); rotate: -1.2deg; }
.cai-print::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3; background: linear-gradient(105deg, rgba(255,255,255,.28), transparent 38%, transparent 70%, rgba(80,60,40,.08)); mix-blend-mode: soft-light; }
.cai-img { position: relative; overflow: hidden; isolation: isolate; aspect-ratio: 4 / 3; background: var(--cai-ground); touch-action: none; }
.cai-layer { position: absolute; inset: -6%; width: 112%; height: 112%; }
.cai-grain { position: absolute; inset: 0; pointer-events: none; z-index: 2; background: ${GRAIN}; mix-blend-mode: multiply; }
.cai-print.is-light .cai-grain { mix-blend-mode: screen; opacity: .5; }`;

const controls: ControlDef[] = [
  { name: "strength", label: "Misregistration", type: "range", min: 0, max: 30, step: 1, default: 9, unit: "px" },
  { name: "speed", label: "Plate slip", type: "range", min: 0, max: 2, step: 0.05, default: 0.8 },
  {
    name: "channels",
    label: "Channels",
    type: "select",
    options: [
      { value: "riso", label: "Riso inks on paper" },
      { value: "rgb", label: "RGB light on black" },
    ],
    default: "riso",
  },
  {
    name: "subject",
    label: "Subject",
    type: "select",
    options: [
      { value: "still", label: "Still life" },
      { value: "arch", label: "Arcade in sun" },
      { value: "tulips", label: "Tulips in glass" },
    ],
    default: "still",
  },
  { name: "grain", label: "Paper grain", type: "toggle", default: true },
  { name: "paper", label: "Paper stock", type: "color", default: "#f5efe3" },
];

function shapesMarkup(shapes: SubjectShape[], ground: string, ink: string, layer: number, invert: boolean): string {
  return shapes
    .map((s) => {
      const attrs = Object.entries(s.a)
        .map(([k, v]) => `${k}="${v}"`)
        .join(" ");
      return `<${s.el} ${attrs} fill="${mixHex(ground, ink, invert ? 1 - s.tone[layer] : s.tone[layer])}"/>`;
    })
    .join("");
}

/**
 * Idle motion: calm, nearly in register, and every few seconds the plates slip to a new offset.
 * The same function is written into both generated outputs as plain JS (SLIP_JS).
 */
export function slip(t: number, speed: number, strength: number): [number, number] {
  const ph = t * speed * 0.32;
  const k = Math.floor(ph);
  if (speed <= 0 || ph - k > 0.42) return [strength * 0.18, strength * 0.06];
  const a = Math.sin(k * 12.9898 + 4.1) * 43758.5453;
  const ang = (a - Math.floor(a)) * Math.PI * 2;
  return [Math.cos(ang) * strength, Math.sin(ang) * strength * 0.6];
}

/** Two springs: the blue plate leads and the yellow plate follows through a beat later. */
export interface PlateSprings { ax: number; ay: number; avx: number; avy: number; bx: number; by: number; bvx: number; bvy: number }
export function stepPlates(s: PlateSprings, tx: number, ty: number, dt: number): void {
  s.avx += ((tx - s.ax) * 150 - s.avx * 11) * dt;
  s.avy += ((ty - s.ay) * 150 - s.avy * 11) * dt;
  s.ax += s.avx * dt;
  s.ay += s.avy * dt;
  s.bvx += ((-tx - s.bx) * 80 - s.bvx * 8) * dt;
  s.bvy += ((-ty - s.by) * 80 - s.bvy * 8) * dt;
  s.bx += s.bvx * dt;
  s.by += s.bvy * dt;
}

const SLIP_JS = `function slip(t, speed, strength) {
  const ph = t * speed * 0.32;
  const k = Math.floor(ph);
  if (speed <= 0 || ph - k > 0.42) return [strength * 0.18, strength * 0.06];
  const a = Math.sin(k * 12.9898 + 4.1) * 43758.5453;
  const ang = (a - Math.floor(a)) * Math.PI * 2;
  return [Math.cos(ang) * strength, Math.sin(ang) * strength * 0.6];
}
function stepPlates(s, tx, ty, dt) {
  s.avx += ((tx - s.ax) * 150 - s.avx * 11) * dt;
  s.avy += ((ty - s.ay) * 150 - s.avy * 11) * dt;
  s.ax += s.avx * dt;
  s.ay += s.avy * dt;
  s.bvx += ((-tx - s.bx) * 80 - s.bvx * 8) * dt;
  s.bvy += ((-ty - s.by) * 80 - s.bvy * 8) * dt;
  s.bx += s.bvx * dt;
  s.by += s.bvy * dt;
}`;

/** The --cai-* variables for a given channel set and paper. */
export function caiVars(chKey: "riso" | "rgb", paper: string): Record<string, string> {
  return { "--cai-paper": chKey === "rgb" ? "#16161a" : paper, "--cai-ground": chKey === "rgb" ? "#000000" : paper };
}

export const entry: LibraryEntry = {
  key: "chromatic-aberration-image",
  name: "Chromatic aberration image",
  group: "effect",
  summary: "A three-colour risograph still life whose plates slip out of register and spring back as you move across the print.",
  description:
    "The idea is a risograph print with a loose drum. The picture is printed as three plates (blue, fluorescent pink and yellow), each carrying its own ink levels, and multiplied onto uncoated paper. In register you see a warm, full-colour still life; out of register every edge picks up the coloured fringe of a hand-pulled print.\n\nThe print hangs on a warm studio wall, lit from the left, with a soft contact shadow and paper grain. Move across it and the blue plate follows the pointer on a spring while the yellow plate follows through a beat later in the opposite direction, so the colours overshoot and settle instead of sliding. Left alone it rests almost in register and slips every few seconds.\n\nThree original compositions are included (a still life on a terracotta table, a sunlit arcade and tulips in a glass), drawn as vectors, so nothing loads and the print stays sharp at any size. An RGB mode swaps the inks for light on black.",
  controls,
  generate(values) {
    const strength = num(values, "strength", 9);
    const speed = num(values, "speed", 0.8);
    const chKey = str(values, "channels", "riso") === "rgb" ? "rgb" : "riso";
    const subjectKey = SUBJECTS[str(values, "subject", "still")] ? str(values, "subject", "still") : "still";
    const grain = bool(values, "grain", true);
    const paper = color(values, "paper", "#f5efe3");
    const ch = CHANNELS[chKey];
    const shapes = SUBJECTS[subjectKey];
    const vars = caiVars(chKey, paper);
    const printClass = "cai-print" + (chKey === "rgb" ? " is-light" : "");

    const react = `"use client";

import { createElement, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

type Shape = { el: "circle" | "rect" | "path"; a: Record<string, string | number>; tone: [number, number, number] };

/** "${subjectKey}" composition, 400×300 viewBox. Tones are light levels per R, G, B. */
const SHAPES: Shape[] = ${JSON.stringify(shapes)};
const GROUND = "${ch.ground}";
const INKS = ${JSON.stringify(ch.inks)};
const BLEND = "${ch.blend}";
const INVERT = ${ch.invert};
const VARS = ${JSON.stringify(vars)} as CSSProperties;
const CSS = ${lit(CAI_CSS)};

function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return "#" + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0");
}

type Springs = { ax: number; ay: number; avx: number; avy: number; bx: number; by: number; bvx: number; bvy: number };
${SLIP_JS.replace("function slip(t, speed, strength) {", "function slip(t: number, speed: number, strength: number): [number, number] {").replace("function stepPlates(s, tx, ty, dt) {", "function stepPlates(s: Springs, tx: number, ty: number, dt: number) {")}

const RM = "(prefers-reduced-motion: reduce)";
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

export interface RisoPrintProps {
  /** Maximum plate offset in px. */
  strength?: number;
  /** How often the plates slip when idle; 0 keeps them still until the pointer moves. */
  speed?: number;
  grain?: boolean;
  label?: string;
  className?: string;
}

/** The print itself. Wrap it in RisoWall for the lit studio wall. */
export function RisoPrint({
  strength = ${strength},
  speed = ${n(speed)},
  grain = ${grain},
  label = "Risograph print of a still life",
  className,
}: RisoPrintProps) {
  const imgRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(SVGSVGElement | null)[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const layers = layerRefs.current;
    const place = (s: Springs) => {
      if (layers[0]) layers[0].style.translate = s.ax + "px " + s.ay + "px";
      if (layers[2]) layers[2].style.translate = s.bx + "px " + s.by + "px";
    };
    const s: Springs = { ax: 0, ay: 0, avx: 0, avy: 0, bx: 0, by: 0, bvx: 0, bvy: 0 };
    if (reduced) {
      Object.assign(s, { ax: strength * 0.5, ay: strength * 0.15, bx: -strength * 0.5, by: -strength * 0.15 });
      place(s);
      return;
    }
    const pointer = { x: 0, y: 0, active: false };
    let time = 0, last = 0, raf = 0, onScreen = true;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.033, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      const r = img.getBoundingClientRect();
      const [tx, ty] = pointer.active
        ? [((pointer.x - r.width / 2) / (r.width / 2)) * strength, ((pointer.y - r.height / 2) / (r.height / 2)) * strength]
        : slip(time, speed, strength);
      stepPlates(s, tx, ty, dt);
      place(s);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = img.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    img.addEventListener("pointermove", onMove);
    img.addEventListener("pointerdown", onMove);
    img.addEventListener("pointerleave", onLeave);
    img.addEventListener("pointercancel", onLeave);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(img);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    play();
    return () => {
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      img.removeEventListener("pointermove", onMove);
      img.removeEventListener("pointerdown", onMove);
      img.removeEventListener("pointerleave", onLeave);
      img.removeEventListener("pointercancel", onLeave);
    };
  }, [strength, speed, reduced]);

  return (
    <figure className={${lit(printClass)} + (className ? " " + className : "")} style={{ ...VARS, margin: 0 }}>
      <style>{CSS}</style>
      <div ref={imgRef} className="cai-img" role="img" aria-label={label}>
        {INKS.map((ink, i) => (
          <svg
            key={ink}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            className="cai-layer"
            aria-hidden="true"
            viewBox="0 0 400 300"
            preserveAspectRatio="xMidYMid slice"
            style={{ mixBlendMode: BLEND }}
          >
            <rect width="400" height="300" fill={GROUND} />
            {SHAPES.map((s, k) => createElement(s.el, { key: k, ...s.a, fill: mixHex(GROUND, ink, INVERT ? 1 - s.tone[i] : s.tone[i]) }))}
          </svg>
        ))}
        {grain && <div className="cai-grain" aria-hidden="true" />}
      </div>
    </figure>
  );
}

/** Optional set: the warm studio wall the print hangs on in the DesignLike preview. */
export function RisoWall({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={"cai-wall" + (className ? " " + className : "")} style={{ position: "relative", minHeight: 420 }}>
      <style>{CSS}</style>
      {children}
    </div>
  );
}
`;

    const layersHtml = ch.inks
      .map(
        (ink, i) =>
          `<svg class="cai-layer" style="mix-blend-mode: ${ch.blend}" aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="${ch.ground}"/>${shapesMarkup(shapes, ch.ground, ink, i, ch.invert)}</svg>`,
      )
      .join("\n      ");

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Riso print</title>
<style>
  html, body { margin: 0; height: 100%; }
  :root { ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(" ")} }
  .cai-wall { position: relative; height: 100%; }
${CAI_CSS}
</style>
</head>
<body>
  <div class="cai-wall">
    <figure class="${printClass}" style="margin: 0">
      <div class="cai-img" role="img" aria-label="Risograph print of a still life">
      ${layersHtml}
      ${grain ? '<div class="cai-grain" aria-hidden="true"></div>' : ""}
      </div>
    </figure>
  </div>
<script>
(() => {
  const strength = ${strength}, speed = ${n(speed)};
  ${SLIP_JS.replace(/\n/g, "\n  ")}
  const img = document.querySelector(".cai-img");
  const layers = img.querySelectorAll(".cai-layer");
  const s = { ax: 0, ay: 0, avx: 0, avy: 0, bx: 0, by: 0, bvx: 0, bvy: 0 };
  const place = () => {
    layers[0].style.translate = s.ax + "px " + s.ay + "px";
    layers[2].style.translate = s.bx + "px " + s.by + "px";
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Object.assign(s, { ax: strength * 0.5, ay: strength * 0.15, bx: -strength * 0.5, by: -strength * 0.15 });
    place();
    return;
  }
  const pointer = { x: 0, y: 0, active: false };
  let time = 0, last = 0, raf = 0, onScreen = true;
  function tick(now) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 0;
    last = now; time += dt;
    const r = img.getBoundingClientRect();
    const [tx, ty] = pointer.active
      ? [((pointer.x - r.width / 2) / (r.width / 2)) * strength, ((pointer.y - r.height / 2) / (r.height / 2)) * strength]
      : slip(time, speed, strength);
    stepPlates(s, tx, ty, dt);
    place();
    raf = requestAnimationFrame(tick);
  }
  function play() { if (raf || !onScreen || document.hidden) return; last = 0; raf = requestAnimationFrame(tick); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  const move = (e) => { const r = img.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = true; };
  img.addEventListener("pointermove", move);
  img.addEventListener("pointerdown", move);
  img.addEventListener("pointerleave", () => { pointer.active = false; });
  img.addEventListener("pointercancel", () => { pointer.active = false; });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : pause(); }).observe(img);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  play();
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy chromatic-aberration-image.tsx into your components folder.", "Render <RisoPrint /> inside any sized box, or inside <RisoWall> for the lit studio wall."],
  usage: `<RisoWall className="h-[480px]">
  <RisoPrint strength={9} />
</RisoWall>`,
  accessibility:
    "The image has role=\"img\" and a configurable aria-label; the three plates and the grain are aria-hidden. With prefers-reduced-motion the plates rest at a fixed, legible offset and never move. The loop pauses off screen and in hidden tabs. Pointer tracking uses pointer events, so touch drags work too.",
  browserNotes: "Uses mix-blend-mode, container query units and the CSS translate and rotate properties: current Chrome, Edge, Firefox and Safari 16+.",
  tags: ["risograph", "print", "misregistration", "chromatic", "svg", "image"],
  tier: "free",
  tone: "light",
};
