import type { PosterProps } from "../types";

const swatches = ["#0F172A", "#334155", "#64748B", "#CBD5E1", "#F1F5F9"];
const accent = ["#3A1FA8", "#5B3DF5", "#8B76FF", "#C9C0FF", "#EEEBFF"];
const scale = [
  { size: 40, y: 66, label: "Display 48/52" },
  { size: 28, y: 112, label: "H1 32/38" },
  { size: 20, y: 148, label: "H2 24/30" },
  { size: 14, y: 176, label: "Body 16/24" },
  { size: 11, y: 200, label: "Small 13/20" },
];
const spacing = [4, 8, 12, 16, 24, 32, 48];

export default function DesignSystemFoundationsPoster({ className }: PosterProps) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#FBFAF7" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <line x1="200" y1="24" x2="200" y2="276" stroke="#0F172A" strokeOpacity="0.12" />

        {/* Type scale ladder */}
        <g style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
          {scale.map((s) => (
            <g key={s.label}>
              <text x="26" y={s.y} fontSize={s.size} fontWeight="700" fill="#0F172A" letterSpacing="-0.02em">
                Ag
              </text>
              <text x="110" y={s.y - 2} fontSize="9" fill="#64748B" style={{ fontFamily: "var(--font-plex), system-ui" }}>
                {s.label}
              </text>
              <line x1="26" y1={s.y + 4} x2="180" y2={s.y + 4} stroke="#0F172A" strokeOpacity="0.08" />
            </g>
          ))}
        </g>

        {/* Colour ramps */}
        <g>
          {[swatches, accent].map((ramp, r) => (
            <g key={r} transform={`translate(222 ${32 + r * 62})`}>
              {ramp.map((c, i) => (
                <rect key={c} x={i * 32} width="30" height="44" rx="4" fill={c} stroke="#0F172A" strokeOpacity="0.08" />
              ))}
              <text x="0" y="56" fontSize="8" fill="#64748B" style={{ fontFamily: "var(--font-plex), system-ui" }}>
                {r === 0 ? "neutral 900 to 50" : "accent 800 to 50"}
              </text>
            </g>
          ))}
        </g>

        {/* Spacing scale */}
        <g transform="translate(222 172)">
          {spacing.map((s, i) => (
            <g key={s} transform={`translate(${i * 22} 0)`}>
              <rect x="0" y={64 - s} width="14" height={s} fill="#5B3DF5" fillOpacity={0.35 + i * 0.09} />
              <text x="7" y="78" textAnchor="middle" fontSize="7" fill="#64748B" style={{ fontFamily: "var(--font-plex), system-ui" }}>
                {s}
              </text>
            </g>
          ))}
          <text x="0" y="96" fontSize="9" fontWeight="600" fill="#0F172A" style={{ fontFamily: "var(--font-plex), system-ui" }}>
            Spacing on a 4px base
          </text>
        </g>

        {/* Radius tokens */}
        <g transform="translate(26 236)">
          {[0, 4, 10, 18].map((r, i) => (
            <rect key={r} x={i * 40} width="30" height="30" rx={r} fill="none" stroke="#0F172A" strokeWidth="1.5" />
          ))}
        </g>
      </svg>
    </div>
  );
}
