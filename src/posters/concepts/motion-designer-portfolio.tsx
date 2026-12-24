import type { PosterProps } from "../types";

const keys = [
  { track: 0, at: [20, 92, 168] },
  { track: 1, at: [48, 130] },
  { track: 2, at: [20, 60, 112, 196] },
];

export default function MotionDesignerPortfolioPoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#121014" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        <defs>
          <linearGradient id="motion-curve" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FF4D8D" />
            <stop offset="1" stopColor="#FFC83D" />
          </linearGradient>
        </defs>

        {/* Name */}
        <text x="26" y="58" fontSize="34" fontWeight="800" fill="#F4EFE6" letterSpacing="-0.03em" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
          Mira Okafor
        </text>
        <text x="26" y="78" fontSize="9" fill="#A69FB0">Motion design for brands that move. Placeholder name.</text>

        {/* Easing graph */}
        <g transform="translate(250 22)">
          <rect width="124" height="124" rx="10" fill="#1C1920" stroke="#2C2832" />
          <line x1="14" y1="110" x2="110" y2="14" stroke="#3A3542" strokeDasharray="3 3" />
          <path d="M14 110 C 70 110, 44 14, 110 14" fill="none" stroke="url(#motion-curve)" strokeWidth="3" strokeLinecap="round" />
          <line x1="14" y1="110" x2="70" y2="110" stroke="#FF4D8D" strokeWidth="1" />
          <line x1="110" y1="14" x2="44" y2="14" stroke="#FFC83D" strokeWidth="1" />
          <circle cx="70" cy="110" r="4" fill="#121014" stroke="#FF4D8D" strokeWidth="1.5" />
          <circle cx="44" cy="14" r="4" fill="#121014" stroke="#FFC83D" strokeWidth="1.5" />
          <text x="14" y="124" fontSize="7" fill="#A69FB0">0.6, 0, 0.3, 1</text>
        </g>

        {/* Motion trail: a dot easing across */}
        <g>
          {[0, 0.05, 0.16, 0.36, 0.62, 0.84, 0.95, 1].map((t, i) => (
            <circle key={t} cx={30 + t * 190} cy="122" r={4 + i * 0.9} fill="#FF4D8D" fillOpacity={0.15 + i * 0.11} />
          ))}
        </g>

        {/* Timeline */}
        <g transform="translate(26 168)">
          <rect width="348" height="110" rx="10" fill="#1C1920" stroke="#2C2832" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <g key={i}>
              <line x1={72 + i * 32} x2={72 + i * 32} y1="12" y2="20" stroke="#4A4452" />
              <text x={72 + i * 32} y="10" textAnchor="middle" fontSize="6" fill="#6F6878">{i * 6}f</text>
            </g>
          ))}
          {["Position", "Scale", "Opacity"].map((label, i) => (
            <g key={label} transform={`translate(0 ${32 + i * 24})`}>
              <text x="12" y="10" fontSize="8" fill="#D6D0DC">{label}</text>
              <rect x="72" y="2" width="264" height="12" rx="3" fill="#25212A" />
            </g>
          ))}
          {keys.map((k) =>
            k.at.map((x) => (
              <rect key={`${k.track}-${x}`} x={72 + x - 4} y={34 + k.track * 24} width="8" height="8" transform={`rotate(45 ${72 + x} ${38 + k.track * 24})`} fill={k.track === 0 ? "#FF4D8D" : k.track === 1 ? "#FFC83D" : "#8C7BFF"} />
            )),
          )}
          <line x1="196" x2="196" y1="12" y2="102" stroke="#FFC83D" strokeWidth="1.5" />
          <path d="M191 12 h10 l-5 6 z" fill="#FFC83D" />
        </g>
      </svg>
    </div>
  );
}
