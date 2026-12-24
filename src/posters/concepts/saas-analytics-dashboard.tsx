import type { PosterProps } from "../types";

const kpis = [
  { label: "Active accounts", value: "4,812", delta: "+6.2%" },
  { label: "Net revenue", value: "$212k", delta: "+3.9%" },
  { label: "Churn", value: "1.8%", delta: "-0.4pt" },
];
const rows = [0.82, 0.64, 0.51, 0.37];

export default function SaasAnalyticsDashboardPoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#0B1020" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        <defs>
          <linearGradient id="saas-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38BDF8" stopOpacity="0.35" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sidebar */}
        <rect width="70" height="300" fill="#111833" />
        <rect x="14" y="16" width="20" height="20" rx="6" fill="#38BDF8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x="14" y={56 + i * 22} width="42" height="12" rx="3" fill={i === 0 ? "#22305F" : "transparent"} />
            <rect x="18" y={60 + i * 22} width={i === 0 ? 30 : 24} height="4" rx="2" fill={i === 0 ? "#E2E8F0" : "#475569"} />
          </g>
        ))}

        {/* Header */}
        <text x="86" y="32" fontSize="13" fontWeight="600" fill="#E2E8F0">Overview</text>
        <rect x="300" y="18" width="84" height="20" rx="6" fill="none" stroke="#2A3566" />
        <text x="310" y="31" fontSize="8" fill="#94A3B8">Last 30 days</text>

        {/* KPI tiles */}
        {kpis.map((k, i) => (
          <g key={k.label} transform={`translate(${86 + i * 101} 50)`}>
            <rect width="94" height="56" rx="8" fill="#121A38" stroke="#1F2A55" />
            <text x="10" y="17" fontSize="7.5" fill="#94A3B8">{k.label}</text>
            <text x="10" y="38" fontSize="16" fontWeight="700" fill="#F8FAFC" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
              {k.value}
            </text>
            <text x="10" y="50" fontSize="7.5" fill="#4ADE80">{k.delta}</text>
          </g>
        ))}

        {/* Line chart */}
        <g transform="translate(86 118)">
          <rect width="196" height="110" rx="8" fill="#121A38" stroke="#1F2A55" />
          {[30, 55, 80].map((y) => (
            <line key={y} x1="12" x2="184" y1={y} y2={y} stroke="#1F2A55" />
          ))}
          <path d="M12 86 L36 74 L60 78 L84 58 L108 62 L132 44 L156 48 L184 26 L184 98 L12 98 Z" fill="url(#saas-area)" />
          <path d="M12 86 L36 74 L60 78 L84 58 L108 62 L132 44 L156 48 L184 26" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 92 L36 88 L60 84 L84 80 L108 76 L132 70 L156 66 L184 60" fill="none" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="184" cy="26" r="3.5" fill="#0B1020" stroke="#38BDF8" strokeWidth="2" />
          <text x="12" y="16" fontSize="8" fill="#CBD5E1" fontWeight="600">Weekly active accounts</text>
        </g>

        {/* Bar breakdown */}
        <g transform="translate(290 118)">
          <rect width="94" height="110" rx="8" fill="#121A38" stroke="#1F2A55" />
          <text x="10" y="16" fontSize="8" fill="#CBD5E1" fontWeight="600">By plan</text>
          {rows.map((r, i) => (
            <g key={r}>
              <rect x="10" y={28 + i * 19} width="74" height="9" rx="3" fill="#1A2448" />
              <rect x="10" y={28 + i * 19} width={74 * r} height="9" rx="3" fill={i === 0 ? "#38BDF8" : "#6366F1"} fillOpacity={1 - i * 0.18} />
            </g>
          ))}
        </g>

        {/* Table */}
        <g transform="translate(86 238)">
          <rect width="298" height="52" rx="8" fill="#121A38" stroke="#1F2A55" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x="12" y={10 + i * 14} width="70" height="5" rx="2" fill="#334155" />
              <rect x="120" y={10 + i * 14} width="40" height="5" rx="2" fill="#334155" />
              <rect x="220" y={8 + i * 14} width="30" height="9" rx="4.5" fill={i === 1 ? "#3B1D2A" : "#12352A"} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
