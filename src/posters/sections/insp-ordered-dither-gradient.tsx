import type { PosterProps } from "../types";

// 4×4 Bayer threshold matrix, normalised to 0..1.
const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const COLS = 64;
const ROWS = 48;
const CELL = 400 / COLS;

/** Light falloff: a low sun near the bottom-right, fading to dark sky at the top. */
function brightness(cx: number, cy: number) {
  const dx = cx / COLS - 0.72;
  const dy = cy / ROWS - 0.78;
  const sun = Math.max(0, 1 - Math.sqrt(dx * dx * 1.6 + dy * dy) * 1.4);
  const sky = cy / ROWS;
  return Math.min(1, sky * 0.55 + sun * 0.8);
}

// Pure and deterministic: computed once at module load.
const cells: [number, number][] = [];
for (let y = 0; y < ROWS; y++) {
  for (let x = 0; x < COLS; x++) {
    if (brightness(x, y) > bayer[y % 4][x % 4]) cells.push([x, y]);
  }
}
const path = cells.map(([x, y]) => `M${(x * CELL).toFixed(2)} ${(y * CELL).toFixed(2)}h${CELL}v${CELL}h-${CELL}z`).join("");

export default function OrderedDitherGradientPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#1b1446", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
        <path d={path} fill="#ff8a5c" />
        <rect x="0" y="252" width="400" height="48" fill="#1b1446" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 44 + (i % 2) * 10} y={258 + (i % 3) * 12} width={18 + (i % 4) * 6} height={CELL} fill="#ff8a5c" opacity="0.8" />
        ))}
        <text x="16" y="28" fontSize="11" fill="#ffd2bf" style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          Two inks, sixteen thresholds
        </text>
      </svg>
    </div>
  );
}
