import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const display = "var(--font-bricolage), system-ui, sans-serif";

function gearPath(cx: number, cy: number, r: number, teeth: number, depth: number) {
  const pts: string[] = [];
  const steps = teeth * 4;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r - depth;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const callouts = [
  { n: 1, x: 70, y: 40, tx: 150, ty: 40 },
  { n: 2, x: 150, y: 130, tx: 232, ty: 112 },
  { n: 3, x: 98, y: 210, tx: 222, ty: 210 },
  { n: 4, x: 48, y: 270, tx: 196, ty: 286 },
];

export default function SmallMachinesMuseumPoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#FAF7EF", color: "#121212", fontFamily: sans, containerType: "inline-size" }}
    >
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] py-[2.6cqw]" style={{ fontSize: "1.6cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 700, fontSize: "2cqw" }}>Museum of Small Machines</span>
        <span className="flex gap-[2.4cqw]">
          <span>Visit</span>
          <span>Collection</span>
          <span>Exhibitions</span>
          <span className="rounded-full px-[1.4cqw] py-[0.4cqw]" style={{ background: "#121212", color: "#FAF7EF" }}>
            Book tickets
          </span>
        </span>
      </div>
      <div className="absolute left-[4cqw] top-[22%] w-[46%]">
        <div className="mb-[1.6cqw] inline-block px-[1.2cqw] py-[0.5cqw]" style={{ background: "#F6C945", fontSize: "1.5cqw" }}>
          Now showing: The inner life of clocks
        </div>
        <h2 style={{ fontFamily: display, fontWeight: 800, fontSize: "6.4cqw", lineHeight: 0.95, letterSpacing: "-0.03em" }}>
          Every gear has a reason to turn.
        </h2>
        <p className="mt-[2cqw] max-w-[85%]" style={{ fontSize: "1.7cqw", lineHeight: 1.45, color: "#3a3a3a" }}>
          Four hundred mechanisms you can hold in one hand, taken apart so you can see how they think.
        </p>
        <div className="mt-[2.4cqw] flex gap-[1.4cqw]" style={{ fontSize: "1.6cqw" }}>
          <span className="px-[1.8cqw] py-[0.9cqw]" style={{ background: "#1F4E9C", color: "#FAF7EF" }}>
            Plan your visit
          </span>
          <span className="px-[1.8cqw] py-[0.9cqw]" style={{ border: "1.5px solid #121212" }}>
            Explore the collection
          </span>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 top-[12%] w-[46%]" style={{ background: "#F6C945" }}>
        <svg aria-hidden viewBox="0 0 300 320" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
          <g fill="none" stroke="#121212" strokeWidth="1.4">
            <path d={gearPath(70, 70, 42, 14, 6)} fill="#FAF7EF" />
            <circle cx="70" cy="70" r="10" />
            <path d={gearPath(150, 150, 30, 10, 5)} fill="#1F4E9C" stroke="#121212" />
            <circle cx="150" cy="150" r="7" fill="#FAF7EF" />
            <path d="M60 210 q20 -18 40 0 t40 0 t40 0" strokeWidth="2" />
            <rect x="30" y="252" width="90" height="34" rx="4" fill="#FAF7EF" />
            <line x1="40" y1="269" x2="110" y2="269" strokeDasharray="3 3" />
            <line x1="70" y1="112" x2="70" y2="240" strokeDasharray="2 4" opacity="0.6" />
            <line x1="150" y1="180" x2="150" y2="240" strokeDasharray="2 4" opacity="0.6" />
          </g>
          {callouts.map((c) => (
            <g key={c.n}>
              <line x1={c.x} y1={c.y} x2={c.tx - 10} y2={c.ty} stroke="#121212" strokeWidth="0.8" />
              <circle cx={c.tx} cy={c.ty} r="10" fill="#121212" />
              <text x={c.tx} y={c.ty + 4} textAnchor="middle" fontSize="11" fill="#F6C945" style={{ fontFamily: sans }}>
                {c.n}
              </text>
            </g>
          ))}
        </svg>
        <span className="absolute bottom-[2cqw] left-[2cqw]" style={{ fontSize: "1.3cqw" }}>
          Fig. 12 — Escapement, pocket watch, c. 1890
        </span>
      </div>
    </div>
  );
}
