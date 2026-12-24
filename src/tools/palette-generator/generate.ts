import { clamp, contrastRatio, formatOklch, hexToHsl, hslToHex, round, wcagLevel, type HSL, type WcagLevel } from "../_kit/color";

export type Harmony = "analogous" | "complementary" | "triadic" | "split" | "tetradic" | "monochrome";

export const HARMONIES: ReadonlyArray<{ value: Harmony; label: string }> = [
  { value: "analogous", label: "Analogous" },
  { value: "complementary", label: "Complementary" },
  { value: "triadic", label: "Triadic" },
  { value: "split", label: "Split complementary" },
  { value: "tetradic", label: "Tetradic" },
  { value: "monochrome", label: "Monochrome" },
];

export const SWATCH_COUNT = 5;

/** Hue offsets (degrees from the base hue) for the 5 swatches of each harmony. */
export function harmonyOffsets(harmony: Harmony): number[] {
  switch (harmony) {
    case "analogous":
      return [-60, -30, 0, 30, 60];
    case "complementary":
      return [0, 0, 180, 180, 0];
    case "triadic":
      return [0, 120, 240, 0, 120];
    case "split":
      return [0, 150, 210, 0, 150];
    case "tetradic":
      return [0, 90, 180, 270, 0];
    case "monochrome":
      return [0, 0, 0, 0, 0];
  }
}

/** Lightness adjustments so repeated hues stay distinguishable. */
function lightnessShifts(harmony: Harmony): number[] {
  switch (harmony) {
    case "monochrome":
      return [-30, -15, 0, 15, 30];
    case "complementary":
      return [-18, 0, 0, 18, 22];
    case "triadic":
    case "split":
      return [0, 0, 0, -22, 20];
    case "tetradic":
      return [0, 0, 0, 0, 24];
    default:
      return [0, 0, 0, 0, 0];
  }
}

export const normHue = (h: number) => ((h % 360) + 360) % 360;

/** Pure: derive 5 hex swatches from a base colour and harmony. */
export function generatePalette(base: string, harmony: Harmony): string[] {
  const hsl = hexToHsl(base);
  const offsets = harmonyOffsets(harmony);
  const shifts = lightnessShifts(harmony);
  return offsets.map((o, i) => {
    const c: HSL = {
      h: normHue(hsl.h + o),
      s: harmony === "monochrome" ? clamp(hsl.s - Math.abs(shifts[i]) * 0.3, 0, 100) : hsl.s,
      l: clamp(hsl.l + shifts[i], 6, 96),
    };
    return hslToHex(c);
  });
}

/** Apply jitter (values in -1..1) to a swatch: used by "Regenerate" with random inputs. */
export function jitterSwatch(hex: string, js: number, jl: number, jh = 0): string {
  const { h, s, l } = hexToHsl(hex);
  return hslToHex({ h: normHue(h + jh * 12), s: clamp(s + js * 18, 8, 100), l: clamp(l + jl * 16, 8, 94) });
}

export interface SwatchInfo {
  hex: string;
  hsl: string;
  oklch: string;
  onWhite: { ratio: number; level: WcagLevel };
  onBlack: { ratio: number; level: WcagLevel };
}

export function formatHsl(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${round(h, 0)} ${round(s, 0)}% ${round(l, 0)}%)`;
}

export function describeSwatch(hex: string): SwatchInfo {
  const w = contrastRatio(hex, "#ffffff");
  const b = contrastRatio(hex, "#000000");
  return {
    hex,
    hsl: formatHsl(hex),
    oklch: formatOklch(hex),
    onWhite: { ratio: round(w, 2), level: wcagLevel(w) },
    onBlack: { ratio: round(b, 2), level: wcagLevel(b) },
  };
}

const names = (n: number) => Array.from({ length: n }, (_, i) => `color-${i + 1}`);

export function paletteCssVars(colors: ReadonlyArray<string>, prefix = "palette"): string {
  return `:root {\n${names(colors.length)
    .map((n, i) => `  --${prefix}-${n}: ${colors[i]};`)
    .join("\n")}\n}`;
}

export function paletteJson(colors: ReadonlyArray<string>, harmony: Harmony): string {
  return JSON.stringify(
    {
      harmony,
      colors: colors.map((hex, i) => ({ name: `color-${i + 1}`, hex, hsl: formatHsl(hex), oklch: formatOklch(hex) })),
    },
    null,
    2,
  );
}

/** Tailwind CSS v4 `@theme` block: generates bg-palette-1 … utilities. */
export function paletteTailwind(colors: ReadonlyArray<string>, prefix = "palette"): string {
  return `@import "tailwindcss";\n\n@theme {\n${colors.map((c, i) => `  --color-${prefix}-${i + 1}: ${c};`).join("\n")}\n}`;
}
