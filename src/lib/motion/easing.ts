import { round, settleTime, solveSpring, type SettleOptions, type SpringParams } from "./spring";

/**
 * Turns a spring into a CSS `linear()` easing plus the duration it needs.
 * The curve is sampled finely, then simplified (Ramer–Douglas–Peucker) so the
 * string stays short without visibly changing the motion.
 */

export interface SpringEasing {
  /** CSS easing function, e.g. `linear(0, 0.42 12.5%, …, 1)`. */
  easing: string;
  /** Duration in milliseconds, rounded to the nearest 10 ms. */
  duration: number;
  /** The simplified points, [progress 0-1, value]. */
  points: Array<[number, number]>;
}

export interface EasingOptions extends SettleOptions {
  /** Max vertical error allowed when simplifying. Default 0.0015. */
  tolerance?: number;
  /** Decimal places for values. Default 4. */
  precision?: number;
}

/** Evenly spaced samples of a spring over its settle time: [time 0-1, position]. */
export function sampleSpring(params: SpringParams, count = 240, opts: SettleOptions = {}): Array<[number, number]> {
  const sol = solveSpring(params);
  const end = settleTime(sol, opts);
  const out: Array<[number, number]> = [];
  for (let i = 0; i <= count; i++) {
    const p = i / count;
    out.push([p, i === count ? 1 : sol.position(p * end)]);
  }
  return out;
}

function perpendicularError(p: [number, number], a: [number, number], b: [number, number]): number {
  // Vertical distance to the chord: what matters for an easing curve.
  const [x, y] = p;
  const [x1, y1] = a;
  const [x2, y2] = b;
  if (x2 === x1) return Math.abs(y - y1);
  const yLine = y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  return Math.abs(y - yLine);
}

/** Ramer–Douglas–Peucker on a polyline (iterative, deterministic). */
export function simplify(points: Array<[number, number]>, tolerance: number): Array<[number, number]> {
  if (points.length <= 2) return points.slice();
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop()!;
    let maxErr = 0;
    let idx = -1;
    for (let i = s + 1; i < e; i++) {
      const err = perpendicularError(points[i], points[s], points[e]);
      if (err > maxErr) {
        maxErr = err;
        idx = i;
      }
    }
    if (idx !== -1 && maxErr > tolerance) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  return points.filter((_, i) => keep[i] === 1);
}

/** Format points as a CSS linear() function. Percentages are only written where needed. */
export function toLinear(points: Array<[number, number]>, precision = 4): string {
  const parts = points.map(([x, y], i) => {
    const v = String(round(y, precision));
    if (i === 0 || i === points.length - 1) return v;
    return `${v} ${round(x * 100, 2)}%`;
  });
  return `linear(${parts.join(", ")})`;
}

/** The spring as a CSS easing and duration. Same params always produce the same string. */
export function springEasing(params: SpringParams, opts: EasingOptions = {}): SpringEasing {
  const sol = solveSpring(params);
  const end = settleTime(sol, opts);
  const count = 400;
  const raw: Array<[number, number]> = [];
  for (let i = 0; i <= count; i++) {
    const p = i / count;
    raw.push([p, i === 0 ? 0 : i === count ? 1 : sol.position(p * end)]);
  }
  const points = simplify(raw, opts.tolerance ?? 0.0015);
  return {
    easing: toLinear(points, opts.precision ?? 4),
    duration: Math.max(10, Math.round((end * 1000) / 10) * 10),
    points,
  };
}

/** Evaluate a piecewise-linear easing (as returned in `points`) at progress p. */
export function evaluatePoints(points: Array<[number, number]>, p: number): number {
  if (p <= 0) return points[0]?.[1] ?? 0;
  if (p >= 1) return points[points.length - 1]?.[1] ?? 1;
  for (let i = 1; i < points.length; i++) {
    const [x2, y2] = points[i];
    if (p <= x2) {
      const [x1, y1] = points[i - 1];
      return x2 === x1 ? y2 : y1 + ((y2 - y1) * (p - x1)) / (x2 - x1);
    }
  }
  return 1;
}

/** Common cubic curves used alongside springs. */
export const CURVES = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outQuart: "cubic-bezier(0.25, 1, 0.5, 1)",
  inQuart: "cubic-bezier(0.5, 0, 0.75, 0)",
  inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)",
  anticipate: "cubic-bezier(0.38, -0.4, 0.88, 0.65)",
} as const;
export type CurveName = keyof typeof CURVES;
