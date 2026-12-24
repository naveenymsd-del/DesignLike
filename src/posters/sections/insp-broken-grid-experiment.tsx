import type { PosterProps } from "../types";

const display = { fontFamily: "var(--font-bricolage), sans-serif" };
const sans = { fontFamily: "var(--font-plex), sans-serif" };

export default function BrokenGridExperimentPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#ecebe6", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={40 + i * 80} x2={40 + i * 80} y1="0" y2="300" stroke="#c9c6bc" strokeDasharray="3 4" strokeWidth="0.7" />
        ))}
        <rect x="40" y="30" width="160" height="170" fill="#1f1e24" />
        <rect x="150" y="90" width="150" height="150" fill="#2433ff" transform="rotate(-4 225 165)" />
        <rect x="262" y="20" width="104" height="120" fill="#f0c33c" />
        <text x="48" y="78" fontSize="44" fontWeight="800" fill="#ecebe6" letterSpacing="-2" style={display}>
          Off
        </text>
        <text x="160" y="196" fontSize="52" fontWeight="800" fill="#ecebe6" letterSpacing="-2" style={display} transform="rotate(-4 225 165)">
          grid
        </text>
        <text
          x="0"
          y="0"
          fontSize="10"
          fill="#1f1e24"
          style={sans}
          transform="translate(352 160) rotate(90)"
        >
          Columns are a suggestion
        </text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="48" y={222 + i * 12} width={[130, 110, 140, 70][i]} height="4" rx="2" fill="#1f1e24" opacity="0.65" />
        ))}
        {[0, 1, 2].map((i) => (
          <rect key={i} x="270" y={156 + i * 10} width={[80, 66, 74][i]} height="3.5" rx="1.75" fill="#1f1e24" opacity="0.5" />
        ))}
        <circle cx="300" cy="250" r="26" fill="none" stroke="#e0301e" strokeWidth="2" />
        <line x1="274" x2="326" y1="276" y2="224" stroke="#e0301e" strokeWidth="2" />
        <rect x="18" y="120" width="40" height="40" fill="#e0301e" />
      </svg>
    </div>
  );
}
