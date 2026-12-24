import type { PosterProps } from "../types";

// Isometric projection: x axis runs down-right, y axis down-left, z straight up.
const C = Math.cos(Math.PI / 6);
const S = 0.5;
function iso(x: number, y: number, z: number): [number, number] {
  return [200 + (x - y) * C, 70 + (x + y) * S - z];
}
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

function Box({ x, y, z, w, d, h, top, left, right }: { x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string }) {
  const a = iso(x, y, z + h);
  const b = iso(x + w, y, z + h);
  const c = iso(x + w, y + d, z + h);
  const e = iso(x, y + d, z + h);
  const b0 = iso(x + w, y, z);
  const c0 = iso(x + w, y + d, z);
  const e0 = iso(x, y + d, z);
  return (
    <g>
      <polygon points={[a, b, c, e].map(pt).join(" ")} fill={top} />
      <polygon points={[e, c, c0, e0].map(pt).join(" ")} fill={left} />
      <polygon points={[c, b, b0, c0].map(pt).join(" ")} fill={right} />
    </g>
  );
}

const products = [
  { x: 10, y: 10, w: 40, d: 40, h: 54, col: ["#ffd98a", "#e9b04f", "#c98f2f"] },
  { x: 60, y: 10, w: 34, d: 40, h: 36, col: ["#9fd3c7", "#5ea99a", "#3f877a"] },
  { x: 104, y: 10, w: 44, d: 40, h: 66, col: ["#f4a3b4", "#d86f87", "#b2506a"] },
  { x: 158, y: 10, w: 30, d: 40, h: 28, col: ["#b4bcff", "#7c87f0", "#5560cc"] },
];

export default function IsometricShelfPoster({ className }: PosterProps) {
  const shelves = [0, 92];
  return (
    <div className={className} aria-hidden style={{ background: "linear-gradient(160deg,#f5f1ea,#e4ddd1)", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {shelves.map((lift, si) => (
          <g key={lift} transform={`translate(${si === 0 ? -40 : 30} ${si === 0 ? 120 : 10})`}>
            <Box x={0} y={0} z={-8} w={200} d={60} h={8} top="#c9ab86" left="#a8885f" right="#8f7049" />
            {products.map((p, i) => {
              const shift = si === 1 ? (i + 1) % products.length : i;
              const q = products[shift];
              return (
                <Box
                  key={i}
                  x={p.x}
                  y={p.y}
                  z={0}
                  w={p.w}
                  d={p.d}
                  h={q.h * (si === 1 ? 0.8 : 1)}
                  top={q.col[0]}
                  left={q.col[1]}
                  right={q.col[2]}
                />
              );
            })}
          </g>
        ))}
        <text x="20" y="284" fontSize="9" fill="#5b5245" style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          Isometric shelf, 30° projection
        </text>
      </svg>
    </div>
  );
}
