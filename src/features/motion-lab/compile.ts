import { CURVES, springEasing } from "@/lib/motion/easing";
import { normalizeSpring, round, solveSpring, type SpringParams } from "@/lib/motion/spring";
import type { Frame, ImpulseShape, MotionPreset, MotionTiming, StaggerFrom, TargetRole } from "@/content/motion/types";

/**
 * Resolves a preset plus the user's settings into concrete tracks: keyframes,
 * duration, easing and delays. Pure and deterministic, shared by the live
 * player (client) and the code exporter (server), so the preview and the copied
 * code can never disagree.
 */

export interface MotionSettings {
  spring: Required<SpringParams>;
  /** ms, for curve-timed presets. */
  duration: number;
  delay: number;
  stagger: number;
  /** Scroll presets: range in percent. */
  rangeStart: number;
  rangeEnd: number;
}

export interface CompiledTrack {
  target: TargetRole;
  origin?: string;
  keyframes: Frame[];
  evenKeyframes?: Frame[];
  duration: number;
  easing: string;
  /** ms, before stagger. */
  delay: number;
  /** ms per item step, 0 for non-item tracks. */
  stagger: number;
  staggerFrom: StaggerFrom;
  /** "linear()" or cubic: a human label for the easing. */
  easingLabel: string;
}

export interface CompiledPreset {
  preset: MotionPreset;
  settings: MotionSettings;
  tracks: CompiledTrack[];
  /** Interaction presets: spring easing + duration used for every state change. */
  transition: { easing: string; duration: number };
}

export const SETTING_LIMITS = {
  duration: { min: 120, max: 3000, step: 10 },
  delay: { min: 0, max: 1000, step: 10 },
  stagger: { min: 0, max: 200, step: 2 },
  range: { min: 0, max: 100, step: 1 },
} as const;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function defaultSettings(preset: MotionPreset): MotionSettings {
  return {
    spring: preset.timing.kind === "spring" ? normalizeSpring(preset.timing.spring) : normalizeSpring({ stiffness: 260, damping: 22, mass: 1 }),
    duration: preset.timing.kind === "curve" ? preset.timing.duration : 600,
    delay: preset.delay,
    stagger: preset.stagger,
    rangeStart: preset.scroll?.range[0] ?? 0,
    rangeEnd: preset.scroll?.range[1] ?? 100,
  };
}

/** Clamp untrusted settings (from the client) into legal ranges, filling gaps from the preset defaults. */
export function sanitizeSettings(preset: MotionPreset, input: Partial<MotionSettings> | undefined): MotionSettings {
  const d = defaultSettings(preset);
  const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
  const s = input ?? {};
  const rangeStart = clamp(Math.round(num(s.rangeStart, d.rangeStart)), 0, 99);
  const rangeEnd = clamp(Math.round(num(s.rangeEnd, d.rangeEnd)), rangeStart + 1, 100);
  return {
    spring: normalizeSpring({
      stiffness: num(s.spring?.stiffness, d.spring.stiffness),
      damping: num(s.spring?.damping, d.spring.damping),
      mass: num(s.spring?.mass, d.spring.mass),
      velocity: num(s.spring?.velocity, d.spring.velocity),
    }),
    duration: clamp(Math.round(num(s.duration, d.duration)), SETTING_LIMITS.duration.min, SETTING_LIMITS.duration.max),
    delay: clamp(Math.round(num(s.delay, d.delay)), SETTING_LIMITS.delay.min, SETTING_LIMITS.delay.max),
    stagger: clamp(Math.round(num(s.stagger, d.stagger)), SETTING_LIMITS.stagger.min, SETTING_LIMITS.stagger.max),
    rangeStart,
    rangeEnd,
  };
}

function curveValue(name: keyof typeof CURVES | "linear"): string {
  return name === "linear" ? "linear" : CURVES[name];
}

/** The easing + duration a timing resolves to, with the user's spring/duration applied to the preset's own timing. */
function resolveTiming(timing: MotionTiming, own: boolean, settings: MotionSettings): { easing: string; duration: number; label: string } {
  if (timing.kind === "spring") {
    const s = own ? settings.spring : timing.spring;
    const r = springEasing(s);
    return { easing: r.easing, duration: r.duration, label: `spring ${round(s.stiffness, 1)}/${round(s.damping, 1)}/${round(s.mass, 2)}` };
  }
  return { easing: curveValue(timing.curve), duration: own ? settings.duration : timing.duration, label: timing.curve };
}

