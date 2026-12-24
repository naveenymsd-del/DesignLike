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

/** Relative luminance (0..1), for picking readable ink on a coloured face. */
export function luminance(hex: string): number {
  const [r, g, b] = rgbOf(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Dark or light ink for text on `bg`, whichever has more contrast. */
export function inkOn(bg: string, dark = "#1a1410", light = "#fffaf2"): string {
  const L = luminance(bg);
  const cd = (L + 0.05) / (luminance(dark) + 0.05);
  const cl = (luminance(light) + 0.05) / (L + 0.05);
  return cd >= cl ? dark : light;
}
