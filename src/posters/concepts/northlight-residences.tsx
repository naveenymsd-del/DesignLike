import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const display = "var(--font-bricolage), system-ui, sans-serif";

const floors = [0, 1, 2, 3, 4];

export default function NorthlightResidencesPoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#EDE6DA", color: "#2F3B2F", fontFamily: sans, containerType: "inline-size" }}
    >
      <div
        className="absolute inset-x-[4cqw] top-0 flex items-center justify-between py-[2.4cqw]"
        style={{ fontSize: "1.5cqw", borderBottom: "1px solid #2F3B2F33" }}
      >
        <span style={{ fontFamily: display, fontWeight: 600, fontSize: "2.1cqw", letterSpacing: "-0.01em" }}>Northlight Residences</span>
        <span className="flex items-center gap-[2.2cqw]">
          <span>Residences</span>
          <span>Materials</span>
          <span>Location</span>
          <span className="px-[1.6cqw] py-[0.6cqw]" style={{ background: "#2F3B2F", color: "#EDE6DA" }}>
            Register interest
          </span>
        </span>
      </div>
      <div className="absolute left-[4cqw] top-[20%] w-[38%]">
        <h2 style={{ fontFamily: display, fontWeight: 500, fontSize: "5.2cqw", lineHeight: 1.02, letterSpacing: "-0.035em" }}>
          Homes built from timber, arranged around the light.
        </h2>
        <p className="mt-[1.8cqw]" style={{ fontSize: "1.6cqw", lineHeight: 1.5, color: "#4A4F55" }}>
          Thirty-two cross-laminated timber apartments, each with a dual-aspect living room that sees morning and evening sun.
        </p>
        <div className="mt-[2.4cqw] grid grid-cols-3 gap-[1cqw]" style={{ fontSize: "1.3cqw" }}>
          {[
            ["1–3", "bedrooms"],
            ["32", "homes"],
            ["2028", "completion"],
          ].map(([v, l]) => (
            <div key={l} className="pt-[0.8cqw]" style={{ borderTop: "1.5px solid #2F3B2F" }}>
              <div style={{ fontFamily: display, fontSize: "2.6cqw", fontWeight: 600 }}>{v}</div>
              <div style={{ color: "#4A4F55" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 360 260" preserveAspectRatio="xMidYMax meet" className="absolute bottom-0 right-[2cqw] top-[14%] w-[56%]">
        <defs>
          <linearGradient id="nl-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE7A8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFE7A8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M30 230 A150 150 0 0 1 330 230" fill="url(#nl-sky)" />
        <path d="M30 230 A150 150 0 0 1 330 230" fill="none" stroke="#4A4F55" strokeDasharray="3 5" />
        {[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => {
          const a = Math.PI * (1 - t);
          return (
            <circle key={t} cx={(180 + 150 * Math.cos(a)).toFixed(1)} cy={(230 - 150 * Math.sin(a)).toFixed(1)} r={t === 0.32 ? 9 : 3} fill={t === 0.32 ? "#F4B940" : "#4A4F55"} />
          );
        })}
        <line x1="129" y1="113" x2="200" y2="150" stroke="#F4B940" strokeWidth="1.5" opacity="0.8" />
        <g stroke="#2F3B2F" strokeWidth="1.4">
          <path d="M110 230 L110 120 L250 92 L250 230 Z" fill="#D9C7A8" />
          {floors.map((f) => (
            <line key={f} x1="110" y1={230 - f * 22} x2="250" y2={230 - f * 22} />
          ))}
          {floors.slice(0, 4).map((f) =>
            [130, 170, 210].map((x) => (
              <rect key={`${f}-${x}`} x={x} y={212 - f * 22} width="22" height="13" fill={f === 2 && x === 170 ? "#FFE7A8" : "#EDE6DA"} />
            )),
          )}
          {Array.from({ length: 13 }, (_, i) => (
            <line key={i} x1={116 + i * 10.5} y1="230" x2={116 + i * 10.5} y2="140" strokeWidth="0.4" opacity="0.35" />
          ))}
        </g>
        <line x1="0" y1="230" x2="360" y2="230" stroke="#2F3B2F" strokeWidth="2" />
        <path d="M40 230 l8 -26 l8 26 Z M268 230 l10 -34 l10 34 Z M300 230 l7 -22 l7 22 Z" fill="#2F3B2F" />
        <text x="330" y="246" textAnchor="end" fontSize="8" fill="#4A4F55" style={{ fontFamily: sans }}>
          Section A, winter solstice sun path
        </text>
      </svg>
    </div>
  );
}
