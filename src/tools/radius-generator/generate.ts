/** Corner order follows CSS: top-left, top-right, bottom-right, bottom-left. */
export type Quad = [number, number, number, number];

export interface RadiusShape {
  horizontal: Quad; // % of width
  vertical: Quad; // % of height
}

export const CORNERS = ["Top left", "Top right", "Bottom right", "Bottom left"] as const;

const fmt = (n: number) => (n === 0 ? "0" : `${Math.round(n * 10) / 10}%`);

/** Collapse four values using CSS shorthand rules (1–4 values). */
export function shortenQuad([a, b, c, d]: Quad): number[] {
  if (b === d) {
    if (a === c) return a === b ? [a] : [a, b];
    return [a, b, c];
  }
  return [a, b, c, d];
}

const sameQuad = (x: Quad, y: Quad) => x.every((v, i) => v === y[i]);

/** Shortest valid `border-radius` value for the shape. */
export function serializeRadius(shape: RadiusShape): string {
  const h = shortenQuad(shape.horizontal).map(fmt).join(" ");
  if (sameQuad(shape.horizontal, shape.vertical)) return h;
  return `${h} / ${shortenQuad(shape.vertical).map(fmt).join(" ")}`;
}

/** Full 8-value form, always explicit. */
export function serializeRadiusLong(shape: RadiusShape): string {
  return `${shape.horizontal.map(fmt).join(" ")} / ${shape.vertical.map(fmt).join(" ")}`;
}

export function radiusCss(shape: RadiusShape, width: number, height: number): string {
  return `.shape {\n  width: ${width}px;\n  height: ${height}px;\n  border-radius: ${serializeRadius(shape)};\n}`;
}

/** Build a blob shape from 4 random numbers in 0..1 (opposite sides sum to 100% so edges meet). */
export function blobFromSeeds(s: Quad, v: Quad): RadiusShape {
  const pct = (x: number) => Math.round(25 + x * 50);
  const t = pct(s[0]);
  const b = pct(s[1]);
  const l = pct(v[0]);
  const r = pct(v[1]);
  return { horizontal: [t, 100 - t, 100 - b, b], vertical: [l, r, 100 - r, 100 - l] };
}

export const RADIUS_PRESETS: ReadonlyArray<{ name: string; value: RadiusShape }> = [
  { name: "Blob", value: { horizontal: [30, 70, 70, 30], vertical: [30, 30, 70, 70] } },
  { name: "Pebble", value: { horizontal: [63, 37, 54, 46], vertical: [55, 48, 52, 45] } },
  { name: "Drop", value: { horizontal: [0, 50, 50, 50], vertical: [0, 50, 50, 50] } },
  { name: "Leaf", value: { horizontal: [0, 100, 0, 100], vertical: [0, 100, 0, 100] } },
  { name: "Egg", value: { horizontal: [50, 50, 50, 50], vertical: [60, 60, 40, 40] } },
  { name: "Ticket", value: { horizontal: [12, 12, 12, 12], vertical: [12, 12, 12, 12] } },
  { name: "Circle", value: { horizontal: [50, 50, 50, 50], vertical: [50, 50, 50, 50] } },
];