function impulseFrame(shape: ImpulseShape, v: number): Frame {
  const n = round(v, 3);
  switch (shape) {
    case "translateX":
      return { transform: `translateX(${n}px)` };
    case "translateY":
      return { transform: `translateY(${n}px)` };
    case "rotate":
      return { transform: `rotate(${n}deg)` };
    case "skewX":
      return { transform: `skewX(${n}deg)` };
    case "scale":
      return { transform: `scale(${round(1 + v, 4)})` };
    case "squash":
      return { transform: `scale(${round(1 + v, 4)}, ${round(1 - v, 4)})` };
  }
}

/**
 * Keyframes for a damped oscillation kicked from rest: h(t) = e^(-ζω₀t)·sin(ω_d·t),
 * scaled so the first swing reaches `amplitude`. Returns frames and the duration in ms.
 */
export function impulseKeyframes(spring: SpringParams, shape: ImpulseShape, amplitude: number): { frames: Frame[]; duration: number } {
  const sol = solveSpring(spring);
  const zeta = Math.min(sol.zeta, 0.9);
  const wd = sol.omega0 * Math.sqrt(1 - zeta * zeta);
  const decay = zeta * sol.omega0;
  const end = Math.min(3, Math.log(1 / 0.004) / decay);
  const h = (t: number) => Math.exp(-decay * t) * Math.sin(wd * t);
  // Peak of the first swing: tan(wd t) = wd / decay.
  const tPeak = Math.atan2(wd, decay) / wd;
  const peak = Math.abs(h(tPeak)) || 1;
  const count = clamp(Math.round(end * 60), 24, 90);
  const frames: Frame[] = [];
  for (let i = 0; i <= count; i++) {
    const t = (i / count) * end;
    const v = i === 0 || i === count ? 0 : (h(t) / peak) * amplitude;
    frames.push({ ...impulseFrame(shape, v), offset: round(i / count, 4) });
  }
  return { frames, duration: Math.round((end * 1000) / 10) * 10 };
}

/** Delay multiplier for item i of n. */
export function staggerIndex(i: number, n: number, from: StaggerFrom): number {
  if (from === "end") return n - 1 - i;
  if (from === "center") return Math.round(Math.abs(i - (n - 1) / 2) * 2) / 2;
  return i;
}

export function compilePreset(preset: MotionPreset, input?: Partial<MotionSettings>): CompiledPreset {
  const settings = sanitizeSettings(preset, input);
  const tracks: CompiledTrack[] = preset.tracks.map((track) => {
    const own = !track.timing;
    const timing = track.timing ?? preset.timing;
    const delay = settings.delay + (track.at ?? 0);
    const stagger = track.target === "item" ? settings.stagger : 0;
    const staggerFrom = preset.staggerFrom ?? "start";
    if ("impulse" in track) {
      const s = timing.kind === "spring" ? (own ? settings.spring : timing.spring) : { stiffness: 400, damping: 10, mass: 1 };
      const { frames, duration } = impulseKeyframes(s, track.impulse.shape, track.impulse.amplitude);
      return { target: track.target, origin: track.origin, keyframes: frames, duration, easing: "linear", delay, stagger, staggerFrom, easingLabel: "damped oscillation" };
    }
    const t = resolveTiming(timing, own, settings);
    // Per-segment easings replace the overall curve rather than compounding with it.
    const segmented = track.frames.some((f) => f.easing);
    return {
      target: track.target,
      origin: track.origin,
      keyframes: track.frames,
      evenKeyframes: track.evenFrames,
      duration: t.duration,
      easing: segmented ? "linear" : t.easing,
      delay,
      stagger,
      staggerFrom,
      easingLabel: segmented ? "keyed segments" : t.label,
    };
  });
  const tr = springEasing(settings.spring);
  return { preset, settings, tracks, transition: { easing: tr.easing, duration: tr.duration } };
}

/** Total running time in ms for n items (used to schedule restores and size graphs). */
export function totalDuration(compiled: CompiledPreset, items = 1): number {
  let end = 0;
  for (const t of compiled.tracks) {
    const steps = t.stagger ? Math.max(0, items - 1) : 0;
    end = Math.max(end, t.delay + t.duration + t.stagger * steps);
  }
  return end;
}

/** WAAPI keyframes with explicit offsets filled in (same rule as the spec: spread evenly between known offsets). */
export function withOffsets(frames: Frame[]): Frame[] {
  const out = frames.map((f) => ({ ...f }));
  if (out.length === 0) return out;
  if (out[0].offset === undefined) out[0].offset = 0;
  if (out[out.length - 1].offset === undefined) out[out.length - 1].offset = 1;
  let last = 0;
  for (let i = 1; i < out.length; i++) {
    if (out[i].offset !== undefined) {
      const a = out[last].offset!;
      const b = out[i].offset!;
      for (let j = last + 1; j < i; j++) out[j].offset = round(a + ((b - a) * (j - last)) / (i - last), 4);
      last = i;
    }
  }
  return out;
}
