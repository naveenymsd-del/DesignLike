/**
 * Shared illustration snippets for the illustrated-scenes set (server-safe).
 *
 * Each snippet is plain JS with «type» markers (see heroes-sections/_kit) and is
 * pasted into a piece's `script`, so the shipped component stays self-contained.
 * Keep them free of backticks and template placeholders: they live inside the
 * piece's template literal.
 */

export const ART = {
  /** Seeded PRNG: the same seed always paints the same scene. */
  rng: `const rng = (seed«: number») => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };`,
  /** Colour helpers: hex parsing, mixing and alpha. */
  color: `const hexRgb = (c«: string»)«: number[]» => {
    let s = c.replace("#", "");
    if (s.length === 3) s = s.split("").map((x) => x + x).join("");
    const n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (r«: number», g«: number», b«: number») =>
    "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a«: string», b«: string», t«: number») => {
    const A = hexRgb(a), B = hexRgb(b);
    return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  const rgba = (c«: string», al«: number») => {
    const A = hexRgb(c);
    return "rgba(" + A[0] + "," + A[1] + "," + A[2] + "," + Math.max(0, Math.min(1, al)).toFixed(3) + ")";
  };
  const clamp = (v«: number», a«: number», b«: number») => Math.max(a, Math.min(b, v));
  const lerp = (a«: number», b«: number», t«: number») => a + (b - a) * t;
  const smooth = (t«: number») => t * t * (3 - 2 * t);`,
} as const;

/**
 * Static risograph grain + paper mottling as a CSS layer (no JS, no requests).
 * Use inside a piece stylesheet: `${R}::after { ${grainCss(0.5)} }`.
 */
export function grainCss(opacity: number, blend = "multiply"): string {
  return `content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1; opacity: ${opacity}; mix-blend-mode: ${blend};
  background:
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .16  0 0 0 0 .12  0 0 0 .55 -.08'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='520' height='520'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='3' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .3  0 0 0 .32 -.05'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>");`;
}
