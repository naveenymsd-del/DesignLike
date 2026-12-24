import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

const waves = [
  { y: 150, c: "#E6F2EE", o: 0.18 },
  { y: 190, c: "#2F7D5B", o: 0.55 },
  { y: 235, c: "#1C5A4E", o: 0.7 },
  { y: 280, c: "#0A3A4F", o: 0.95 },
];

export default function TidewaterClimatePoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "linear-gradient(#0B3550, #06263A 60%)", color: "#E6F2EE", containerType: "inline-size", fontFamily: body }}
    >
      {/* Sun */}
      <div className="absolute right-[18%] top-[14%] size-[12cqw] rounded-full" style={{ background: "#FF8A5B", boxShadow: "0 0 8cqw #FF8A5B66" }} />

      {/* Wave bands */}
      <svg viewBox="0 0 600 340" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {waves.map((w, i) => (
          <path
            key={w.y}
            d={`M0 ${w.y} C 80 ${w.y - 22 + i * 4} 160 ${w.y + 22} 240 ${w.y} S 400 ${w.y - 24} 480 ${w.y} S 580 ${w.y + 16} 600 ${w.y} L600 340 L0 340 Z`}
            fill={w.c}
            opacity={w.o}
          />
        ))}
        {/* kelp */}
        {[70, 110, 150].map((x, i) => (
          <path
            key={x}
            d={`M${x} 340 C ${x - 14} 300 ${x + 16} 270 ${x - 6} ${230 - i * 12}`}
            fill="none"
            stroke="#2F7D5B"
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
      </svg>

      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.5cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 700, fontSize: "2.3cqw" }}>Tidewater</span>
        <span className="flex gap-[3cqw] opacity-85">
          <span>Science</span>
          <span>Verification</span>
          <span>Buy removal</span>
        </span>
      </div>

      {/* Headline */}
      <div className="absolute left-[4cqw] top-[14cqw] w-[48%]">
        <p style={{ fontFamily: display, fontWeight: 600, fontSize: "4.4cqw", lineHeight: 1, letterSpacing: "-0.03em" }}>
          Carbon, sunk where it stays.
        </p>
        <p className="mt-[1.8cqw] w-[80%]" style={{ fontSize: "1.5cqw", lineHeight: 1.5, opacity: 0.85 }}>
          Seaweed grown offshore, measured, and laid to rest below 200 metres.
        </p>
      </div>

      {/* Depth gauge */}
      <div className="absolute bottom-[8%] right-[4cqw] top-[30%] flex w-[8cqw] flex-col justify-between border-l pl-[1cqw]" style={{ borderColor: "#E6F2EE88", fontSize: "1.2cqw" }}>
        {["0 m", "50 m", "100 m", "150 m", "200 m"].map((d, i) => (
          <span key={d} className="flex items-center gap-[0.6cqw]">
            <span className="h-px w-[1.4cqw]" style={{ background: i === 4 ? "#FF8A5B" : "#E6F2EE" }} />
            {d}
          </span>
        ))}
      </div>

      {/* Counter */}
      <div className="absolute bottom-[4cqw] left-[4cqw] rounded-[1cqw] px-[2cqw] py-[1.4cqw]" style={{ background: "rgb(6 38 58 / 0.7)", border: "1px solid #E6F2EE44" }}>
        <p style={{ fontFamily: display, fontWeight: 600, fontSize: "3.2cqw", fontVariantNumeric: "tabular-nums", color: "#FF8A5B" }}>12,480 t</p>
        <p style={{ fontSize: "1.2cqw", opacity: 0.8 }}>Verified removal, example data</p>
      </div>
    </div>
  );
}
