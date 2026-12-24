import { clamp, mixHex, rgba, round } from "../_kit/color";

export type GradientType = "linear" | "radial" | "conic";

export interface GradientStop {
  id: string;
  color: string; // #rrggbb
  alpha: number; // 0-1
  position: number; // 0-100 (%)
}

export interface GradientState {
  type: GradientType;
  angle: number; // deg, linear + conic
  centerX: number; // %, radial + conic
  centerY: number; // %
  stops: GradientStop[];
}

let counter = 0;
export function newStop(partial: Partial<GradientStop> = {}): GradientStop {
  counter += 1;
  return { id: `s${counter}`, color: "#2433ff", alpha: 1, position: 50, ...partial };
}

export function sortStops<T extends { position: number }>(stops: ReadonlyArray<T>): T[] {
  return [...stops].sort((a, b) => a.position - b.position);
}

/** `background-image` value for the gradient. */
export function gradientValue(state: Pick<GradientState, "type" | "angle" | "centerX" | "centerY" | "stops">): string {
  const stops = sortStops(state.stops)
    .map((s) => `${rgba(s.color, s.alpha)} ${round(clamp(s.position, 0, 100), 2)}%`)
    .join(", ");
  const at = `at ${round(state.centerX, 2)}% ${round(state.centerY, 2)}%`;
  switch (state.type) {
    case "linear":
      return `linear-gradient(${round(state.angle, 2)}deg, ${stops})`;
    case "radial":
      return `radial-gradient(circle ${at}, ${stops})`;
    case "conic":
      return `conic-gradient(from ${round(state.angle, 2)}deg ${at}, ${stops})`;
  }
}

export function gradientCss(state: GradientState): string {
  const first = sortStops(state.stops)[0];
  const fallback = first ? `  background-color: ${rgba(first.color, 1)};\n` : "";
  return `.gradient {\n${fallback}  background-image: ${gradientValue(state)};\n}`;
}

/**
 * Start/end points of a CSS linear-gradient line for `angle` in a w×h box
 * (CSS: 0deg points up, clockwise; line length = |w·sin a| + |h·cos a|).
 */
export function linearGradientPoints(angle: number, w: number, h: number) {
  const a = (angle * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const len = Math.abs(w * dx) + Math.abs(h * dy);
  const cx = w / 2;
  const cy = h / 2;
  return {
    x0: cx - (dx * len) / 2,
    y0: cy - (dy * len) / 2,
    x1: cx + (dx * len) / 2,
    y1: cy + (dy * len) / 2,
    length: len,
  };
}

/** CSS `circle` + default `farthest-corner` radius for a centre (px) in a w×h box. */
export function farthestCorner(cx: number, cy: number, w: number, h: number): number {
  return Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
}

/** Canvas start angle (radians) for CSS `conic-gradient(from <deg>)` (canvas 0 = 3 o'clock). */
export function conicStartAngle(fromDeg: number): number {
  return ((fromDeg - 90) * Math.PI) / 180;
}

/** Colour of the gradient at `position` (0-100), interpolated in sRGB. */
export function colorAt(stops: ReadonlyArray<GradientStop>, position: number): { color: string; alpha: number } {
  const s = sortStops(stops);
  if (s.length === 0) return { color: "#000000", alpha: 1 };
  if (position <= s[0].position) return { color: s[0].color, alpha: s[0].alpha };
  for (let i = 1; i < s.length; i++) {
    if (position <= s[i].position) {
      const a = s[i - 1];
      const b = s[i];
      const t = b.position === a.position ? 0 : (position - a.position) / (b.position - a.position);
      return { color: mixHex(a.color, b.color, t), alpha: round(a.alpha + (b.alpha - a.alpha) * t, 3) };
    }
  }
  const last = s[s.length - 1];
  return { color: last.color, alpha: last.alpha };
}

type StopSpec = Omit<GradientStop, "id">;
export interface GradientPreset {
  name: string;
  type: GradientType;
  angle: number;
  stops: StopSpec[];
}

export const GRADIENT_PRESETS: ReadonlyArray<GradientPreset> = [
  {
    name: "Cobalt dusk",
    type: "linear",
    angle: 135,
    stops: [
      { color: "#2433ff", alpha: 1, position: 0 },
      { color: "#c8166a", alpha: 1, position: 100 },
    ],
  },
  {
    name: "Sunrise",
    type: "linear",
    angle: 160,
    stops: [
      { color: "#ff5f6d", alpha: 1, position: 0 },
      { color: "#ffc371", alpha: 1, position: 100 },
    ],
  },
  {
    name: "Lagoon",
    type: "linear",
    angle: 90,
    stops: [
      { color: "#00c6a7", alpha: 1, position: 0 },
      { color: "#1e4d92", alpha: 1, position: 100 },
    ],
  },
  {
    name: "Spotlight",
    type: "radial",
    angle: 0,
    stops: [
      { color: "#fff2c2", alpha: 1, position: 0 },
      { color: "#ff8a5b", alpha: 1, position: 35 },
      { color: "#0d0f1e", alpha: 1, position: 100 },
    ],
  },
  {
    name: "Colour wheel",
    type: "conic",
    angle: 0,
    stops: [
      { color: "#ff0000", alpha: 1, position: 0 },
      { color: "#ffff00", alpha: 1, position: 16.67 },
      { color: "#00ff00", alpha: 1, position: 33.33 },
      { color: "#00ffff", alpha: 1, position: 50 },
      { color: "#0000ff", alpha: 1, position: 66.67 },
      { color: "#ff00ff", alpha: 1, position: 83.33 },
      { color: "#ff0000", alpha: 1, position: 100 },
    ],
  },
  {
    name: "Fade out",
    type: "linear",
    angle: 180,
    stops: [
      { color: "#141620", alpha: 0, position: 0 },
      { color: "#141620", alpha: 0.85, position: 100 },
    ],
  },
];

export function stateFromPreset(p: GradientPreset): GradientState {
  return { type: p.type, angle: p.angle, centerX: 50, centerY: 50, stops: p.stops.map((s) => newStop(s)) };
}
