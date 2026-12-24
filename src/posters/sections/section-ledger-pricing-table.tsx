import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const plans = [
  { n: "Starter", p: "$0", hot: false },
  { n: "Studio", p: "$24", hot: true },
  { n: "Enterprise", p: "Custom", hot: false },
];
const rows: [string, string[]][] = [
  ["Projects", ["3", "Unlimited", "Unlimited"]],
  ["Review rooms", ["–", "✓", "✓"]],
  ["Version history", ["7 days", "1 year", "Forever"]],
  ["SSO and SCIM", ["–", "–", "✓"]],
];

export default function LedgerPricingTablePoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col items-center overflow-hidden`} style={{ background: "#fbfaf7", fontFamily: sans, color: "#141620", padding: "5% 6% 0" }}>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(14px, 2.8vw, 26px)", letterSpacing: "-0.02em" }}>Pricing that scales with the work</div>
      <div className="flex items-center" style={{ marginTop: 8, padding: 3, borderRadius: 999, background: "#eceae4", fontSize: 8 }}>
        <span style={{ padding: "3px 10px", color: "#565c6e" }}>Monthly</span>
        <span className="flex items-center gap-1" style={{ padding: "3px 10px", borderRadius: 999, background: "#fff", boxShadow: "0 1px 2px rgba(20,22,32,.15)" }}>
          Annual
          <span style={{ fontSize: 7, padding: "1px 5px", borderRadius: 999, background: "#dcf3ea", color: "#0b7a52" }}>2 months free</span>
        </span>
      </div>
      <div className="grid w-full" style={{ gridTemplateColumns: "1.1fr 1fr 1fr 1fr", marginTop: "4%", gap: 0 }}>
        <div />
        {plans.map((p) => (
          <div
            key={p.n}
            className="flex flex-col gap-1"
            style={{
              padding: "8px 9px",
              margin: "0 3px",
              borderRadius: "8px 8px 0 0",
              background: p.hot ? "#141620" : "#fff",
              color: p.hot ? "#fff" : "#141620",
              border: p.hot ? "none" : "1px solid #e3e1da",
              borderBottom: "none",
            }}
          >
            <div className="flex items-center justify-between" style={{ fontSize: 8.5, fontWeight: 600 }}>
              {p.n}
              {p.hot && <span style={{ fontSize: 6.5, padding: "1px 5px", borderRadius: 999, background: "#2433ff" }}>Recommended</span>}
            </div>
            <div style={{ fontFamily: display, fontSize: "clamp(14px, 2.6vw, 24px)", fontWeight: 700 }}>
              {p.p}
              {p.p.startsWith("$") && <span style={{ fontSize: 8, fontWeight: 400, opacity: 0.65 }}> per seat / mo</span>}
            </div>
            <div style={{ fontSize: 8, textAlign: "center", padding: "4px 0", borderRadius: 6, background: p.hot ? "#2433ff" : "#f1efe9", color: p.hot ? "#fff" : "#141620" }}>
              {p.n === "Enterprise" ? "Talk to sales" : "Choose plan"}
            </div>
          </div>
        ))}
        <div style={{ gridColumn: "1 / -1", fontSize: 7.5, fontWeight: 600, color: "#565c6e", padding: "8px 0 4px", borderBottom: "1px solid #141620" }}>Collaboration</div>
        {rows.map(([label, vals]) => (
          <div key={label} className="contents">
            <div style={{ fontSize: 8, padding: "6px 0", borderBottom: "1px solid #e3e1da" }}>{label}</div>
            {vals.map((v, i) => (
              <div
                key={i}
                style={{
                  fontSize: 8,
                  padding: "6px 9px",
                  margin: "0 3px",
                  borderBottom: "1px solid #e3e1da",
                  background: i === 1 ? "#eef0ff" : "transparent",
                  color: v === "–" ? "#9ca2b4" : v === "✓" ? "#2433ff" : "#141620",
                  fontWeight: v === "✓" ? 700 : 400,
                }}
              >
                {v}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
