import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

export default function SelvedgeAtelierPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#EFE9DC", color: "#1C2A5A", containerType: "inline-size", fontFamily: body }}
    >
      {/* Denim panel with twill texture */}
      <div
        className="absolute bottom-0 right-0 top-0 w-[46%]"
        style={{
          background: "#33457F",
          backgroundImage:
            "repeating-linear-gradient(135deg, rgb(255 255 255 / 0.06) 0 2px, transparent 2px 6px), linear-gradient(#33457F, #1C2A5A)",
        }}
      >
        {/* selvedge edge */}
        <div className="absolute bottom-0 left-0 top-0 w-[1.4cqw]" style={{ background: "#EFE9DC" }}>
          <div className="absolute inset-y-0 left-1/2 w-[0.35cqw] -translate-x-1/2" style={{ background: "#C8323C" }} />
        </div>
        {/* stitched pocket */}
        <svg viewBox="0 0 200 220" className="absolute left-[22%] top-[22%] h-[52%] w-[56%]" preserveAspectRatio="xMidYMid meet">
          <path d="M20 20 H180 V150 L100 200 L20 150 Z" fill="none" stroke="#E7B44C" strokeWidth="2" strokeDasharray="6 5" />
          <path d="M30 30 H170 V145 L100 188 L30 145 Z" fill="none" stroke="#E7B44C" strokeWidth="2" strokeDasharray="6 5" />
          <path d="M50 80 C 80 60 120 100 150 80" fill="none" stroke="#E7B44C" strokeWidth="2" strokeDasharray="6 5" />
        </svg>
        <span
          className="absolute bottom-[4cqw] right-[3cqw] origin-bottom-right"
          style={{ writingMode: "vertical-rl", fontSize: "1.3cqw", color: "#EFE9DC", letterSpacing: "0.08em" }}
        >
          14.5 oz unsanforised, woven on shuttle looms
        </span>
      </div>

      {/* Nav */}
      <div className="absolute left-0 right-[46%] top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.45cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 700, fontSize: "2.4cqw", letterSpacing: "-0.02em" }}>Selvedge</span>
        <span className="flex gap-[2.4cqw]">
          <span>Lookbook</span>
          <span>Fit guide</span>
          <span>Made to order</span>
        </span>
      </div>

      {/* Vertical set type */}
      <span
        className="absolute left-[3cqw] top-[16cqw]"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontSize: "1.3cqw", color: "#C8323C" }}
      >
        Autumn chapter, no. 07
      </span>

      {/* Headline */}
      <div className="absolute left-[8cqw] top-[15cqw] w-[40%]">
        <p style={{ fontFamily: display, fontWeight: 500, fontSize: "5.4cqw", lineHeight: 0.94, letterSpacing: "-0.045em" }}>
          Cut slowly. Worn for decades.
        </p>
        <div className="my-[2cqw] h-0 border-t-2 border-dashed" style={{ borderColor: "#C8323C" }} />
        <p className="w-[86%]" style={{ fontSize: "1.5cqw", lineHeight: 1.5, color: "#33457F" }}>
          Raw denim jeans and jackets, cut to your measurements in a six-person atelier.
        </p>
        <span className="mt-[2.4cqw] inline-block px-[2cqw] py-[0.9cqw]" style={{ background: "#1C2A5A", color: "#EFE9DC", fontSize: "1.4cqw" }}>
          Start your fitting
        </span>
      </div>

      {/* Spec strip */}
      <div className="absolute bottom-[3cqw] left-[8cqw] flex gap-[3cqw]" style={{ fontSize: "1.25cqw" }}>
        {[
          ["Weight", "14.5 oz"],
          ["Lead time", "6 weeks"],
          ["Repairs", "For life"],
        ].map(([k, v]) => (
          <span key={k}>
            <span className="block opacity-60">{k}</span>
            <span style={{ fontFamily: display, fontWeight: 600, fontSize: "1.8cqw" }}>{v}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
