import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

export default function KilnAndKernStudioPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#F2ECE1", color: "#1B1712", containerType: "inline-size", fontFamily: body }}
    >
      {/* 12-column grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(to right, rgb(27 23 18 / 0.07) 1px, transparent 1px)",
          backgroundSize: "calc(100% / 12) 100%",
        }}
      />
      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.6cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 700, fontSize: "2.2cqw" }}>Kiln &amp; Kern</span>
        <span className="flex gap-[3cqw] opacity-80">
          <span>Work</span>
          <span>Typefaces</span>
          <span>Studio</span>
          <span style={{ color: "#C4512B" }}>Contact</span>
        </span>
      </div>

      {/* Kerning specimen */}
      <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet" className="absolute left-[2%] top-[14%] h-[66%] w-[66%]">
        <line x1="0" y1="270" x2="600" y2="270" stroke="#1B1712" strokeWidth="1" />
        <line x1="0" y1="150" x2="600" y2="150" stroke="#3E5C76" strokeWidth="1" strokeDasharray="4 5" />
        <line x1="0" y1="40" x2="600" y2="40" stroke="#3E5C76" strokeWidth="1" strokeDasharray="4 5" />
        <text x="40" y="270" fontFamily={display} fontWeight="800" fontSize="300" fill="#1B1712" letterSpacing="-14">
          K
        </text>
        <text x="300" y="270" fontFamily={display} fontWeight="800" fontSize="300" fill="#C4512B">
          k
        </text>
        {/* sidebearing markers */}
        <line x1="292" y1="20" x2="292" y2="300" stroke="#C4512B" strokeWidth="1.5" />
        <line x1="318" y1="20" x2="318" y2="300" stroke="#C4512B" strokeWidth="1.5" />
        <path d="M292 310 L318 310" stroke="#1B1712" strokeWidth="1.5" />
        <text x="324" y="326" fontFamily={body} fontSize="16" fill="#1B1712">
          −26 units
        </text>
        <text x="4" y="146" fontFamily={body} fontSize="13" fill="#3E5C76">
          x-height
        </text>
        <text x="4" y="36" fontFamily={body} fontSize="13" fill="#3E5C76">
          cap height
        </text>
        <text x="4" y="290" fontFamily={body} fontSize="13" fill="#1B1712">
          baseline
        </text>
      </svg>

      {/* Headline column */}
      <div className="absolute right-[4cqw] top-[18%] w-[28%]">
        <p style={{ fontFamily: display, fontWeight: 700, fontSize: "3.6cqw", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
          Letters fired until they hold their shape.
        </p>
        <p className="mt-[2cqw] opacity-75" style={{ fontSize: "1.5cqw", lineHeight: 1.45 }}>
          An independent type and identity studio drawing custom letterforms for cultural institutions.
        </p>
        <span
          className="mt-[2.4cqw] inline-block rounded-full px-[2cqw] py-[0.8cqw]"
          style={{ background: "#1B1712", color: "#F2ECE1", fontSize: "1.4cqw" }}
        >
          See the work
        </span>
      </div>

      {/* Project index table */}
      <div className="absolute inset-x-[4cqw] bottom-[3cqw]" style={{ fontSize: "1.4cqw" }}>
        {[
          ["01", "Harbour Theatre wordmark", "Identity", "2026"],
          ["02", "Kiln Serif, 6 weights", "Typeface", "2026"],
          ["03", "Civic signage family", "Wayfinding", "2025"],
        ].map(([n, t, k, y]) => (
          <div key={n} className="grid grid-cols-[6%_54%_25%_15%] border-t py-[0.7cqw]" style={{ borderColor: "rgb(27 23 18 / 0.35)" }}>
            <span style={{ color: "#C4512B" }}>{n}</span>
            <span>{t}</span>
            <span className="opacity-70">{k}</span>
            <span className="text-right opacity-70">{y}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
