import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

export default function PlinthArchitecturePoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#D9D6D0", color: "#222320", containerType: "inline-size", fontFamily: body }}
    >
      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-baseline justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.5cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 600, fontSize: "2.4cqw", letterSpacing: "0.02em", fontStretch: "condensed" }}>
          Plinth
        </span>
        <span className="flex gap-[3cqw]">
          <span>Projects</span>
          <span>Practice</span>
          <span>Writing</span>
          <span>Contact</span>
        </span>
      </div>
      <div className="absolute inset-x-[4cqw] top-[9.5cqw] h-px" style={{ background: "#222320", opacity: 0.4 }} />

      {/* Headline */}
      <p
        className="absolute left-[4cqw] top-[13cqw] w-[34%]"
        style={{ fontFamily: display, fontWeight: 500, fontSize: "3.6cqw", lineHeight: 1.04, letterSpacing: "-0.025em" }}
      >
        Civic buildings, set firmly on the ground.
      </p>
      <p className="absolute left-[4cqw] top-[30cqw] w-[28%] opacity-75" style={{ fontSize: "1.45cqw", lineHeight: 1.5 }}>
        Libraries, baths and schools in cast concrete and lime. Eleven architects, one table.
      </p>

      {/* Elevation drawing */}
      <svg viewBox="0 0 520 360" preserveAspectRatio="xMidYMax meet" className="absolute bottom-[12%] right-[3%] h-[72%] w-[58%]">
        <g fill="none" stroke="#2D5DA8" strokeWidth="1.1">
          {/* grid of drafting lines */}
          {[60, 140, 220, 300, 380, 460].map((x) => (
            <line key={x} x1={x} y1="10" x2={x} y2="330" strokeDasharray="2 6" opacity="0.6" />
          ))}
          {/* building body */}
          <rect x="100" y="110" width="320" height="170" stroke="#222320" strokeWidth="1.6" />
          <path d="M80 110 L260 40 L440 110" stroke="#222320" strokeWidth="1.6" />
          {/* openings */}
          {[130, 190, 250, 310, 370].map((x) => (
            <rect key={x} x={x} y="150" width="24" height="90" stroke="#222320" />
          ))}
          <rect x="235" y="215" width="50" height="65" stroke="#222320" />
          {/* dimension line */}
          <path d="M100 300 L420 300 M100 294 L100 306 M420 294 L420 306" stroke="#2D5DA8" />
        </g>
        {/* plinth */}
        <rect x="60" y="280" width="400" height="34" fill="#D69A2D" />
        <rect x="0" y="314" width="520" height="2" fill="#222320" />
        <text x="260" y="296" textAnchor="middle" fontFamily={body} fontSize="11" fill="#2D5DA8" style={{ paintOrder: "stroke" }} stroke="#D9D6D0" strokeWidth="4">
          32.40 m
        </text>
        <text x="470" y="105" fontFamily={body} fontSize="11" fill="#222320">
          +14.20
        </text>
      </svg>

      {/* Project index */}
      <div className="absolute inset-x-[4cqw] bottom-[2.6cqw]" style={{ fontSize: "1.35cqw" }}>
        {[
          ["2026", "Lantern Library", "51.92° N, 4.47° E"],
          ["2025", "Eastside Public Baths", "52.37° N, 4.90° E"],
        ].map(([y, t, c]) => (
          <div key={t} className="grid grid-cols-[12%_48%_40%] border-t py-[0.6cqw]" style={{ borderColor: "rgb(34 35 32 / 0.4)" }}>
            <span style={{ color: "#9a6a14" }}>{y}</span>
            <span>{t}</span>
            <span className="text-right opacity-70">{c}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
