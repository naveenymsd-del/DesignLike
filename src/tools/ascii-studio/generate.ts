/**
 * ASCII conversion. Pure: works on any ImageData-like buffer (RGBA, row-major).
 */

export interface PixelBuffer {
  width: number;
  height: number;
  data: Uint8ClampedArray | ReadonlyArray<number>;
}

export interface AsciiOptions {
  /** Characters per line. */
  columns: number;
  /** Ordered densest -> lightest (e.g. "@%#*+=-:. "). */
  charset: string;
  /** -100..100 */
  contrast: number;
  /** -100..100 */
  brightness: number;
  invert: boolean;
  /** Character cell width / height (monospace glyphs are ~0.5-0.6). Default 0.5. */
  charAspect?: number;
}

export interface AsciiResult {
  columns: number;
  rows: number;
  lines: string[];
  /** Average source colour per cell, row-major, as [r,g,b] triples. */
  colors: Uint8ClampedArray;
}

export const CHARSETS = [
  { name: "Standard", value: "@%#*+=-:. " },
  { name: "Detailed", value: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. " },
  { name: "Blocks", value: "█▓▒░ " },
  { name: "Minimal", value: "#+-. " },
  { name: "Binary", value: "10 " },
] as const;

export const clampNum = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Apply brightness (-100..100) and contrast (-100..100) to a 0-255 value. */
export function adjust(value: number, brightness: number, contrast: number): number {
  const c = clampNum(contrast, -100, 100) * 2.55;
  const factor = (259 * (c + 255)) / (255 * (259 - c));
  const v = factor * (value - 128) + 128 + clampNum(brightness, -100, 100) * 2.55;
  return clampNum(v, 0, 255);
}

/** Split a charset into user-perceived characters (handles surrogate pairs). */
export function charsetChars(charset: string): string[] {
  const chars = Array.from(charset);
  return chars.length > 0 ? chars : [" "];
}

/** Map 0-255 luminance to a character: 0 (dark) -> first char, 255 (light) -> last char. */
export function charFor(lum: number, chars: ReadonlyArray<string>): string {
  if (chars.length === 1) return chars[0];
  const i = Math.round((clampNum(lum, 0, 255) / 255) * (chars.length - 1));
  return chars[i];
}

export function gridSize(width: number, height: number, columns: number, charAspect = 0.5) {
  const cols = Math.max(1, Math.min(Math.round(columns), width));
  const rows = Math.max(1, Math.round((cols * (height / width)) * charAspect));
  return { cols, rows };
}

export function imageToAscii(img: PixelBuffer, opts: AsciiOptions): AsciiResult {
  const { width, height, data } = img;
  const chars = charsetChars(opts.charset);
  const { cols, rows } = gridSize(width, height, opts.columns, opts.charAspect ?? 0.5);
  const cellW = width / cols;
  const cellH = height / rows;
  const colors = new Uint8ClampedArray(cols * rows * 3);
  const lines: string[] = [];

  for (let row = 0; row < rows; row++) {
    const y0 = Math.floor(row * cellH);
    const y1 = Math.max(y0 + 1, Math.floor((row + 1) * cellH));
    let line = "";
    for (let col = 0; col < cols; col++) {
      const x0 = Math.floor(col * cellW);
      const x1 = Math.max(x0 + 1, Math.floor((col + 1) * cellW));
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let y = y0; y < y1 && y < height; y++) {
        for (let x = x0; x < x1 && x < width; x++) {
          const i = (y * width + x) * 4;
          const a = data[i + 3] / 255;
          // Composite transparent pixels onto white.
          r += data[i] * a + 255 * (1 - a);
          g += data[i + 1] * a + 255 * (1 - a);
          b += data[i + 2] * a + 255 * (1 - a);
          n++;
        }
      }
      if (n === 0) n = 1;
      r /= n;
      g /= n;
      b /= n;
      const ci = (row * cols + col) * 3;
      colors[ci] = r;
      colors[ci + 1] = g;
      colors[ci + 2] = b;
      let lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lum = adjust(lum, opts.brightness, opts.contrast);
      if (opts.invert) lum = 255 - lum;
      line += charFor(lum, chars);
    }
    lines.push(line);
  }
  return { columns: cols, rows, lines, colors };
}

export const asciiText = (r: AsciiResult) => r.lines.join("\n");

/** Procedural sample image (shaded sphere over diagonal stripes) so the tool works with no upload. */
export function makeSampleImage(width = 320, height = 240): PixelBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const rad = Math.min(width, height) * 0.36;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const dx = (x - cx) / rad;
      const dy = (y - cy) / rad;
      const d2 = dx * dx + dy * dy;
      let r: number;
      let g: number;
      let b: number;
      if (d2 <= 1) {
        const z = Math.sqrt(1 - d2);
        // light from top-left
        const shade = Math.max(0, -0.5 * dx - 0.6 * dy + 0.62 * z);
        const spec = Math.pow(shade, 24);
        r = 36 + 200 * shade + 255 * spec;
        g = 51 + 120 * shade + 255 * spec;
        b = 255 * (0.35 + 0.65 * shade) + 255 * spec;
      } else {
        const stripe = Math.floor((x + y) / 14) % 2 === 0;
        const t = y / height;
        r = stripe ? 240 - 40 * t : 200 - 60 * t;
        g = stripe ? 200 - 80 * t : 150 - 70 * t;
        b = stripe ? 225 : 190;
        // floor shadow
        const sx = (x - cx - rad * 0.25) / (rad * 1.1);
        const sy = (y - cy - rad * 0.95) / (rad * 0.25);
        const s = sx * sx + sy * sy;
        if (s < 1) {
          const k = 0.5 + 0.5 * s;
          r *= k;
          g *= k;
          b *= k;
        }
      }
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}
