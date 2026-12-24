/**
 * A closed-form damped harmonic oscillator, normalised to travel from 0 to 1.
 *
 * No numeric integration: position and velocity come straight from the analytic
 * solution for the under-, critically and over-damped cases, so the same params
 * always give the same curve on server and client. Time is in seconds.
 */

export interface SpringParams {
  /** Spring constant k. Higher is snappier. */
  stiffness: number;
  /** Damping coefficient c. Lower overshoots more. */
  damping: number;
  /** Mass m. Heavier is slower and carries more momentum. */
  mass: number;
  /**
   * Initial velocity in "distances per second". 0 starts from rest; positive values
   * throw the object toward the target (a flick), negative ones pull back first.
   */
  velocity?: number;
}

export interface SpringSolution {
  params: Required<SpringParams>;
  /** Undamped angular frequency, rad/s. */
  omega0: number;
  /** Damping ratio. < 1 overshoots, 1 is critical, > 1 creeps in. */
  zeta: number;
  /** Position at time t (seconds). 0 = start, 1 = target. */
  position: (t: number) => number;
  /** Velocity at time t, distances per second. */
  velocity: (t: number) => number;
}

export const SPRING_LIMITS = {
  stiffness: { min: 1, max: 1000 },
  damping: { min: 0.5, max: 120 },
  mass: { min: 0.1, max: 10 },
  velocity: { min: -50, max: 50 },
} as const;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Clamp params into a range where the solver is well behaved. Non-finite values fall back to sane defaults. */
export function normalizeSpring(p: SpringParams): Required<SpringParams> {
  const f = (n: number | undefined, d: number) => (typeof n === "number" && Number.isFinite(n) ? n : d);
  return {
    stiffness: clamp(f(p.stiffness, 170), SPRING_LIMITS.stiffness.min, SPRING_LIMITS.stiffness.max),
    damping: clamp(f(p.damping, 26), SPRING_LIMITS.damping.min, SPRING_LIMITS.damping.max),
    mass: clamp(f(p.mass, 1), SPRING_LIMITS.mass.min, SPRING_LIMITS.mass.max),
    velocity: clamp(f(p.velocity, 0), SPRING_LIMITS.velocity.min, SPRING_LIMITS.velocity.max),
  };
}

/** Solve x'' = -(k/m)(x - 1) - (c/m)x', x(0) = 0, x'(0) = v0. */
export function solveSpring(input: SpringParams): SpringSolution {
  const params = normalizeSpring(input);
  const { stiffness: k, damping: c, mass: m, velocity: v0 } = params;
  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  // d(t) = x(t) - 1, d(0) = -1, d'(0) = v0.
  let disp: (t: number) => number;
  let vel: (t: number) => number;

  if (zeta < 1 - 1e-6) {
    const wd = omega0 * Math.sqrt(1 - zeta * zeta);
    const a = -1;
    const b = (v0 + zeta * omega0 * a) / wd;
    const decay = zeta * omega0;
    disp = (t) => Math.exp(-decay * t) * (a * Math.cos(wd * t) + b * Math.sin(wd * t));
    vel = (t) => {
      const e = Math.exp(-decay * t);
      const cos = Math.cos(wd * t);
      const sin = Math.sin(wd * t);
      return e * ((b * wd - decay * a) * cos - (a * wd + decay * b) * sin);
    };
  } else if (zeta <= 1 + 1e-6) {
    const a = -1;
    const b = v0 + omega0 * a;
    disp = (t) => (a + b * t) * Math.exp(-omega0 * t);
    vel = (t) => (b - omega0 * (a + b * t)) * Math.exp(-omega0 * t);
  } else {
    const s = omega0 * Math.sqrt(zeta * zeta - 1);
    const r1 = -zeta * omega0 + s;
    const r2 = -zeta * omega0 - s;
    const c2 = (v0 + r1) / (r2 - r1);
    const c1 = -1 - c2;
    disp = (t) => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
    vel = (t) => c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t);
  }

  return {
    params,
    omega0,
    zeta,
    position: (t) => (t <= 0 ? 0 : 1 + disp(t)),
    velocity: (t) => (t <= 0 ? v0 : vel(t)),
  };
}

export interface SettleOptions {
  /** Distance from the target that counts as "there". Default 0.001 (0.1 %). */
  restDelta?: number;
  /** Speed below which the spring counts as stopped. Default 0.01 distances/s. */
  restSpeed?: number;
  /** Upper bound in seconds. Default 10. */
  maxDuration?: number;
}

/**
 * Time in seconds after which the spring stays within `restDelta` of the target and
 * below `restSpeed` for good. Sampled at 1 ms; deterministic.
 */
export function settleTime(input: SpringParams | SpringSolution, opts: SettleOptions = {}): number {
  const sol = "position" in input ? input : solveSpring(input);
  const restDelta = opts.restDelta ?? 0.001;
  const restSpeed = opts.restSpeed ?? 0.01;
  const max = opts.maxDuration ?? 10;
  const step = 0.001;
  let last = 0;
  const n = Math.round(max / step);
  for (let i = 0; i <= n; i++) {
    const t = i * step;
    if (Math.abs(sol.position(t) - 1) > restDelta || Math.abs(sol.velocity(t)) > restSpeed) last = t;
  }
  return Math.min(max, last + step);
}

/** Largest overshoot past the target as a fraction of the distance (0 when the spring never passes 1). */
export function overshoot(input: SpringParams | SpringSolution): number {
  const sol = "position" in input ? input : solveSpring(input);
  const end = settleTime(sol);
  let peak = 1;
  for (let t = 0; t <= end; t += 0.002) peak = Math.max(peak, sol.position(t));
  return peak - 1;
}

/** Spring params from a perceptual description: settle duration (s) and bounce (0 = none, 1 = barely damped). */
export function springFromFeel(durationSeconds: number, bounce: number, mass = 1): Required<SpringParams> {
  const d = clamp(durationSeconds, 0.1, 5);
  const b = clamp(bounce, 0, 0.95);
  const zeta = 1 - b;
  // Envelope e^(-zeta*w0*t) reaches ~0.1 % at zeta*w0*t ≈ 6.9.
  const omega0 = Math.max(1, 6.9 / (zeta * d));
  const stiffness = mass * omega0 * omega0;
  const damping = 2 * zeta * Math.sqrt(stiffness * mass);
  return normalizeSpring({ stiffness: round(stiffness, 1), damping: round(damping, 2), mass, velocity: 0 });
}

export function round(n: number, places: number): number {
  const p = 10 ** places;
  const r = Math.round(n * p) / p;
  return Object.is(r, -0) ? 0 : r;
}
