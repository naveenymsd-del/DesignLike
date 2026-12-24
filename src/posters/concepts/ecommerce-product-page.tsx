import type { PosterProps } from "../types";

const sizes = ["38", "39", "40", "41", "42", "43"];

export default function EcommerceProductPagePoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: "#F7F2EA" }}>
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        <defs>
          <radialGradient id="ecom-spot" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E9DFD0" />
          </radialGradient>
        </defs>

        {/* Gallery */}
        <rect x="20" y="20" width="200" height="200" rx="10" fill="url(#ecom-spot)" />
        {/* Sneaker silhouette */}
        <g transform="translate(40 92)">
          <path d="M6 60 C 6 40, 30 34, 52 30 C 70 26, 80 6, 98 8 C 112 10, 118 24, 132 30 C 150 38, 160 44, 160 58 L160 66 L6 66 Z" fill="#C8553D" />
          <path d="M6 60 L160 60 L160 72 C 120 76, 40 76, 6 72 Z" fill="#2B2420" />
          <path d="M64 30 l10 14 M76 24 l10 14 M88 18 l10 14" stroke="#F7F2EA" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="84" cy="86" rx="76" ry="5" fill="#2B2420" opacity="0.12" />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={20 + i * 52} y="230" width="44" height="44" rx="6" fill={i === 0 ? "#FFFFFF" : "#EDE4D6"} stroke={i === 0 ? "#2B2420" : "none"} strokeWidth="1.5" />
        ))}

        {/* Buy box */}
        <g transform="translate(238 26)">
          <text y="0" fontSize="8" fill="#7A6E64">Trail runners</text>
          <text y="24" fontSize="18" fontWeight="700" fill="#2B2420" letterSpacing="-0.02em" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
            Ridgeline 2
          </text>
          <text y="44" fontSize="13" fontWeight="600" fill="#2B2420">$138</text>
          <g transform="translate(0 52)">
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} transform={`translate(${i * 11} 0)`} d="M5 0 L6.4 3.2 L10 3.5 L7.3 5.8 L8.1 9.3 L5 7.5 L1.9 9.3 L2.7 5.8 L0 3.5 L3.6 3.2 Z" fill={i < 4 ? "#E0A12E" : "#D9CFC1"} />
            ))}
            <text x="60" y="8.5" fontSize="7.5" fill="#7A6E64">4.6 from 312 reviews</text>
          </g>
          <text y="84" fontSize="8" fontWeight="600" fill="#2B2420">Colour</text>
          {["#C8553D", "#3F5A4A", "#2B2420"].map((c, i) => (
            <circle key={c} cx={9 + i * 24} cy="100" r="8" fill={c} stroke={i === 0 ? "#2B2420" : "none"} strokeWidth="1.5" strokeOpacity="0.9" />
          ))}
          <text y="128" fontSize="8" fontWeight="600" fill="#2B2420">Size (EU)</text>
          {sizes.map((s, i) => (
            <g key={s} transform={`translate(${(i % 3) * 46} ${136 + Math.floor(i / 3) * 24})`}>
              <rect width="40" height="19" rx="5" fill={i === 2 ? "#2B2420" : "#FFFFFF"} stroke="#2B2420" strokeOpacity={i === 2 ? 1 : 0.2} />
              <text x="20" y="13" textAnchor="middle" fontSize="8" fill={i === 2 ? "#FFFFFF" : i === 5 ? "#B5A99B" : "#2B2420"} textDecoration={i === 5 ? "line-through" : undefined}>
                {s}
              </text>
            </g>
          ))}
          <rect y="192" width="138" height="28" rx="8" fill="#2B2420" />
          <text x="69" y="210" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#FFFFFF">Add to bag</text>
          <text y="236" fontSize="7.5" fill="#3F5A4A">Free returns within 30 days</text>
          <text y="248" fontSize="7.5" fill="#7A6E64">Ships in 1 to 2 working days</text>
        </g>
      </svg>
    </div>
  );
}
