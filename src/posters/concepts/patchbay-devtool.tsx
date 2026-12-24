import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const mono = "var(--font-jetbrains), ui-monospace, monospace";
const display = "var(--font-bricolage), system-ui, sans-serif";

const cables = [
  { from: [40, 40], to: [190, 150], c: "#FF5F56" },
  { from: [80, 80], to: [190, 172], c: "#FFBD2E" },
  { from: [120, 40], to: [190, 194], c: "#27C93F" },
  { from: [40, 120], to: [190, 216], c: "#4EA8FF" },
];

export default function PatchbayDevtoolPoster({ className }: PosterProps) {
  const jacks: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) jacks.push([40 + c * 40, 40 + r * 40]);
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#0E1116", color: "#D7DEE8", fontFamily: sans, containerType: "inline-size" }}
    >
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] py-[2.4cqw]" style={{ fontSize: "1.5cqw" }}>
        <span className="flex items-center gap-[0.8cqw]" style={{ fontFamily: display, fontWeight: 700, fontSize: "2.1cqw" }}>
          <span className="inline-block size-[1.4cqw] rounded-full" style={{ border: "0.35cqw solid #FFBD2E" }} />
          patchbay
        </span>
        <span className="flex gap-[2.4cqw]" style={{ color: "#8B96A8" }}>
          <span>Docs</span>
          <span>Changelog</span>
          <span>GitHub</span>
        </span>
      </div>
      <div className="absolute left-[4cqw] top-[22%] w-[44%]">
        <h2 style={{ fontFamily: display, fontWeight: 700, fontSize: "5.4cqw", lineHeight: 1, letterSpacing: "-0.03em" }}>
          Mock any API before it exists.
        </h2>
        <p className="mt-[1.8cqw]" style={{ fontSize: "1.65cqw", lineHeight: 1.5, color: "#9AA5B8" }}>
          A local-first CLI that patches recorded and hand-written responses into your dev server. No accounts, no cloud.
        </p>
        <div
          className="mt-[2.4cqw] flex items-center justify-between rounded-[0.8cqw] px-[1.6cqw] py-[1.1cqw]"
          style={{ background: "#161B22", border: "1px solid #2A313C", fontFamily: mono, fontSize: "1.5cqw" }}
        >
          <span>
            <span style={{ color: "#27C93F" }}>$</span> npm i -g patchbay
          </span>
          <span style={{ color: "#6B7689", fontFamily: sans }}>Copy</span>
        </div>
        <div className="mt-[1.6cqw] flex gap-[1.2cqw]" style={{ fontSize: "1.55cqw" }}>
          <span className="rounded-[0.6cqw] px-[1.6cqw] py-[0.8cqw]" style={{ background: "#D7DEE8", color: "#0E1116", fontWeight: 600 }}>
            Read the docs
          </span>
          <span className="rounded-[0.6cqw] px-[1.6cqw] py-[0.8cqw]" style={{ border: "1px solid #2A313C" }}>
            Star on GitHub
          </span>
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet" className="absolute bottom-[6%] right-[2cqw] top-[16%] w-[52%]">
        <rect x="16" y="16" width="168" height="168" rx="10" fill="#161B22" stroke="#2A313C" />
        {jacks.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="11" fill="#0E1116" stroke="#3A4352" strokeWidth="2" />
            <circle cx={x} cy={y} r="4" fill="#05070A" />
          </g>
        ))}
        <rect x="190" y="110" width="200" height="130" rx="8" fill="#161B22" stroke="#2A313C" />
        <circle cx="204" cy="124" r="3.5" fill="#FF5F56" />
        <circle cx="216" cy="124" r="3.5" fill="#FFBD2E" />
        <circle cx="228" cy="124" r="3.5" fill="#27C93F" />
        <g style={{ fontFamily: mono }} fontSize="9.5">
          <text x="204" y="152" fill="#D7DEE8">$ patchbay serve</text>
          <text x="204" y="174" fill="#FF5F56">GET  /users      200</text>
          <text x="204" y="196" fill="#FFBD2E">POST /orders     201</text>
          <text x="204" y="218" fill="#4EA8FF">GET  /invoices   mock</text>
        </g>
        {cables.map((k) => (
          <g key={k.c}>
            <path
              d={`M${k.from[0]} ${k.from[1]} C ${k.from[0] + 40} ${k.from[1] + 140}, ${k.to[0] - 60} ${k.to[1] + 40}, ${k.to[0]} ${k.to[1]}`}
              fill="none"
              stroke={k.c}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx={k.from[0]} cy={k.from[1]} r="7" fill={k.c} />
          </g>
        ))}
      </svg>
    </div>
  );
}
