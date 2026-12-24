/** Colour helpers for spec `vars` (server-safe). Inputs are validated #rgb/#rrggbb. */
function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Mixes toward white (k > 0) or black (k < 0). */
export function mix(hex: string, k: number): string {
  const c = rgbOf(hex).map((x) => Math.round(Math.max(0, Math.min(255, k >= 0 ? x + (255 - x) * k : x * (1 + k)))));
  return "#" + c.map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Blends two colours, t = 0 gives a, t = 1 gives b. */
export function blend(a: string, b: string, t: number): string {
  const x = rgbOf(a);
  const y = rgbOf(b);
  return "#" + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, "0")).join("");
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}
