import { rgba } from "../_kit/color";

export interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string; // #rrggbb
  alpha: number; // 0-1
  inset: boolean;
}

const px = (n: number) => (n === 0 ? "0" : `${n}px`);

export function serializeShadowLayer(l: ShadowLayer): string {
  return `${l.inset ? "inset " : ""}${px(l.x)} ${px(l.y)} ${px(l.blur)} ${px(l.spread)} ${rgba(l.color, l.alpha)}`;
}

/** Full `box-shadow` value (without the property name). Empty list -> "none". */
export function serializeShadow(layers: ReadonlyArray<ShadowLayer>): string {
  if (layers.length === 0) return "none";
  return layers.map(serializeShadowLayer).join(",\n    ");
}

export function shadowCss(layers: ReadonlyArray<ShadowLayer>, radius: number): string {
  return `.card {\n  border-radius: ${px(radius)};\n  box-shadow: ${serializeShadow(layers)};\n}`;
}

let counter = 0;
export function newLayer(partial: Partial<ShadowLayer> = {}): ShadowLayer {
  counter += 1;
  return { id: `l${counter}`, x: 0, y: 8, blur: 24, spread: -4, color: "#141620", alpha: 0.2, inset: false, ...partial };
}

type LayerSpec = Omit<ShadowLayer, "id">;

export const SHADOW_PRESETS: ReadonlyArray<{ name: string; layers: LayerSpec[] }> = [
  {
    name: "Soft",
    layers: [
      { x: 0, y: 1, blur: 2, spread: 0, color: "#141620", alpha: 0.06, inset: false },
      { x: 0, y: 12, blur: 28, spread: -8, color: "#161a3c", alpha: 0.3, inset: false },
    ],
  },
  {
    name: "Layered",
    layers: [
      { x: 0, y: 1, blur: 1, spread: 0, color: "#141620", alpha: 0.08, inset: false },
      { x: 0, y: 2, blur: 2, spread: 0, color: "#141620", alpha: 0.08, inset: false },
      { x: 0, y: 4, blur: 4, spread: 0, color: "#141620", alpha: 0.08, inset: false },
      { x: 0, y: 8, blur: 8, spread: 0, color: "#141620", alpha: 0.08, inset: false },
      { x: 0, y: 16, blur: 16, spread: 0, color: "#141620", alpha: 0.08, inset: false },
    ],
  },
  {
    name: "Hard offset",
    layers: [{ x: 6, y: 6, blur: 0, spread: 0, color: "#141620", alpha: 1, inset: false }],
  },
  {
    name: "Glow",
    layers: [
      { x: 0, y: 0, blur: 0, spread: 1, color: "#2433ff", alpha: 0.4, inset: false },
      { x: 0, y: 0, blur: 32, spread: 4, color: "#2433ff", alpha: 0.45, inset: false },
    ],
  },
  {
    name: "Inset",
    layers: [
      { x: 0, y: 2, blur: 6, spread: 0, color: "#141620", alpha: 0.18, inset: true },
      { x: 0, y: -1, blur: 0, spread: 0, color: "#ffffff", alpha: 0.6, inset: true },
    ],
  },
  {
    name: "Floating",
    layers: [
      { x: 0, y: 30, blur: 60, spread: -12, color: "#32325d", alpha: 0.25, inset: false },
      { x: 0, y: 18, blur: 36, spread: -18, color: "#000000", alpha: 0.3, inset: false },
    ],
  },
];

export const presetLayers = (layers: LayerSpec[]) => layers.map((l) => newLayer(l));
