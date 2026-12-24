import type { PosterProps } from "../types";

// Every shape is a pair of facets: a lit face and a shaded face, like a crease in paper.
const peaks = [
  { x: 40, w: 150, h: 150, light: "#f2a65a", dark: "#d97c33" },
  { x: 150, w: 180, h: 190, light: "#e86f51", dark: "#c24d35" },
  { x: 280, w: 150, h: 130, light: "#f2a65a", dark: "#d97c33" },
];

export default function FoldedPaperIllustrationPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#fbefd9", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <circle cx="300" cy="78" r="30" fill="#f7d27a" />
        <path d="M270,78 A30,30 0 0 0 330,78 Z" fill="#efbd57" />
        {peaks.map((p) => {
          const base = 260;
          const apex = `${p.x + p.w * 0.45},${base - p.h}`;
          return (
            <g key={p.x}>
              <polygon points={`${p.x},${base} ${apex} ${p.x + p.w * 0.52},${base}`} fill={p.light} />
              <polygon points={`${p.x + p.w * 0.52},${base} ${apex} ${p.x + p.w},${base}`} fill={p.dark} />
            </g>
          );
        })}
        {/* folded paper boat */}
        <g transform="translate(150 236)">
          <polygon points="0,10 40,10 32,26 8,26" fill="#2f5d8c" />
          <polygon points="20,-22 20,10 0,10" fill="#ffffff" />
          <polygon points="20,-22 20,10 36,10" fill="#dfe6ef" />
        </g>
        {/* folded birds */}
        {[
          [90, 70, 1],
          [120, 56, 0.7],
          [210, 92, 0.85],
        ].map(([x, y, s]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
            <polygon points="0,0 14,6 10,12" fill="#3b3a4a" />
            <polygon points="28,0 14,6 18,12" fill="#5a596c" />
          </g>
        ))}
        <rect x="0" y="260" width="400" height="40" fill="#3d7fb8" />
        <polygon points="0,260 400,260 400,272 0,268" fill="#5a9bd0" />
        {[40, 120, 230, 330].map((x) => (
          <polygon key={x} points={`${x},280 ${x + 18},276 ${x + 36},280 ${x + 18},282`} fill="#9cc6e8" />
        ))}
      </svg>
    </div>
  );
}
