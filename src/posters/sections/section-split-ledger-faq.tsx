import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const qs = [
  "Can I change plans later?",
  "Where is my data stored?",
  "Do you offer discounts for schools?",
  "How do refunds work?",
  "Can I export everything?",
];

export default function SplitLedgerFaqPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#ffffff", fontFamily: sans, color: "#141620", padding: "7%", gap: "7%" }}>
      <div className="flex flex-col" style={{ width: "34%", gap: 8 }}>
        <div style={{ fontSize: 8, color: "#2433ff" }}>Questions</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(15px, 3vw, 28px)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>Answers, before you ask</div>
        <div className="flex flex-col gap-1.5" style={{ marginTop: 2 }}>
          <div style={{ height: 4, width: "92%", borderRadius: 3, background: "#e6e9ef" }} />
          <div style={{ height: 4, width: "70%", borderRadius: 3, background: "#e6e9ef" }} />
        </div>
        <div style={{ marginTop: "auto", padding: 9, borderRadius: 10, background: "#f4f6f9", border: "1px solid #e1e4ea" }}>
          <div style={{ fontSize: 8.5, fontWeight: 600 }}>Still stuck?</div>
          <div style={{ fontSize: 8, color: "#2433ff", marginTop: 3, textDecoration: "underline" }}>Write to a human</div>
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        {qs.map((q, i) => {
          const open = i === 1;
          return (
            <div key={q} style={{ borderTop: i === 0 ? "1px solid #141620" : "1px solid #e1e4ea", padding: "8px 0" }}>
              <div className="flex items-center gap-3">
                <span style={{ fontSize: 8, color: "#9ca2b4", width: 14 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontSize: 9.5, fontWeight: open ? 600 : 500 }}>{q}</span>
                <span
                  className="flex items-center justify-center"
                  style={{ width: 14, height: 14, borderRadius: 99, fontSize: 10, lineHeight: 1, background: open ? "#2433ff" : "transparent", color: open ? "#fff" : "#141620", border: open ? "none" : "1px solid #c7ccd6" }}
                >
                  {open ? "−" : "+"}
                </span>
              </div>
              {open && (
                <div className="flex flex-col gap-1.5" style={{ padding: "8px 24px 4px 26px" }}>
                  <div style={{ fontSize: 8, color: "#33384a", lineHeight: 1.45 }}>
                    In two regions you choose at sign-up. Files are encrypted at rest and you can move regions once a year.
                  </div>
                  <div style={{ fontSize: 7.5, color: "#2433ff" }}>Read the security notes</div>
                </div>
              )}
            </div>
          );
        })}
        <div style={{ borderTop: "1px solid #e1e4ea" }} />
      </div>
    </div>
  );
}
