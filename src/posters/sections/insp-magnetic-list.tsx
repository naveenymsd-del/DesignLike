import type { PosterProps } from "../types";

const display = { fontFamily: "var(--font-bricolage), sans-serif" };
const sans = { fontFamily: "var(--font-plex), sans-serif" };

const items = ["Harbour lights", "Paper mills", "Night ferry", "Salt archive", "Glasshouse"];
// Horizontal lean toward a cursor resting on row 2, falling off with distance.
const lean = [4, 14, 26, 14, 4];

export default function MagneticListPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#101114", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="magnetic-list-glow">
            <stop offset="0" stopColor="#7a5cff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#7a5cff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="150" r="120" fill="url(#magnetic-list-glow)" />
        {items.map((label, i) => {
          const y = 62 + i * 46;
          const active = i === 2;
          return (
            <g key={label} transform={`translate(${28 + lean[i]} 0)`}>
              <line x1="0" x2={330 - lean[i]} y1={y + 14} y2={y + 14} stroke="#2a2c33" />
              <text x="0" y={y} fontSize={active ? 26 : 22} fontWeight={active ? 700 : 500} fill={active ? "#f4f2ff" : "#6d7080"} style={display}>
                {label}
              </text>
              <text x={300 - lean[i]} y={y} fontSize="8" fill="#6d7080" textAnchor="end" style={sans}>
                {`0${i + 1}`}
              </text>
            </g>
          );
        })}
        <g transform="translate(246 112)">
          <rect width="96" height="64" rx="8" fill="#7a5cff" transform="rotate(-6 48 32)" />
          <g transform="rotate(-6 48 32)">
            <circle cx="30" cy="34" r="14" fill="#c9bcff" />
            <rect x="50" y="24" width="34" height="5" rx="2.5" fill="#efeaff" />
            <rect x="50" y="34" width="24" height="5" rx="2.5" fill="#efeaff" opacity="0.6" />
          </g>
        </g>
        <g transform="translate(232 150)">
          <circle r="9" fill="none" stroke="#f4f2ff" strokeWidth="1.5" />
          <circle r="2" fill="#f4f2ff" />
        </g>
      </svg>
    </div>
  );
}
