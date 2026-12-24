import type { PosterProps } from "../types";

const steps = ["Phone", "Identity", "Selfie", "Account"];

export default function MobileBankingOnboardingPoster({ className }: PosterProps) {
  const font = { fontFamily: "var(--font-plex), system-ui" };
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "radial-gradient(120% 90% at 80% 10%, #D7F5E8 0%, #EAF4F0 40%, #F6F4EF 100%)" }}
    >
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={font}>
        {/* Copy column */}
        <text x="28" y="86" fontSize="24" fontWeight="700" fill="#0E2A22" letterSpacing="-0.02em" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
          <tspan x="28">Open an account</tspan>
          <tspan x="28" dy="28">in four steps</tspan>
        </text>
        <text x="28" y="136" fontSize="9" fill="#3E5A50">
          <tspan x="28">Progress you can see, a reason for every</tspan>
          <tspan x="28" dy="13">question, and a way back at each step.</tspan>
        </text>
        {steps.map((s, i) => (
          <g key={s} transform={`translate(28 ${178 + i * 22})`}>
            <circle cx="8" cy="0" r="8" fill={i < 2 ? "#0E7A55" : "none"} stroke="#0E7A55" strokeWidth="1.5" />
            {i < 1 ? (
              <path d="M4 0 l3 3 l5 -6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <text x="8" y="3" textAnchor="middle" fontSize="8" fontWeight="700" fill={i < 2 ? "#FFFFFF" : "#0E7A55"}>
                {i + 1}
              </text>
            )}
            <text x="24" y="3.5" fontSize="10" fontWeight={i === 1 ? 700 : 400} fill="#0E2A22">
              {s}
            </text>
          </g>
        ))}

        {/* Phone */}
        <g transform="translate(232 22)">
          <rect width="140" height="262" rx="26" fill="#0E2A22" />
          <rect x="7" y="7" width="126" height="248" rx="20" fill="#FFFFFF" />
          <rect x="52" y="14" width="36" height="8" rx="4" fill="#0E2A22" />
          <g transform="translate(19 36)">
            {steps.map((s, i) => (
              <rect key={s} x={i * 26} width="22" height="4" rx="2" fill={i < 2 ? "#0E7A55" : "#D5E3DD"} />
            ))}
          </g>
          <text x="19" y="62" fontSize="7" fill="#5F7A70">Step 2 of 4</text>
          <text x="19" y="80" fontSize="12" fontWeight="700" fill="#0E2A22" style={{ fontFamily: "var(--font-bricolage), system-ui" }}>
            Check your ID
          </text>
          {/* ID card */}
          <g transform="translate(19 92)">
            <rect width="102" height="64" rx="8" fill="#F2F7F5" stroke="#0E7A55" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="24" cy="30" r="12" fill="#C9DDD5" />
            <rect x="44" y="20" width="44" height="5" rx="2.5" fill="#9CB8AD" />
            <rect x="44" y="30" width="32" height="5" rx="2.5" fill="#C9DDD5" />
            <rect x="44" y="40" width="38" height="5" rx="2.5" fill="#C9DDD5" />
            <path d="M-3 8 V-3 H8 M94 -3 H105 V8 M105 56 V67 H94 M8 67 H-3 V56" fill="none" stroke="#0E2A22" strokeWidth="2" />
          </g>
          <text x="19" y="178" fontSize="7" fill="#3E5A50">
            <tspan x="19">We use this to confirm it is you.</tspan>
            <tspan x="19" dy="10">Your photo is never shared.</tspan>
          </text>
          <rect x="19" y="206" width="102" height="26" rx="13" fill="#0E7A55" />
          <text x="70" y="222" textAnchor="middle" fontSize="9" fontWeight="600" fill="#FFFFFF">Scan ID</text>
        </g>
      </svg>
    </div>
  );
}
