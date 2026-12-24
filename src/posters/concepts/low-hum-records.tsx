import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

const wave = Array.from({ length: 60 }, (_, i) => {
  const x = i * 10;
  const y = 50 + Math.round(Math.sin(i * 0.55) * 18 + Math.sin(i * 1.7) * 9);
  return `${i === 0 ? "M" : "L"}${x} ${y}`;
}).join(" ");

export default function LowHumRecordsPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#0B0B0C", color: "#E9E1D3", containerType: "inline-size", fontFamily: body }}
    >
      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.45cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 500, fontSize: "2.2cqw", letterSpacing: "-0.02em" }}>Low Hum Records</span>
        <span className="flex gap-[3cqw]" style={{ color: "#6E6A63" }}>
          <span style={{ color: "#E9E1D3" }}>Releases</span>
          <span>Artists</span>
          <span>Shop</span>
        </span>
      </div>

      {/* Vinyl grooves */}
      <svg viewBox="0 0 400 400" className="absolute -right-[8%] top-1/2 h-[120%] -translate-y-1/2" preserveAspectRatio="xMidYMid meet">
        <circle cx="200" cy="200" r="196" fill="#141415" />
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx="200" cy="200" r={60 + i * 5.2} fill="none" stroke="#2A2927" strokeWidth={i % 5 === 0 ? 1.6 : 0.7} />
        ))}
        <circle cx="200" cy="200" r="52" fill="#E03E2D" />
        <circle cx="200" cy="200" r="4" fill="#0B0B0C" />
        <text x="200" y="185" textAnchor="middle" fontFamily={body} fontSize="11" fill="#0B0B0C">
          LH-014
        </text>
        <text x="200" y="224" textAnchor="middle" fontFamily={body} fontSize="9" fill="#0B0B0C">
          33⅓ rpm
        </text>
      </svg>

      {/* Headline + waveform */}
      <div className="absolute left-[4cqw] top-[15cqw] w-[48%]">
        <p style={{ fontSize: "1.4cqw", color: "#E03E2D" }}>New release, LH-014</p>
        <p className="mt-[0.8cqw]" style={{ fontFamily: display, fontWeight: 400, fontSize: "5cqw", lineHeight: 0.98, letterSpacing: "-0.04em" }}>
          Rooms that hum after you leave
        </p>
        <svg viewBox="0 0 590 100" preserveAspectRatio="none" className="mt-[2cqw] h-[6cqw] w-full">
          <path d={wave} fill="none" stroke="#E9E1D3" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Mini player */}
      <div
        className="absolute bottom-[3cqw] left-[4cqw] flex w-[44%] items-center gap-[1.6cqw] rounded-full px-[1.6cqw] py-[1cqw]"
        style={{ background: "#1A1918", fontSize: "1.3cqw" }}
      >
        <span className="flex size-[3cqw] items-center justify-center rounded-full" style={{ background: "#E03E2D" }}>
          <svg viewBox="0 0 10 10" className="size-[1.2cqw]">
            <path d="M2 1 L9 5 L2 9Z" fill="#0B0B0C" />
          </svg>
        </span>
        <span className="flex-1">
          <span className="block">Side A, track 2</span>
          <span className="mt-[0.5cqw] block h-[0.3cqw] rounded-full" style={{ background: "linear-gradient(to right, #E9E1D3 38%, #3a3834 38%)" }} />
        </span>
        <span style={{ color: "#6E6A63", fontVariantNumeric: "tabular-nums" }}>2:41</span>
      </div>
    </div>
  );
}
