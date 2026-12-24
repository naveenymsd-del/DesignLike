import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

export default function SignalCtaBandPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col justify-center overflow-hidden`} style={{ background: "#e8ebf0", fontFamily: sans, padding: "0 0" }}>
      <div style={{ height: "14%", margin: "0 8%", borderRadius: "10px 10px 0 0", background: "#fff", opacity: 0.55, marginTop: "auto" }} />
      <div className="relative flex items-center overflow-hidden" style={{ height: "62%", background: "#0a0c1c", color: "#e9ebff", padding: "0 7%", gap: "6%" }}>
        <div className="absolute" style={{ right: "-10%", top: "-60%", width: "70%", height: "220%", borderRadius: 999, background: "radial-gradient(closest-side, rgba(36,51,255,.75), rgba(36,51,255,0))" }} />
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute" style={{ left: 0, right: 0, bottom: "8%", width: "100%", height: "46%" }}>
          <defs>
            <linearGradient id="signal-cta-band-line" x1="0" x2="1">
              <stop offset="0" stopColor="#5b67ff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#8a93ff" />
              <stop offset="1" stopColor="#ff5aa5" />
            </linearGradient>
          </defs>
          <path
            d="M0 70 L60 70 L75 68 L88 30 L100 88 L112 52 L125 66 L190 66 L205 64 L218 18 L232 92 L246 48 L258 62 L330 62 L345 58 L356 36 L368 72 L380 58 L400 58"
            fill="none"
            stroke="url(#signal-cta-band-line)"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="relative flex flex-col" style={{ flex: 1, gap: 6 }}>
          <div className="flex items-center gap-1.5" style={{ fontSize: 8, color: "#9ca2c4" }}>
            <span style={{ width: 6, height: 6, borderRadius: 9, background: "#3ddc97", boxShadow: "0 0 0 3px rgba(61,220,151,.2)" }} />
            Live in 40 regions
          </div>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(16px, 3.6vw, 34px)", lineHeight: 1, letterSpacing: "-0.025em" }}>
            Hear it before your users do
          </div>
          <div style={{ fontSize: 9, color: "#9ca2c4" }}>Set up alerts in five minutes. No card needed.</div>
        </div>
        <div className="relative flex flex-col gap-2" style={{ width: "30%" }}>
          <div style={{ fontSize: 9.5, padding: "8px 0", textAlign: "center", borderRadius: 10, background: "#2433ff", color: "#fff", fontWeight: 600, boxShadow: "0 10px 24px -10px rgba(36,51,255,.9)" }}>
            Start monitoring
          </div>
          <div style={{ fontSize: 9.5, padding: "8px 0", textAlign: "center", borderRadius: 10, border: "1px solid #2a2f4d", background: "rgba(13,15,30,.6)" }}>Talk to an engineer</div>
        </div>
      </div>
      <div style={{ height: "14%", margin: "0 8%", borderRadius: "0 0 10px 10px", background: "#fff", opacity: 0.55, marginBottom: "auto" }} />
    </div>
  );
}
