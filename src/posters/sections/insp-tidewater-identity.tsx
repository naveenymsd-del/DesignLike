import type { PosterProps } from "../types";

const display = { fontFamily: "var(--font-bricolage), sans-serif" };
const sans = { fontFamily: "var(--font-plex), sans-serif", fontVariantNumeric: "tabular-nums" } as const;

const navy = "#13254a";
const sand = "#ecdcbc";
const sea = "#4f8fb3";

const times = [
  ["Pier 3", "06:40", "08:10", "09:55"],
  ["Gull island", "07:05", "08:35", "10:20"],
  ["Old harbour", "07:30", "09:00", "10:45"],
];

export default function TidewaterIdentityPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: navy, overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <clipPath id="tidewater-disc">
            <circle cx="110" cy="128" r="62" />
          </clipPath>
        </defs>
        <circle cx="110" cy="128" r="62" fill={sand} />
        <g clipPath="url(#tidewater-disc)" fill="none" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M40,${118 + i * 14} q17.5,-14 35,0 t35,0 t35,0 t35,0`}
              stroke={i % 2 === 0 ? navy : sea}
              strokeWidth="6"
            />
          ))}
        </g>
        <path d="M110,66 L110,112" stroke={navy} strokeWidth="6" strokeLinecap="round" />
        <path d="M86,82 L134,82" stroke={navy} strokeWidth="6" strokeLinecap="round" />
        <text x="44" y="232" fontSize="30" fontWeight="700" fill={sand} style={display} letterSpacing="-1">
          Tidewater
        </text>
        <text x="46" y="250" fontSize="8" fill={sea} style={sans}>
          Island ferries since 1961
        </text>

        <g transform="translate(212 58)" style={sans}>
          <rect width="160" height="184" rx="4" fill={sand} />
          <text x="12" y="22" fontSize="10" fontWeight="600" fill={navy} style={display}>
            Weekday sailings
          </text>
          <line x1="12" x2="148" y1="32" y2="32" stroke={navy} strokeWidth="1.4" />
          {times.map((row, r) => (
            <g key={row[0]} transform={`translate(12 ${52 + r * 40})`}>
              <text fontSize="7.5" fontWeight="600" fill={navy}>
                {row[0]}
              </text>
              {row.slice(1).map((t, c) => (
                <text key={t} x={c * 46} y="16" fontSize="9" fill={navy}>
                  {t}
                </text>
              ))}
              <line x1="0" x2="136" y1="26" y2="26" stroke={navy} strokeOpacity="0.2" />
            </g>
          ))}
          <rect x="12" y="160" width="10" height="10" rx="5" fill={sea} />
          <text x="28" y="168" fontSize="6.5" fill={navy}>
            Tide-dependent crossing
          </text>
        </g>
      </svg>
    </div>
  );
}
