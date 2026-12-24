import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";
const mono = "var(--font-jetbrains), monospace";

const tiers = [18, 30, 44, 60, 78, 96];

export default function MeterUsagePricingPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#0b0d1a", fontFamily: sans, color: "#e9ebff", padding: "6%", gap: "5%" }}>
      <div className="flex flex-col" style={{ flex: 1.4, gap: 10 }}>
        <div style={{ fontSize: 8, color: "#9ca2c4" }}>Usage-based pricing</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(14px, 3vw, 28px)", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
          Pay for the renders you actually run
        </div>
        <div style={{ marginTop: 6 }}>
          <div className="flex justify-between" style={{ fontSize: 8, color: "#9ca2c4", marginBottom: 6 }}>
            <span>Monthly renders</span>
            <span style={{ fontFamily: mono, color: "#e9ebff" }}>120,000</span>
          </div>
          <div className="relative" style={{ height: 6, borderRadius: 9, background: "#22263f" }}>
            <div style={{ width: "58%", height: "100%", borderRadius: 9, background: "linear-gradient(90deg, #2433ff, #8a93ff)" }} />
            <div className="absolute" style={{ left: "58%", top: "50%", width: 14, height: 14, borderRadius: 99, background: "#fff", transform: "translate(-50%, -50%)", boxShadow: "0 0 0 4px rgba(36,51,255,.35)" }} />
          </div>
          <div className="flex justify-between" style={{ fontFamily: mono, fontSize: 7, color: "#6b7194", marginTop: 5 }}>
            <span>1k</span>
            <span>10k</span>
            <span>100k</span>
            <span>1M</span>
          </div>
        </div>
        <div className="flex items-end" style={{ flex: 1, gap: 5, marginTop: 8, borderBottom: "1px solid #2a2f4d" }}>
          {tiers.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1" style={{ height: "100%", justifyContent: "flex-end" }}>
              {i === 3 && <span style={{ fontSize: 6.5, color: "#8a93ff" }}>You</span>}
              <div style={{ width: "100%", height: `${h}%`, borderRadius: "3px 3px 0 0", background: i === 3 ? "#2433ff" : i < 3 ? "#2a2f4d" : "#171a30", border: i > 3 ? "1px dashed #2a2f4d" : "none" }} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col" style={{ flex: 1, borderRadius: 12, background: "#141729", border: "1px solid #2a2f4d", padding: "5%", gap: 8 }}>
        <div style={{ fontSize: 8.5, fontWeight: 600 }}>Estimate breakdown</div>
        {[
          ["Base plan", "$29.00"],
          ["Included renders", "−10,000"],
          ["110,000 × $0.0004", "$44.00"],
          ["Volume discount", "−$4.40"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between" style={{ fontSize: 8, color: "#9ca2c4", paddingBottom: 5, borderBottom: "1px solid #22263f" }}>
            <span>{k}</span>
            <span style={{ fontFamily: mono, color: "#e9ebff" }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: "auto" }}>
          <div style={{ fontSize: 7.5, color: "#9ca2c4" }}>Estimated monthly</div>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(18px, 3.6vw, 34px)" }}>
            $68.60
          </div>
        </div>
        <div style={{ fontSize: 8, textAlign: "center", padding: "6px 0", borderRadius: 8, background: "#e9ebff", color: "#0b0d1a", fontWeight: 600 }}>Start with this plan</div>
      </div>
    </div>
  );
}
