import { round } from "../_kit/color";

export interface TransformState {
  translateX: number; // px
  translateY: number;
  translateZ: number;
  rotateX: number; // deg
  rotateY: number;
  rotateZ: number;
  scaleX: number;
  scaleY: number;
  skewX: number; // deg
  skewY: number;
  perspective: number; // px, 0 = none (applied on the parent)
  originX: number; // %
  originY: number; // %
  backface: boolean; // backface-visibility visible
}

export const IDENTITY: TransformState = {
  translateX: 0,
  translateY: 0,
  translateZ: 0,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
  scaleX: 1,
  scaleY: 1,
  skewX: 0,
  skewY: 0,
  perspective: 800,
  originX: 50,
  originY: 50,
  backface: true,
};

const n = (v: number) => round(v, 2);
const px = (v: number) => (v === 0 ? "0" : `${n(v)}px`);

/** The `transform` value, omitting identity functions. Returns "none" when nothing applies. */
export function transformValue(s: TransformState): string {
  const parts: string[] = [];
  if (s.translateX || s.translateY || s.translateZ) {
    parts.push(s.translateZ ? `translate3d(${px(s.translateX)}, ${px(s.translateY)}, ${px(s.translateZ)})` : `translate(${px(s.translateX)}, ${px(s.translateY)})`);
  }
  if (s.rotateX) parts.push(`rotateX(${n(s.rotateX)}deg)`);
  if (s.rotateY) parts.push(`rotateY(${n(s.rotateY)}deg)`);
  if (s.rotateZ) parts.push(`rotate(${n(s.rotateZ)}deg)`);
  if (s.scaleX !== 1 || s.scaleY !== 1) parts.push(s.scaleX === s.scaleY ? `scale(${n(s.scaleX)})` : `scale(${n(s.scaleX)}, ${n(s.scaleY)})`);
  if (s.skewX || s.skewY) parts.push(s.skewY ? `skew(${n(s.skewX)}deg, ${n(s.skewY)}deg)` : `skewX(${n(s.skewX)}deg)`);
  return parts.length ? parts.join(" ") : "none";
}

export function originValue(s: TransformState): string {
  const word = (v: number, axis: "x" | "y") => {
    if (v === 50) return "center";
    if (v === 0) return axis === "x" ? "left" : "top";
    if (v === 100) return axis === "x" ? "right" : "bottom";
    return `${n(v)}%`;
  };
  const x = word(s.originX, "x");
  const y = word(s.originY, "y");
  return x === "center" && y === "center" ? "center" : `${x} ${y}`;
}

export function uses3d(s: TransformState): boolean {
  return s.translateZ !== 0 || s.rotateX !== 0 || s.rotateY !== 0;
}

export function transformCss(s: TransformState): string {
  const lines: string[] = [];
  if (uses3d(s) && s.perspective > 0) {
    lines.push(`/* Perspective lives on the parent so siblings share one vanishing point */\n.stage {\n  perspective: ${px(s.perspective)};\n}\n`);
  }
  const body = [`  transform: ${transformValue(s)};`];
  const origin = originValue(s);
  if (origin !== "center") body.push(`  transform-origin: ${origin};`);
  if (uses3d(s)) body.push(`  backface-visibility: ${s.backface ? "visible" : "hidden"};`);
  lines.push(`.element {\n${body.join("\n")}\n}`);
  return lines.join("\n");
}

export const TRANSFORM_PRESETS: ReadonlyArray<{ name: string; value: Partial<TransformState> }> = [
  { name: "Tilt card", value: { rotateX: 18, rotateY: -22, translateZ: 20 } },
  { name: "Flip", value: { rotateY: 180, backface: true } },
  { name: "Lean", value: { skewX: -12, rotateZ: 0 } },
  { name: "Float up", value: { translateY: -24, scaleX: 1.05, scaleY: 1.05 } },
  { name: "Isometric", value: { rotateX: 55, rotateZ: -45 } },
  { name: "Swing", value: { rotateZ: 12, originX: 50, originY: 0 } },
];
