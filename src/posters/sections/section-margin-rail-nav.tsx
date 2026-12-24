import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

function Bar({ compact }: { compact?: boolean }) {
  const links = ["Work", "Studio", "Journal", "Contact"];
  return (
    <div
      className="flex items-center justify-between"
      style={{
        height: compact ? 30 : 42,
        padding: "0 5%",
        background: "#fff",
        borderBottom: compact ? "1px solid #d9dde5" : "1px solid transparent",
        boxShadow: compact ? "0 8px 18px -14px rgba(22,26,60,.45)" : "none",
      }}
    >
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: compact ? 10 : 13 }}>Fieldnote</div>
      <div className="flex gap-4" style={{ fontSize: compact ? 7.5 : 8.5 }}>
        {links.map((l, i) => (
          <span key={l} className="relative" style={{ color: i === 1 ? "#141620" : "#565c6e", fontWeight: i === 1 ? 600 : 400 }}>
            {l}
            {i === 1 && <span className="absolute" style={{ left: 0, right: 0, bottom: compact ? -9 : -15, height: 2, background: "#2433ff" }} />}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2" style={{ fontSize: 8 }}>
        <span style={{ color: "#565c6e" }}>Log in</span>
        <span style={{ padding: "4px 9px", borderRadius: 7, background: "#141620", color: "#fff" }}>Start a project</span>
      </div>
    </div>
  );
}

export default function MarginRailNavPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#eef0f4", fontFamily: sans, color: "#141620", gap: "4%", padding: "5%" }}>
      <div className="flex flex-col" style={{ flex: 1, gap: "6%" }}>
        <div style={{ borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 0 rgba(20,22,32,.06)" }}>
          <Bar />
          <div style={{ height: 52, background: "#f7f8fa", padding: "10px 5%" }}>
            <div style={{ height: 8, width: "50%", borderRadius: 3, background: "#d9dde5" }} />
          </div>
        </div>
        <div className="flex items-center gap-2" style={{ fontSize: 7.5, color: "#565c6e" }}>
          <span style={{ flex: 1, height: 1, background: "#c7ccd6" }} />
          Scrolled past 80px: 72px bar condenses to 56px
          <span style={{ flex: 1, height: 1, background: "#c7ccd6" }} />
        </div>
        <div style={{ borderRadius: 8, overflow: "hidden" }}>
          <Bar compact />
          <div style={{ height: 70, background: "#f7f8fa", padding: "10px 5%" }} className="flex flex-col gap-1.5">
            <div style={{ height: 5, width: "80%", borderRadius: 3, background: "#e1e4ea" }} />
            <div style={{ height: 5, width: "62%", borderRadius: 3, background: "#e1e4ea" }} />
            <div style={{ height: 5, width: "70%", borderRadius: 3, background: "#e1e4ea" }} />
          </div>
        </div>
      </div>
      <div className="flex flex-col" style={{ width: "26%", borderRadius: 14, background: "#141620", color: "#fff", padding: "4% 4%", border: "4px solid #2b2e3b" }}>
        <div className="flex items-center justify-between" style={{ fontSize: 9 }}>
          <span style={{ fontFamily: display, fontWeight: 700 }}>Fieldnote</span>
          <span style={{ fontSize: 12, lineHeight: 1 }}>×</span>
        </div>
        <div className="flex flex-col" style={{ marginTop: "18%", gap: 7 }}>
          {["Work", "Studio", "Journal", "Contact"].map((l, i) => (
            <div key={l} className="flex items-baseline justify-between" style={{ fontFamily: display, fontSize: "clamp(12px, 2vw, 18px)", fontWeight: 600, color: i === 1 ? "#8a93ff" : "#fff", borderBottom: "1px solid #2a2f4d", paddingBottom: 4 }}>
              {l}
              <span style={{ fontSize: 7, color: "#9ca2c4", fontFamily: sans }}>0{i + 1}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "auto", fontSize: 8, padding: "6px 0", borderRadius: 7, background: "#2433ff", textAlign: "center" }}>Start a project</div>
      </div>
    </div>
  );
}
