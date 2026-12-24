import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const chapters = ["Capture every idea", "Shape it together", "Test with real people", "Ship with confidence"];

export default function StickyChapterFeaturesPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#f6f5fb", fontFamily: sans, color: "#141620", padding: "6%", gap: "6%" }}>
      <div className="relative" style={{ width: "48%", borderRadius: 16, background: "#141620", overflow: "hidden" }}>
        <div className="absolute" style={{ left: "-20%", top: "-30%", width: "90%", height: "90%", borderRadius: 999, background: "#2433ff", filter: "blur(40px)", opacity: 0.55 }} />
        <div className="absolute" style={{ left: "12%", top: "14%", right: "12%", bottom: "14%", borderRadius: 10, background: "#1f2338", border: "1px solid #2a2f4d", padding: "6%" }}>
          <div className="flex gap-1" style={{ marginBottom: 8 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <span key={c} style={{ width: 5, height: 5, borderRadius: 9, background: c }} />
            ))}
          </div>
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: 34, borderRadius: 6, background: i === 1 ? "#c8166a" : "#2a2f4d", opacity: i === 1 ? 0.9 : 1 }} />
            ))}
          </div>
          <div className="flex items-center gap-1.5" style={{ marginTop: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 99, background: "#ffd7a8" }} />
            <div style={{ height: 5, flex: 1, borderRadius: 3, background: "#2a2f4d" }} />
          </div>
        </div>
        <div className="absolute" style={{ left: "12%", bottom: "6%", fontSize: 7.5, color: "#9ca2c4" }}>Chapter 02 of 04</div>
      </div>
      <div className="relative flex flex-1">
        <div className="absolute" style={{ left: 0, top: 4, bottom: 4, width: 2, borderRadius: 2, background: "#dcdcea" }}>
          <div style={{ height: "42%", borderRadius: 2, background: "#2433ff" }} />
        </div>
        <div className="flex flex-col justify-between" style={{ paddingLeft: 16, width: "100%" }}>
          {chapters.map((c, i) => {
            const on = i === 1;
            return (
              <div key={c} className="flex flex-col gap-1" style={{ opacity: on ? 1 : 0.4 }}>
                <div style={{ fontSize: 8, color: on ? "#2433ff" : "#565c6e" }}>0{i + 1}</div>
                <div style={{ fontFamily: display, fontWeight: 600, fontSize: on ? "clamp(13px, 2.6vw, 24px)" : "clamp(11px, 1.8vw, 16px)", lineHeight: 1.05 }}>{c}</div>
                {on && (
                  <div className="flex flex-col gap-1.5" style={{ marginTop: 4 }}>
                    <div style={{ height: 4, width: "92%", borderRadius: 3, background: "#d6d8e4" }} />
                    <div style={{ height: 4, width: "76%", borderRadius: 3, background: "#d6d8e4" }} />
                    <div style={{ fontSize: 8, color: "#2433ff", marginTop: 2 }}>See how review works</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
