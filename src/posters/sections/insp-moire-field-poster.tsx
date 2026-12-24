import type { PosterProps } from "../types";

const display = { fontFamily: "var(--font-bricolage), sans-serif" };

export default function MoireFieldPosterPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#f2efe6", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="moire-field-a" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="2" fill="#16161d" />
          </pattern>
          <pattern id="moire-field-b" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">
            <rect width="5" height="2" fill="#16161d" />
          </pattern>
          <pattern id="moire-field-c" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)">
            <rect width="6" height="1.6" fill="#d9381e" />
          </pattern>
          <clipPath id="moire-field-disc">
            <circle cx="236" cy="138" r="104" />
          </clipPath>
        </defs>
        <rect x="24" y="24" width="352" height="224" fill="url(#moire-field-a)" />
        <rect x="24" y="24" width="352" height="224" fill="url(#moire-field-b)" opacity="0.9" />
        <g clipPath="url(#moire-field-disc)">
          <rect x="0" y="0" width="400" height="300" fill="#f2efe6" />
          <rect x="0" y="0" width="400" height="300" fill="url(#moire-field-a)" />
          <rect x="0" y="0" width="400" height="300" fill="url(#moire-field-c)" />
        </g>
        <circle cx="236" cy="138" r="104" fill="none" stroke="#16161d" strokeWidth="1.5" />
        <rect x="24" y="252" width="352" height="30" fill="#f2efe6" />
        <text x="24" y="278" fontSize="20" fontWeight="800" fill="#16161d" letterSpacing="-0.5" style={display}>
          Interference
        </text>
        <text x="376" y="278" fontSize="9" fill="#16161d" textAnchor="end" style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          Two fields, four degrees apart
        </text>
      </svg>
    </div>
  );
}
