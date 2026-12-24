import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const words = [
  { w: "Price", c: "#5b67ff", o: 0.22 },
  { w: "Ship", c: "#ffffff", o: 1 },
  { w: "Test", c: "#ff5aa5", o: 0.22 },
];

export default function TickerHeadlineHeroPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`${className ?? ""} overflow-hidden`}
      style={{ background: "radial-gradient(120% 90% at 80% 0%, #1d2250 0%, #0d0f1e 55%)", fontFamily: sans, color: "#e9ebff" }}
    >
      <div className="flex items-center justify-between" style={{ padding: "4% 6%" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 12 }}>Relaywork</div>
        <div className="flex gap-4" style={{ fontSize: 8, color: "#9ca2c4" }}>
          <span>Product</span>
          <span>Pricing</span>
          <span>Changelog</span>
        </div>
      </div>
      <div style={{ padding: "4% 6% 0" }}>
        <div style={{ fontFamily: display, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 0.92, fontSize: "clamp(26px, 7.4vw, 74px)" }}>
          <div className="flex items-end" style={{ gap: "0.22em" }}>
            <div className="relative" style={{ height: "1.02em", overflow: "hidden", minWidth: "2.4em" }}>
              <div style={{ transform: "translateY(-0.95em)" }}>
                {words.map((x) => (
                  <div key={x.w} style={{ color: x.c, opacity: x.o, height: "0.95em" }}>
                    {x.w}
                  </div>
                ))}
              </div>
            </div>
            <span style={{ color: "#e9ebff" }}>faster,</span>
          </div>
          <div>with every team</div>
          <div style={{ color: "#9ca2c4" }}>in the loop.</div>
        </div>
        <div className="flex items-center" style={{ gap: 6, marginTop: 6 }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ width: i === 1 ? 16 : 5, height: 5, borderRadius: 9, background: i === 1 ? "#5b67ff" : "#2a2f4d" }} />
          ))}
        </div>
        <div className="flex items-end justify-between" style={{ marginTop: "4%", gap: 12 }}>
          <div className="flex flex-col gap-1.5" style={{ width: "42%" }}>
            <div style={{ height: 5, width: "100%", borderRadius: 3, background: "#2a2f4d" }} />
            <div style={{ height: 5, width: "70%", borderRadius: 3, background: "#2a2f4d" }} />
          </div>
          <div className="flex gap-2">
            <div style={{ fontSize: 9, padding: "7px 12px", borderRadius: 999, background: "#e9ebff", color: "#0d0f1e", fontWeight: 600 }}>Start free</div>
            <div style={{ fontSize: 9, padding: "7px 12px", borderRadius: 999, border: "1px solid #2a2f4d" }}>Book a demo</div>
          </div>
        </div>
      </div>
      <div
        className="absolute flex items-center"
        style={{ left: 0, right: 0, bottom: 0, height: "13%", borderTop: "1px solid #2a2f4d", background: "rgba(23,26,48,.7)", gap: 22, paddingLeft: "6%", whiteSpace: "nowrap" }}
      >
        {[
          ["Deploys today", "1,284", "#3ddc97"],
          ["Median review", "11m", "#5b67ff"],
          ["Tests green", "99.2%", "#3ddc97"],
          ["Rollbacks", "3", "#ff5aa5"],
          ["Teams live", "412", "#5b67ff"],
        ].map(([k, v, c]) => (
          <div key={k} className="flex items-center gap-1.5" style={{ fontSize: 8 }}>
            <span style={{ color: "#9ca2c4" }}>{k}</span>
            <span style={{ fontFamily: "var(--font-jetbrains), monospace", color: c }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
