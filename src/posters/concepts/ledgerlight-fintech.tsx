import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

export default function LedgerlightFintechPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#0F2A24", color: "#FBFAF5", containerType: "inline-size", fontFamily: body }}
    >
      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.5cqw" }}>
        <span className="flex items-center gap-[1cqw]" style={{ fontFamily: display, fontWeight: 700, fontSize: "2.2cqw" }}>
          <span className="inline-block size-[2cqw] rounded-full" style={{ background: "#E8FF6A" }} />
          Ledgerlight
        </span>
        <span className="flex items-center gap-[3cqw] opacity-85">
          <span>Forecasts</span>
          <span>Pricing</span>
          <span>Security</span>
          <span className="rounded-full px-[1.6cqw] py-[0.6cqw]" style={{ background: "#CFF5E1", color: "#0F2A24" }}>
            Start free
          </span>
        </span>
      </div>

      {/* Headline */}
      <div className="absolute left-[4cqw] top-[14cqw] w-[38%]">
        <p style={{ fontFamily: display, fontWeight: 600, fontSize: "4cqw", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
          See the next 13 weeks of cash before they happen.
        </p>
        <p className="mt-[2cqw]" style={{ fontSize: "1.5cqw", lineHeight: 1.5, color: "#CFF5E1" }}>
          Forecasting for small businesses, reconciled with your bank every morning.
        </p>
      </div>

      {/* Ledger sheet */}
      <div
        className="absolute bottom-[7%] right-[4cqw] top-[22%] w-[48%] rounded-[1cqw] shadow-2xl"
        style={{
          background: "#FBFAF5",
          backgroundImage:
            "linear-gradient(to bottom, rgb(15 42 36 / 0.09) 1px, transparent 1px), linear-gradient(to right, transparent 14%, rgb(200 60 60 / 0.35) 14%, rgb(200 60 60 / 0.35) calc(14% + 1px), transparent calc(14% + 1px))",
          backgroundSize: "100% 8.5%, 100% 100%",
          color: "#0F2A24",
        }}
      >
        <div className="flex justify-between px-[2cqw] pt-[1.6cqw]" style={{ fontSize: "1.3cqw", fontVariantNumeric: "tabular-nums" }}>
          <span>Cash on hand (example)</span>
          <span style={{ fontWeight: 600 }}>$84,210.00</span>
        </div>
        <svg viewBox="0 0 400 220" preserveAspectRatio="none" className="absolute inset-x-[4%] bottom-[10%] h-[66%] w-[92%]">
          <rect x="250" y="0" width="150" height="220" fill="#E8FF6A" opacity="0.65" />
          <path
            d="M0 150 C30 140 50 120 80 126 S130 90 160 96 S210 70 240 84 S290 120 320 112 S370 60 400 52"
            fill="none"
            stroke="#0F2A24"
            strokeWidth="3"
          />
          <path d="M0 150 C30 140 50 120 80 126 S130 90 160 96 S210 70 240 84 S290 120 320 112 S370 60 400 52 L400 220 L0 220Z" fill="#CFF5E1" opacity="0.55" />
          <circle cx="240" cy="84" r="5" fill="#0F2A24" />
          <line x1="240" y1="84" x2="240" y2="220" stroke="#0F2A24" strokeDasharray="3 4" />
        </svg>
        <div className="absolute bottom-[3%] left-[4%] right-[4%] flex justify-between opacity-70" style={{ fontSize: "1.1cqw" }}>
          <span>Wk 1</span>
          <span>Wk 5</span>
          <span>Wk 9</span>
          <span>Runway band</span>
        </div>
      </div>

      {/* Trust row */}
      <div className="absolute bottom-[3cqw] left-[4cqw] flex gap-[2.4cqw]" style={{ fontSize: "1.25cqw", color: "#CFF5E1" }}>
        <span>Read-only bank access</span>
        <span>Daily reconciliation</span>
      </div>
    </div>
  );
}
