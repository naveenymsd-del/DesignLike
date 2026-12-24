import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";
const hand = "'Segoe Print', 'Bradley Hand', cursive";

const rows = [
  ["Measured spacing", "A 4px rhythm that holds from phone to wall display."],
  ["Readable by default", "Body copy at 65 characters, never wider."],
  ["Honest states", "Loading, empty and error each get real words."],
];

export default function MarginNoteFeaturesPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#fdfcf8", fontFamily: sans, color: "#1b1d26", padding: "6% 7%", gap: "6%" }}>
      <div className="flex flex-col" style={{ width: "46%", gap: "7%" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(14px, 2.8vw, 26px)", lineHeight: 1.05, letterSpacing: "-0.02em" }}>Details we argued about, so you don&apos;t have to</div>
        {rows.map(([h, b], i) => (
          <div key={h} className="flex gap-2" style={{ borderTop: "1px solid #e4e0d4", paddingTop: 8 }}>
            <span style={{ fontFamily: display, fontSize: 10, color: "#c8166a", fontWeight: 600 }}>{i + 1}</span>
            <div>
              <div style={{ fontSize: 9.5, fontWeight: 600 }}>{h}</div>
              <div style={{ fontSize: 8, color: "#5e5a50", marginTop: 2 }}>{b}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="relative flex-1">
        <div className="absolute" style={{ left: "18%", top: "16%", right: "4%", bottom: "16%", borderRadius: 8, background: "#fff", border: "1px solid #e4e0d4", boxShadow: "0 14px 28px -20px rgba(27,29,38,.5)", padding: "7%" }}>
          <div style={{ height: 9, width: "60%", borderRadius: 3, background: "#1b1d26" }} />
          <div className="flex flex-col gap-1.5" style={{ marginTop: 8 }}>
            {[96, 88, 92, 70].map((w) => (
              <div key={w} style={{ height: 4, width: `${w}%`, borderRadius: 3, background: "#e4e0d4" }} />
            ))}
          </div>
          <div className="flex gap-2" style={{ marginTop: 10 }}>
            <div style={{ height: 16, width: "40%", borderRadius: 5, background: "#2433ff" }} />
            <div style={{ height: 16, width: "30%", borderRadius: 5, border: "1px dashed #c8166a" }} />
          </div>
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ overflow: "visible" }}>
          <path d="M2 10 Q 12 12, 24 22" fill="none" stroke="#c8166a" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          <path d="M2 56 Q 14 52, 26 42" fill="none" stroke="#c8166a" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          <path d="M8 94 Q 30 92, 46 72" fill="none" stroke="#c8166a" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          <path d="M22 24 L 70 24" stroke="#c8166a" strokeWidth="0.5" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="absolute" style={{ left: "-4%", top: "2%", fontFamily: hand, fontSize: 9, color: "#c8166a", transform: "rotate(-4deg)" }}>
          60% width, max
        </div>
        <div className="absolute" style={{ left: "-6%", top: "56%", fontFamily: hand, fontSize: 9, color: "#c8166a", transform: "rotate(3deg)" }}>
          1.6 line height
        </div>
        <div className="absolute" style={{ left: "0%", bottom: "0%", fontFamily: hand, fontSize: 9, color: "#c8166a", transform: "rotate(-2deg)" }}>
          secondary stays quiet
        </div>
      </div>
    </div>
  );
}
