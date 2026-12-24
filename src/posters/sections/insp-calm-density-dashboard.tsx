import type { PosterProps } from "../types";

const sans = { fontFamily: "var(--font-plex), sans-serif", fontVariantNumeric: "tabular-nums" } as const;

const rows = [
  ["North depot", "1,204", "98.2%", 0.82],
  ["Harbour line", "  867", "96.4%", 0.64],
  ["Mill street", "2,031", "99.1%", 0.91],
  ["East yard", "  412", "91.7%", 0.38],
  ["Canal works", "1,558", "97.6%", 0.74],
  ["Ridge office", "  239", "88.0%", 0.22],
] as const;

const spark = "M0,26 L14,22 L28,24 L42,15 L56,18 L70,10 L84,12 L98,5 L112,8";

export default function CalmDensityDashboardPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#eef0f3", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style={sans}>
        <rect x="0" y="0" width="74" height="300" fill="#e3e6eb" />
        <circle cx="20" cy="22" r="6" fill="#2a2f3d" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="14" y={48 + i * 18} width={i === 1 ? 46 : 36} height="5" rx="2.5" fill={i === 1 ? "#2a2f3d" : "#b7bdc9"} />
        ))}
        <rect x="88" y="16" width="298" height="268" rx="6" fill="#ffffff" stroke="#d9dde5" />
        <text x="102" y="38" fontSize="10" fontWeight="600" fill="#1d2130">
          Throughput this week
        </text>
        {[
          ["Orders", "6,311"],
          ["On time", "96.9%"],
          ["Exceptions", "14"],
        ].map(([label, value], i) => (
          <g key={label} transform={`translate(${102 + i * 64} 50)`}>
            <text y="8" fontSize="6" fill="#6b7183">
              {label}
            </text>
            <text y="24" fontSize="14" fontWeight="600" fill="#1d2130">
              {value}
            </text>
          </g>
        ))}
        <g transform="translate(296 48)">
          <path d={spark} fill="none" stroke="#2433ff" strokeWidth="1.6" strokeLinejoin="round" transform="scale(0.68)" />
          <circle cx={112 * 0.68} cy={8 * 0.68} r="2.2" fill="#2433ff" />
        </g>
        <line x1="102" x2="372" y1="92" y2="92" stroke="#d9dde5" />
        {["Site", "Orders", "On time", "Load"].map((h, i) => (
          <text key={h} x={[102, 210, 262, 306][i]} y="106" fontSize="6.2" fill="#6b7183">
            {h}
          </text>
        ))}
        {rows.map(([site, orders, rate, load], i) => {
          const y = 124 + i * 24;
          return (
            <g key={site} fontSize="7.4" fill="#1d2130">
              <line x1="102" x2="372" y1={y + 9} y2={y + 9} stroke="#eef0f3" />
              <text x="102" y={y}>{site}</text>
              <text x="210" y={y} xmlSpace="preserve">
                {orders}
              </text>
              <text x="262" y={y}>{rate}</text>
              <rect x="306" y={y - 6} width="60" height="5" rx="2.5" fill="#eef0f3" />
              <rect x="306" y={y - 6} width={60 * load} height="5" rx="2.5" fill={load < 0.3 ? "#2433ff" : "#9aa1b3"} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
