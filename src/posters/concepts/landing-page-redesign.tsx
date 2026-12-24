import type { PosterProps } from "../types";

export default function LandingPageRedesignPoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#ECE9E2" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        <defs>
          <linearGradient id="redesign-old" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5C7CBA" />
            <stop offset="1" stopColor="#2F4A80" />
          </linearGradient>
          <clipPath id="redesign-left">
            <rect width="200" height="300" />
          </clipPath>
        </defs>

        {/* Before: crowded, dated */}
        <g clipPath="url(#redesign-left)">
          <rect width="200" height="300" fill="#DADDE3" />
          <rect width="200" height="26" fill="url(#redesign-old)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={10 + i * 31} y="10" width="24" height="5" rx="1" fill="#DDE6F7" />
          ))}
          <rect x="10" y="38" width="180" height="92" fill="#B8C3D6" />
          <path d="M10 130 L60 84 L96 112 L130 70 L190 130 Z" fill="#9AA8C2" />
          <circle cx="160" cy="58" r="10" fill="#E6D48A" />
          <text x="100" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2F3B52" style={{ fontFamily: "Georgia, serif" }}>
            Welcome to our innovative platform!!
          </text>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={10 + i * 62} y="164" width="56" height="62" fill="#F1F2F5" stroke="#AEB6C4" />
          ))}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={24 + i * 62} y="178" width="28" height="28" rx="14" fill="#C6CFDE" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="10" y={236 + i * 9} width={180 - i * 22} height="4" fill="#AEB6C4" />
          ))}
          <rect x="128" y="270" width="64" height="20" rx="2" fill="#E8792B" />
          <text x="160" y="283" textAnchor="middle" fontSize="7" fontWeight="700" fill="#FFFFFF">CLICK HERE</text>
          <text x="10" y="294" fontSize="7" fill="#5A6478">Before</text>
        </g>

        {/* After: calm, focused */}
        <g transform="translate(200 0)">
          <rect width="200" height="300" fill="#FBFAF6" />
          <rect x="16" y="14" width="14" height="14" rx="4" fill="#1E3A2F" />
          <rect x="132" y="16" width="52" height="11" rx="5.5" fill="#1E3A2F" />
          <text x="16" y="74" fontSize="19" fontWeight="700" fill="#1E3A2F" letterSpacing="-0.03em" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
            <tspan x="16">Close the books</tspan>
            <tspan x="16" dy="21">in an afternoon.</tspan>
          </text>
          <text x="16" y="114" fontSize="7.5" fill="#56645C">
            <tspan x="16">One sentence that says who it is for</tspan>
            <tspan x="16" dy="10">and what changes on day one.</tspan>
          </text>
          <rect x="16" y="136" width="78" height="22" rx="7" fill="#1E3A2F" />
          <text x="55" y="150" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#FFFFFF">Start free trial</text>
          <text x="104" y="150" fontSize="7.5" fill="#1E3A2F" textDecoration="underline">See pricing</text>
          <rect x="16" y="176" width="168" height="96" rx="10" fill="#E6EFE9" />
          <rect x="28" y="188" width="144" height="72" rx="6" fill="#FFFFFF" />
          <path d="M38 248 L66 232 L92 238 L120 214 L160 204" fill="none" stroke="#2F7D5B" strokeWidth="2" strokeLinecap="round" />
          <text x="184" y="294" textAnchor="end" fontSize="7" fill="#56645C">After</text>
        </g>
        <line x1="200" x2="200" y1="0" y2="300" stroke="#141414" strokeWidth="2" />
        <circle cx="200" cy="150" r="11" fill="#141414" />
        <path d="M196 146 l-4 4 l4 4 M204 146 l4 4 l-4 4" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
