import { clamp, round } from "../_kit/color";

export type Bezier = [number, number, number, number];

export const Y_MIN = -0.6;
export const Y_MAX = 1.6;

/** Clamp a curve to legal CSS values: x in [0, 1], y limited to the editor range. */
export function clampBezier([x1, y1, x2, y2]: Bezier): Bezier {
  return [clamp(x1, 0, 1), clamp(y1, Y_MIN, Y_MAX), clamp(x2, 0, 1), clamp(y2, Y_MIN, Y_MAX)];
}

/** "cubic-bezier(0.25, 0.1, 0.25, 1)" with at most 3 decimals and trimmed zeros. */
export function formatBezier(b: Bezier): string {
  const [x1, y1, x2, y2] = clampBezier(b).map((n) => round(n, 3));
  return `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
}

const KEYWORDS: ReadonlyArray<[string, Bezier]> = [
  ["linear", [0, 0, 1, 1]],
  ["ease", [0.25, 0.1, 0.25, 1]],
  ["ease-in", [0.42, 0, 1, 1]],
  ["ease-out", [0, 0, 0.58, 1]],
  ["ease-in-out", [0.42, 0, 0.58, 1]],
];

/** CSS keyword if the curve exactly matches one, otherwise the cubic-bezier() string. */
export function timingFunction(b: Bezier): string {
  const r = clampBezier(b).map((n) => round(n, 3));
  const hit = KEYWORDS.find(([, k]) => k.every((v, i) => v === r[i]));
  return hit ? hit[0] : formatBezier(b);
}

export const BEZIER_PRESETS: ReadonlyArray<{ name: string; value: Bezier }> = [
  { name: "Ease", value: [0.25, 0.1, 0.25, 1] },
  { name: "Ease in", value: [0.42, 0, 1, 1] },
  { name: "Ease out", value: [0, 0, 0.58, 1] },
  { name: "Ease in-out", value: [0.42, 0, 0.58, 1] },
  { name: "Linear", value: [0, 0, 1, 1] },
  { name: "Out quint", value: [0.22, 1, 0.36, 1] },
  { name: "In-out quint", value: [0.83, 0, 0.17, 1] },
  { name: "Out back", value: [0.34, 1.56, 0.64, 1] },
  { name: "In back", value: [0.36, 0, 0.66, -0.56] },
  { name: "Springy", value: [0.34, 1.4, 0.5, 1] },
  { name: "Snappy", value: [0.2, 0.8, 0.2, 1] },
];

/** Evaluate the CSS cubic-bezier easing at progress x (0-1), returning eased y. */
export function evaluateBezier([x1, y1, x2, y2]: Bezier, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dsx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  // Newton-Raphson, then bisection fallback.
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = sx(t) - x;
    if (Math.abs(err) < 1e-6) return sy(t);
    const d = dsx(t);
    if (Math.abs(d) < 1e-6) break;
    t -= err / d;
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 40; i++) {
    const v = sx(t);
    if (Math.abs(v - x) < 1e-6) break;
    if (v < x) lo = t;
    else hi = t;
    t = (lo + hi) / 2;
  }
  return sy(t);
}

export interface TimingOptions {
  bezier: Bezier;
  duration: number; // ms
  delay: number; // ms
  property: string;
  distance: number; // px for keyframes demo
}

export function transitionCss({ bezier, duration, delay, property }: TimingOptions): string {
  const tf = timingFunction(bezier);
  const d = delay > 0 ? ` ${delay}ms` : "";
  return `.element {\n  transition: ${property} ${duration}ms ${tf}${d};\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .element {\n    transition-duration: 1ms;\n  }\n}`;
}

export function animationCss({ bezier, duration, delay, distance }: TimingOptions): string {
  const tf = timingFunction(bezier);
  const d = delay > 0 ? ` ${delay}ms` : "";
  return `@keyframes slide-in {\n  from {\n    transform: translateX(0);\n  }\n  to {\n    transform: translateX(${distance}px);\n  }\n}\n\n.element {\n  animation: slide-in ${duration}ms ${tf}${d} both;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .element {\n    animation: none;\n  }\n}`;
}
