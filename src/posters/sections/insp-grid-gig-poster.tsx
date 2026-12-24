import type { PosterProps } from "../types";

const display = { fontFamily: "var(--font-bricolage), sans-serif" };
const sans = { fontFamily: "var(--font-plex), sans-serif" };

export default function GridGigPosterPoster({ className }: PosterProps) {
  const cols = 6;
  const colW = 400 / cols;
  return (
    <div className={className} aria-hidden style={{ background: "#f3f0e8", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`c${i}`} x1={i * colW} x2={i * colW} y1="0" y2="300" stroke="#d8d2c4" strokeWidth="0.6" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`r${i}`} x1="0" x2="400" y1={i * 50} y2={i * 50} stroke="#d8d2c4" strokeWidth="0.6" />
        ))}
        <rect x={colW * 4} y="50" width={colW * 2} height="150" fill="#e0301e" />
        <text x="10" y="196" fontSize="190" fontWeight="800" fill="#141414" letterSpacing="-12" style={display}>
          21
        </text>
        <text x={colW * 4 + 8} y="72" fontSize="10" fontWeight="700" fill="#f3f0e8" style={display}>
          Low Orchard
        </text>
        <text x={colW * 4 + 8} y="84" fontSize="7" fill="#f3f0e8" style={sans}>
          with the Quiet Engines
        </text>
        <text x={colW * 4 + 8} y="188" fontSize="22" fontWeight="800" fill="#f3f0e8" style={display}>
          Mar
        </text>
        <g style={sans} fontSize="7" fill="#141414">
          <text x="10" y="222">Doors 19:30</text>
          <text x="10" y="234">Hall of Weights, Basel</text>
          <text x={colW * 2 + 6} y="222">Tickets at the door</text>
          <text x={colW * 2 + 6} y="234">and at the corner kiosk</text>
          <text x={colW * 4 + 6} y="222">Grid study no. 6</text>
          <text x={colW * 4 + 6} y="234">Six columns, one red</text>
        </g>
        <rect x="10" y="262" width={colW * 2 - 20} height="3" fill="#141414" />
        <rect x={colW * 2 + 6} y="262" width={colW - 12} height="3" fill="#141414" />
        <circle cx={colW * 5 + 30} cy="270" r="9" fill="none" stroke="#e0301e" strokeWidth="2" />
      </svg>
    </div>
  );
}
