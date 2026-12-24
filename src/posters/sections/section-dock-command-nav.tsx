import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const items = [
  ["Canvas", "#2433ff"],
  ["Review", "#c8166a"],
  ["Assets", "#0b7a52"],
  ["Insights", "#9a5b00"],
];

export default function DockCommandNavPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`${className ?? ""} overflow-hidden`}
      style={{ background: "linear-gradient(160deg, #dfe4f6 0%, #eef0f6 45%, #f6e9ef 100%)", fontFamily: sans, color: "#141620" }}
    >
      <div className="absolute" style={{ left: "10%", top: "40%", width: "30%", height: "60%", borderRadius: 999, background: "#2433ff", opacity: 0.16, filter: "blur(30px)" }} />
      <div
        className="absolute flex items-center justify-between"
        style={{ left: "8%", right: "8%", top: "7%", padding: "6px 6px 6px 14px", borderRadius: 999, background: "rgba(255,255,255,.72)", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 12px 30px -16px rgba(22,26,60,.45)" }}
      >
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 11 }}>Plexa</div>
        <div className="flex items-center gap-4" style={{ fontSize: 8.5 }}>
          <span style={{ padding: "3px 8px", borderRadius: 999, background: "#141620", color: "#fff" }}>Products</span>
          <span>Solutions</span>
          <span>Pricing</span>
          <span>Docs</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-2" style={{ fontSize: 8, padding: "4px 6px 4px 9px", borderRadius: 999, background: "#eef0f6", color: "#565c6e" }}>
            Search
            <span style={{ fontSize: 7, padding: "1px 4px", borderRadius: 4, background: "#fff", border: "1px solid #d9dde5" }}>⌘K</span>
          </div>
          <div style={{ fontSize: 8, padding: "5px 10px", borderRadius: 999, background: "#2433ff", color: "#fff" }}>Get started</div>
        </div>
      </div>
      <div
        className="absolute flex"
        style={{ left: "16%", right: "16%", top: "22%", bottom: "8%", borderRadius: 16, background: "#fff", boxShadow: "0 30px 60px -28px rgba(22,26,60,.55)", padding: "3%", gap: "3%" }}
      >
        <div className="grid flex-1" style={{ gridTemplateColumns: "1fr 1fr", gap: "6%", alignContent: "start" }}>
          {[...items, ["Automations", "#2433ff"], ["Plugins", "#c8166a"]].map(([t, c]) => (
            <div key={t} className="flex items-start gap-2">
              <span style={{ width: 18, height: 18, flexShrink: 0, borderRadius: 6, background: `${c}1f`, border: `1px solid ${c}55` }} />
              <div className="flex flex-col gap-1" style={{ flex: 1 }}>
                <div style={{ fontSize: 9, fontWeight: 600 }}>{t}</div>
                <div style={{ height: 4, width: "85%", borderRadius: 3, background: "#e6e9ef" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-end" style={{ width: "34%", borderRadius: 10, padding: 8, background: "linear-gradient(150deg, #141620, #2433ff)", color: "#fff" }}>
          <div style={{ fontSize: 7, opacity: 0.7 }}>New in Plexa</div>
          <div style={{ fontFamily: display, fontSize: 11, fontWeight: 600, lineHeight: 1.1 }}>Live review rooms</div>
          <div style={{ fontSize: 7.5, marginTop: 4, textDecoration: "underline" }}>Read the launch notes</div>
        </div>
      </div>
      <div
        className="absolute flex items-center gap-3"
        style={{ left: "50%", bottom: "3%", transform: "translateX(-50%)", padding: "5px 10px", borderRadius: 14, background: "rgba(20,22,32,.88)" }}
      >
        {items.map(([t, c]) => (
          <span key={t} style={{ width: 12, height: 12, borderRadius: 4, background: c }} />
        ))}
      </div>
    </div>
  );
}
