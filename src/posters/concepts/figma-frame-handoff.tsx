import type { PosterProps } from "../types";

const red = "#F24E1E";

export default function FigmaFrameHandoffPoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#2C2C2C" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        <defs>
          <pattern id="handoff-dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#FFFFFF" fillOpacity="0.08" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#handoff-dots)" />

        {/* Frame label */}
        <text x="60" y="44" fontSize="8" fill="#A0A0A0">Pricing card / Desktop</text>

        {/* Frame */}
        <g transform="translate(60 52)">
          <rect width="190" height="210" rx="14" fill="#FFFFFF" />
          <rect x="-1" y="-1" width="192" height="212" rx="15" fill="none" stroke="#0D99FF" strokeWidth="1.2" />
          {[[-1, -1], [191, -1], [-1, 211], [191, 211]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x - 3} y={y - 3} width="6" height="6" fill="#FFFFFF" stroke="#0D99FF" />
          ))}
          <text x="24" y="44" fontSize="10" fill="#6B6B76">Team</text>
          <text x="24" y="76" fontSize="26" fontWeight="700" fill="#16161D" letterSpacing="-0.02em" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
            $24
          </text>
          <text x="76" y="76" fontSize="9" fill="#6B6B76">per seat / month</text>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(24 ${100 + i * 20})`}>
              <circle cx="5" cy="0" r="5" fill="#E8F0FF" />
              <path d="M2.5 0 l2 2 l3.5 -4" fill="none" stroke="#2433FF" strokeWidth="1.3" />
              <rect x="16" y="-3" width={96 - i * 14} height="6" rx="3" fill="#E4E4EA" />
            </g>
          ))}
          <rect x="24" y="162" width="142" height="32" rx="10" fill="#2433FF" />
          <text x="95" y="182" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#FFFFFF">Choose Team</text>

          {/* Redlines */}
          <g stroke={red} strokeWidth="1" fill="none">
            <path d="M0 24 H24 M0 21 V27 M24 21 V27" />
            <path d="M190 24 H166 M190 21 V27 M166 21 V27" />
            <path d="M95 132 V162 M92 132 H98 M92 162 H98" strokeDasharray="2 2" />
            <path d="M24 200 H166 M24 197 V203 M166 197 V203" />
          </g>
          <g fontSize="7" fontWeight="700" fill="#FFFFFF">
            <rect x="4" y="9" width="16" height="11" rx="2" fill={red} />
            <text x="12" y="17" textAnchor="middle">24</text>
            <rect x="100" y="141" width="16" height="11" rx="2" fill={red} />
            <text x="108" y="149" textAnchor="middle">24</text>
            <rect x="85" y="204" width="20" height="11" rx="2" fill={red} />
            <text x="95" y="212" textAnchor="middle">142</text>
          </g>
        </g>

        {/* Inspect panel */}
        <g transform="translate(276 52)">
          <rect width="104" height="210" rx="8" fill="#1E1E1E" stroke="#3A3A3A" />
          <text x="10" y="18" fontSize="8" fontWeight="600" fill="#FFFFFF">Inspect</text>
          {[
            ["Width", "Fill"],
            ["Padding", "24"],
            ["Radius", "14"],
            ["Gap", "12"],
          ].map(([k, v], i) => (
            <g key={k} transform={`translate(10 ${36 + i * 16})`}>
              <text fontSize="7" fill="#9A9A9A">{k}</text>
              <text x="84" textAnchor="end" fontSize="7" fill="#E6E6E6">{v}</text>
            </g>
          ))}
          <line x1="10" x2="94" y1="104" y2="104" stroke="#3A3A3A" />
          <text x="10" y="120" fontSize="7" fill="#9A9A9A">Tokens</text>
          {[
            ["#2433FF", "accent"],
            ["#16161D", "ink"],
            ["#E4E4EA", "rule"],
          ].map(([c, n], i) => (
            <g key={n} transform={`translate(10 ${130 + i * 16})`}>
              <rect width="10" height="10" rx="2" fill={c} stroke="#3A3A3A" />
              <text x="16" y="8" fontSize="7" fill="#E6E6E6" style={{ fontFamily: "var(--font-jetbrains), ui-monospace" }}>
                color.{n}
              </text>
            </g>
          ))}
          <rect x="10" y="184" width="84" height="16" rx="4" fill="#0D99FF" fillOpacity="0.18" />
          <text x="52" y="195" textAnchor="middle" fontSize="7" fill="#7CC4FF" style={{ fontFamily: "var(--font-jetbrains), ui-monospace" }}>
            {"<PricingCard />"}
          </text>
        </g>
      </svg>
    </div>
  );
}
