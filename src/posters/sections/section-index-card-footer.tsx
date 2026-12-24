import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const cards: [string, number[]][] = [
  ["Platform", [64, 50, 72]],
  ["Developers", [56, 68, 46, 60]],
  ["Company", [48, 62, 54]],
  ["Support", [70, 44]],
];

export default function IndexCardFooterPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col justify-end overflow-hidden`} style={{ background: "#e9ebf0", fontFamily: sans, color: "#141620" }}>
      <div style={{ height: "22%", margin: "0 6%", borderRadius: "0 0 10px 10px", background: "#fff", opacity: 0.6 }} />
      <div style={{ background: "#f7f8fa", borderTop: "1px solid #d9dde5", padding: "5% 6% 4%" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "4%" }}>
          <div className="flex items-center gap-1.5" style={{ fontFamily: display, fontWeight: 700, fontSize: 13 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: "#2433ff", transform: "rotate(45deg) scale(.75)" }} />
            Tessellate
          </div>
          <div style={{ fontSize: 8, color: "#565c6e" }}>Tools for teams that measure twice.</div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "3%" }}>
          {cards.map(([h, ws], ci) => (
            <div
              key={h}
              className="flex flex-col gap-1.5"
              style={{
                background: "#fff",
                border: "1px solid #d9dde5",
                borderRadius: 6,
                padding: "8px 9px 10px",
                boxShadow: "0 1px 0 rgba(20,22,32,.06)",
                backgroundImage: "linear-gradient(transparent 17px, #f1c6d8 17px, #f1c6d8 18px, transparent 18px)",
                transform: `rotate(${[-0.6, 0.4, -0.3, 0.7][ci]}deg)`,
              }}
            >
              <div style={{ fontSize: 8.5, fontWeight: 600, marginBottom: 4 }}>{h}</div>
              {ws.map((w, i) => (
                <div key={i} style={{ height: 4, width: `${w}%`, borderRadius: 3, background: "#dfe3ea" }} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ marginTop: "5%", paddingTop: 8, borderTop: "1px solid #d9dde5", fontSize: 7.5, color: "#565c6e" }}>
          <div className="flex items-center gap-1.5" style={{ padding: "2px 7px", borderRadius: 999, background: "#dcf3ea", color: "#0b7a52" }}>
            <span style={{ width: 5, height: 5, borderRadius: 9, background: "#0b7a52" }} />
            All systems normal
          </div>
          <div className="flex items-center gap-3">
            <span style={{ padding: "2px 7px", borderRadius: 5, border: "1px solid #c7ccd6", background: "#fff" }}>English, USD ▾</span>
            <span>© 2026 Tessellate Ltd.</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
