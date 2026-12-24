import { clamp, round, rgba } from "../_kit/color";

export interface MeshPoint {
  id: string;
  x: number; // 0-100 %
  y: number; // 0-100 %
  color: string; // #rrggbb
}

export interface MeshState {
  base: string;
  points: MeshPoint[];
  /** How far each colour reaches, as % of the gradient ray (farthest corner). */
  spread: number;
}

export const MIN_POINTS = 4;
export const MAX_POINTS = 6;

let counter = 0;
export function newPoint(partial: Partial<MeshPoint> = {}): MeshPoint {
  counter += 1;
  return { id: `p${counter}`, x: 50, y: 50, color: "#2433ff", ...partial };
}

/**
 * One layer per point. Fading to the same colour at alpha 0 (not `transparent`)
 * keeps CSS and the canvas export identical.
 */
export function meshLayer(p: MeshPoint, spread: number): string {
  return `radial-gradient(circle at ${round(p.x, 1)}% ${round(p.y, 1)}%, ${rgba(p.color, 1)} 0%, ${rgba(p.color, 0)} ${round(spread, 1)}%)`;
}

export function meshBackgroundImage(state: MeshState): string {
  return state.points.map((p) => meshLayer(p, state.spread)).join(",\n    ");
}

export function meshCss(state: MeshState): string {
  return `.mesh {\n  background-color: ${rgba(state.base, 1)};\n  background-image:\n    ${meshBackgroundImage(state)};\n}`;
}

/** Move a point by (dx, dy) percentage points, clamped to the canvas. */
export function nudge(p: MeshPoint, dx: number, dy: number): MeshPoint {
  return { ...p, x: round(clamp(p.x + dx, 0, 100), 1), y: round(clamp(p.y + dy, 0, 100), 1) };
}

type PointSpec = Omit<MeshPoint, "id">;
export interface MeshPreset {
  name: string;
  base: string;
  spread: number;
  points: PointSpec[];
}

export const MESH_PRESETS: ReadonlyArray<MeshPreset> = [
  {
    name: "Aurora",
    base: "#0d0f1e",
    spread: 55,
    points: [
      { x: 15, y: 20, color: "#2433ff" },
      { x: 85, y: 15, color: "#c8166a" },
      { x: 75, y: 85, color: "#00c6a7" },
      { x: 20, y: 80, color: "#7b2ff7" },
    ],
  },
  {
    name: "Peach",
    base: "#ffe8d6",
    spread: 50,
    points: [
      { x: 10, y: 10, color: "#ff9a8b" },
      { x: 90, y: 20, color: "#ffc3a0" },
      { x: 50, y: 90, color: "#ff6a88" },
      { x: 15, y: 75, color: "#fcd581" },
      { x: 80, y: 70, color: "#f7a072" },
    ],
  },
  {
    name: "Lagoon",
    base: "#e4f7f4",
    spread: 50,
    points: [
      { x: 0, y: 0, color: "#4facfe" },
      { x: 100, y: 0, color: "#00f2fe" },
      { x: 100, y: 100, color: "#43e97b" },
      { x: 0, y: 100, color: "#38f9d7" },
    ],
  },
  {
    name: "Ultraviolet",
    base: "#1a0b3d",
    spread: 60,
    points: [
      { x: 30, y: 30, color: "#8f00ff" },
      { x: 70, y: 20, color: "#ff2fd1" },
      { x: 80, y: 80, color: "#2433ff" },
      { x: 20, y: 85, color: "#00d4ff" },
      { x: 50, y: 55, color: "#ff5f6d" },
      { x: 95, y: 50, color: "#5b00b8" },
    ],
  },
];

export function stateFromMeshPreset(p: MeshPreset): MeshState {
  return { base: p.base, spread: p.spread, points: p.points.map((pt) => newPoint(pt)) };
}

/** Geometry of one layer in a w×h box, for drawing the same gradient on a canvas. */
export function meshLayerGeometry(p: MeshPoint, spread: number, w: number, h: number) {
  const cx = (p.x / 100) * w;
  const cy = (p.y / 100) * h;
  const farthest = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
  return { cx, cy, radius: (farthest * spread) / 100 };
}
