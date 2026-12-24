import type { PosterProps } from "../types";

const sans = { fontFamily: "var(--font-plex), sans-serif" };

// Each rung: an easing curve drawn in a small box, and a ghosted trail of dot positions sampled at equal time steps.
const rungs: { name: string; bezier: [number, number, number, number]; color: string }[] = [
  { name: "Linear", bezier: [0, 0, 1, 1], color: "#9ca2c4" },
  { name: "Ease out", bezier: [0.2, 0.8, 0.2, 1], color: "#6f7bff" },
  { name: "Ease in out", bezier: [0.65, 0, 0.35, 1], color: "#e9ebff" },
  { name: "Spring", bezier: [0.34, 1.4, 0.5, 1], color: "#ff5fa2" },
  { name: "Anticipate", bezier: [0.6, -0.3, 0.7, 0.4], color: "#ffd166" },
];

function cubic(p1: number, p2: number, t: number) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

/** Sample progress at equal x (time) using bisection on the x-curve. */
function progressAt(b: [number, number, number, number], time: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (cubic(b[0], b[2], mid) < time) lo = mid;
    else hi = mid;
  }
  return cubic(b[1], b[3], (lo + hi) / 2);
}

export default function EasingLadderPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#0d0f1e", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style={sans}>
        {rungs.map((r, i) => {
          const y = 34 + i * 54;
          const [x1, y1, x2, y2] = r.bezier;
          const s = 34;
          const curve = `M0,${s} C${x1 * s},${s - y1 * s} ${x2 * s},${s - y2 * s} ${s},0`;
          return (
            <g key={r.name}>
              <g transform={`translate(24 ${y - 4})`}>
                <rect width={s} height={s} fill="none" stroke="#2a2f4d" />
                <path d={curve} fill="none" stroke={r.color} strokeWidth="1.6" />
              </g>
              <text x="70" y={y + 4} fontSize="8" fill="#e9ebff">
                {r.name}
              </text>
              <text x="70" y={y + 16} fontSize="6" fill="#9ca2c4">
                {r.bezier.join(", ")}
              </text>
              <line x1="150" x2="380" y1={y + 13} y2={y + 13} stroke="#2a2f4d" />
              {Array.from({ length: 11 }, (_, k) => {
                const p = progressAt(r.bezier, k / 10);
                return (
                  <circle
                    key={k}
                    cx={156 + p * 218}
                    cy={y + 13}
                    r={k === 10 ? 5 : 3}
                    fill={r.color}
                    opacity={k === 10 ? 1 : 0.18 + k * 0.05}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
