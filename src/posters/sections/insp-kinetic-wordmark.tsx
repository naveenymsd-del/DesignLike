import type { PosterProps } from "../types";

// Letters built from horizontal bars on a 5-row grid. Each value is [startCol, endCol] per row (cols 0..3).
const glyphs: Record<string, [number, number][][]> = {
  K: [[[0, 0], [3, 3]], [[0, 0], [2, 2]], [[0, 1]], [[0, 0], [2, 2]], [[0, 0], [3, 3]]],
  I: [[[0, 2]], [[1, 1]], [[1, 1]], [[1, 1]], [[0, 2]]],
  N: [[[0, 0], [3, 3]], [[0, 1], [3, 3]], [[0, 0], [2, 3]], [[0, 0], [3, 3]], [[0, 0], [3, 3]]],
  E: [[[0, 3]], [[0, 0]], [[0, 2]], [[0, 0]], [[0, 3]]],
  T: [[[0, 3]], [[1, 2]], [[1, 2]], [[1, 2]], [[1, 2]]],
};

const word = ["K", "I", "N", "E", "T", "I", "K"];
const BAR_H = 10;
const COL_W = 10;

export default function KineticWordmarkPoster({ className }: PosterProps) {
  // Three frames of the same wordmark: scattered, gathering, assembled.
  const frames = [
    { y: 40, spread: 1, opacity: 0.35 },
    { y: 120, spread: 0.45, opacity: 0.6 },
    { y: 200, spread: 0, opacity: 1 },
  ];
  return (
    <div className={className} aria-hidden style={{ background: "#0d0f1e", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {frames.map((f, fi) => (
          <g key={fi} opacity={f.opacity}>
            {word.map((ch, li) => {
              const baseX = 34 + li * 50;
              return glyphs[ch].map((row, r) =>
                row.map(([a, b], k) => {
                  const jitter = Math.sin(li * 3.1 + r * 1.7 + k) * 22 * f.spread;
                  return (
                    <rect
                      key={`${li}-${r}-${k}`}
                      x={baseX + a * COL_W + jitter}
                      y={f.y + r * BAR_H + Math.cos(li + r) * 6 * f.spread}
                      width={(b - a + 1) * COL_W - 1}
                      height={BAR_H - 2}
                      fill={fi === 2 ? (li % 3 === 1 ? "#ff5fa2" : "#e9ebff") : "#6f7bff"}
                    />
                  );
                }),
              );
            })}
          </g>
        ))}
        <text x="34" y="282" fontSize="9" fill="#9ca2c4" style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          Frames 1, 12 and 24 of a 400 ms assemble
        </text>
      </svg>
    </div>
  );
}
