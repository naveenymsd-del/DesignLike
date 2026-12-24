import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const plans = [
  {
    n: "Free",
    p: "$0",
    lines: ["Three active projects at a time.", "Files up to 50 MB each.", "Seven days of history."],
    note: "At the limit, older projects become read-only. Nothing is deleted.",
    dark: false,
  },
  {
    n: "Pro",
    p: "$12",
    lines: ["As many projects as you need.", "Files up to 5 GB each.", "A full year of history."],
    note: "Cancel any time; your work drops back to Free, never disappears.",
    dark: true,
  },
];

export default function PlainspokenPricingPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col items-center overflow-hidden`} style={{ background: "#f4f1ea", fontFamily: sans, color: "#1b1d26", padding: "6% 8%" }}>
      <div style={{ fontFamily: display, fontWeight: 600, fontSize: "clamp(14px, 2.8vw, 26px)", letterSpacing: "-0.02em" }}>Two plans. No surprises.</div>
      <div style={{ fontSize: 8.5, color: "#5e5a50", marginTop: 4 }}>Here is exactly what you get, and what happens at the edges.</div>
      <div className="flex w-full" style={{ marginTop: "5%", gap: "4%", flex: 1 }}>
        {plans.map((p) => (
          <div
            key={p.n}
            className="flex flex-1 flex-col"
            style={{
              borderRadius: 14,
              padding: "5%",
              background: p.dark ? "#1b1d26" : "#fffdf8",
              color: p.dark ? "#f4f1ea" : "#1b1d26",
              border: p.dark ? "none" : "1px solid #e2ddd0",
              gap: 6,
            }}
          >
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: 10, fontWeight: 600 }}>{p.n}</span>
              <span style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(16px, 3vw, 28px)" }}>
                {p.p}
                <span style={{ fontSize: 8, fontWeight: 400, opacity: 0.6 }}> / month</span>
              </span>
            </div>
            <div style={{ height: 1, background: p.dark ? "#33384a" : "#e2ddd0" }} />
            {p.lines.map((l) => (
              <div key={l} className="flex items-start gap-1.5" style={{ fontSize: 8.5 }}>
                <span style={{ marginTop: 3, width: 5, height: 5, flexShrink: 0, borderRadius: 9, background: p.dark ? "#8a93ff" : "#2433ff" }} />
                {l}
              </div>
            ))}
            <div style={{ marginTop: "auto", fontSize: 7.5, lineHeight: 1.4, padding: 7, borderRadius: 8, background: p.dark ? "#262938" : "#f4f1ea", color: p.dark ? "#c9c5bb" : "#5e5a50" }}>
              {p.note}
            </div>
            <div style={{ fontSize: 8.5, textAlign: "center", padding: "6px 0", borderRadius: 8, background: p.dark ? "#2433ff" : "transparent", border: p.dark ? "none" : "1px solid #1b1d26", color: p.dark ? "#fff" : "#1b1d26" }}>
              {p.dark ? "Upgrade to Pro" : "Start for free"}
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 8, marginTop: 10, color: "#5e5a50", textDecoration: "underline" }}>Read the billing FAQ</div>
    </div>
  );
}
