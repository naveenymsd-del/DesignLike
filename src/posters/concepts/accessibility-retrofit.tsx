import type { PosterProps } from "../types";

const pairs = [
  { fg: "#111827", bg: "#FFFFFF", ratio: "17.7", pass: true },
  { fg: "#1D4ED8", bg: "#EFF6FF", ratio: "6.7", pass: true },
  { fg: "#9CA3AF", bg: "#FFFFFF", ratio: "2.5", pass: false },
];

export default function AccessibilityRetrofitPoster({ className }: PosterProps) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#F5F3EE" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="a11y-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#1A1A1A" strokeOpacity="0.06" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#a11y-grid)" />

        {/* Focus-ring study: a button with stacked rings */}
        <g transform="translate(34 46)">
          <rect x="-14" y="-14" width="188" height="76" rx="22" fill="none" stroke="#FFB000" strokeWidth="3" strokeDasharray="5 5" />
          <rect x="-7" y="-7" width="174" height="62" rx="16" fill="none" stroke="#0B57D0" strokeWidth="4" />
          <rect width="160" height="48" rx="10" fill="#0B57D0" />
          <text x="80" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="600" style={{ fontFamily: "var(--font-plex), system-ui" }}>
            Book a demo
          </text>
          <text x="-14" y="86" fill="#3D3D3D" fontSize="9" style={{ fontFamily: "var(--font-plex), system-ui" }}>
            2px offset, 3:1 against both surfaces
          </text>
        </g>

        {/* Tab order */}
        <g style={{ fontFamily: "var(--font-plex), system-ui" }}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${34 + i * 46} 168)`}>
              <rect width="36" height="24" rx="6" fill={i === 1 ? "#0B57D0" : "#FFFFFF"} stroke="#1A1A1A" strokeOpacity="0.25" />
              <circle cx="36" cy="0" r="8" fill="#1A1A1A" />
              <text x="36" y="3" textAnchor="middle" fontSize="8" fill="#FFFFFF" fontWeight="700">
                {i + 1}
              </text>
            </g>
          ))}
          <path d="M70 206 C 110 226, 150 226, 190 206" fill="none" stroke="#1A1A1A" strokeWidth="1.5" strokeDasharray="3 4" />
          <text x="34" y="236" fontSize="10" fill="#1A1A1A" fontWeight="600">Logical tab order</text>
        </g>

        {/* Contrast ratio cards */}
        <g style={{ fontFamily: "var(--font-plex), system-ui" }}>
          {pairs.map((p, i) => (
            <g key={p.ratio} transform={`translate(250 ${36 + i * 78})`}>
              <rect width="122" height="64" rx="8" fill={p.bg} stroke="#1A1A1A" strokeOpacity="0.15" />
              <text x="12" y="36" fontSize="24" fontWeight="700" fill={p.fg} style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
                Aa
              </text>
              <text x="58" y="28" fontSize="13" fontWeight="700" fill="#1A1A1A">
                {p.ratio}:1
              </text>
              <text x="58" y="44" fontSize="9" fill={p.pass ? "#0B6B3A" : "#B42318"}>
                {p.pass ? "Passes AA" : "Fails AA"}
              </text>
              {p.pass ? (
                <path d="M100 18 l5 5 l9 -10" fill="none" stroke="#0B6B3A" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <path d="M101 13 l11 11 M112 13 l-11 11" stroke="#B42318" strokeWidth="2.5" strokeLinecap="round" />
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
