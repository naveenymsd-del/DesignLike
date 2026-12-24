import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

function Line({ w, o = 0.18 }: { w: string; o?: number }) {
  return <div style={{ width: w, height: 5, borderRadius: 3, background: `rgba(20,22,32,${o})` }} />;
}

export default function ApertureSplitHeroPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} overflow-hidden`} style={{ background: "#f7f6f2", fontFamily: sans }}>
      <div className="flex items-center justify-between" style={{ padding: "4% 6%", borderBottom: "1px solid #e3e1da" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 12, color: "#141620" }}>Northlight</div>
        <div className="flex gap-3">
          <Line w="26px" />
          <Line w="30px" />
          <Line w="22px" />
        </div>
        <div style={{ fontSize: 8, padding: "3px 8px", borderRadius: 6, background: "#141620", color: "#fff" }}>Sign in</div>
      </div>
      <div className="flex" style={{ height: "82%", padding: "5% 6%", gap: "6%" }}>
        <div className="flex flex-col justify-center" style={{ width: "44%", gap: 10 }}>
          <div style={{ alignSelf: "flex-start", fontSize: 8, padding: "3px 8px", borderRadius: 999, border: "1px solid #d4d2ca", color: "#33384a", background: "#fff" }}>
            New: shared review rooms
          </div>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(16px, 3.6vw, 34px)", lineHeight: 1.02, color: "#141620", letterSpacing: "-0.02em" }}>
            Review every frame in one place
          </div>
          <div className="flex flex-col gap-1.5">
            <Line w="92%" o={0.14} />
            <Line w="78%" o={0.14} />
          </div>
          <div className="flex gap-2" style={{ marginTop: 4 }}>
            <div style={{ fontSize: 9, padding: "6px 11px", borderRadius: 8, background: "#2433ff", color: "#fff" }}>Start a room</div>
            <div style={{ fontSize: 9, padding: "6px 11px", borderRadius: 8, border: "1px solid #c7ccd6", color: "#141620" }}>Watch tour</div>
          </div>
          <div className="flex gap-3" style={{ marginTop: 8 }}>
            {["4k frames", "Frame notes", "SOC 2"].map((t) => (
              <div key={t} className="flex items-center gap-1" style={{ fontSize: 7.5, color: "#565c6e" }}>
                <span style={{ width: 5, height: 5, borderRadius: 9, background: "#2433ff" }} />
                {t}
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center justify-center" style={{ width: "50%" }}>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(#e2e0d8 1px, transparent 1px), linear-gradient(90deg, #e2e0d8 1px, transparent 1px)",
              backgroundSize: "14px 14px",
              borderRadius: 6,
            }}
          />
          <div className="relative" style={{ width: "86%", height: "78%", background: "#fff", borderRadius: 6, boxShadow: "0 18px 34px -18px rgba(22,26,60,.45)", padding: 6 }}>
            {[
              { top: -6, left: -6, bt: true, bl: true },
              { top: -6, right: -6, bt: true, br: true },
              { bottom: -6, left: -6, bb: true, bl: true },
              { bottom: -6, right: -6, bb: true, br: true },
            ].map((c, i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  ...c,
                  width: 10,
                  height: 10,
                  borderTop: c.bt ? "1px solid #141620" : undefined,
                  borderBottom: c.bb ? "1px solid #141620" : undefined,
                  borderLeft: c.bl ? "1px solid #141620" : undefined,
                  borderRight: c.br ? "1px solid #141620" : undefined,
                }}
              />
            ))}
            <div className="flex h-full gap-1.5">
              <div className="flex flex-col gap-1" style={{ width: "22%", background: "#f4f6f9", borderRadius: 4, padding: 5 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} style={{ height: 12, borderRadius: 3, background: i === 1 ? "#e4e7ff" : "#e6e9ef" }} />
                ))}
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <div style={{ flex: 1, borderRadius: 4, background: "linear-gradient(135deg, #1c2340, #2433ff 70%, #8a93ff)" }} />
                <div className="flex gap-1" style={{ height: "22%" }}>
                  {["#ffd7a8", "#c8166a", "#141620", "#9ca2c4"].map((c) => (
                    <div key={c} style={{ flex: 1, borderRadius: 3, background: c, opacity: 0.85 }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div
            className="absolute"
            style={{ left: "2%", bottom: "6%", background: "#fff", borderRadius: 8, padding: "6px 8px", boxShadow: "0 10px 22px -12px rgba(22,26,60,.5)", fontSize: 7.5, color: "#141620" }}
          >
            <div style={{ fontWeight: 600 }}>Frame 0142 approved</div>
            <div style={{ color: "#565c6e" }}>by Ana, 2 min ago</div>
          </div>
        </div>
      </div>
    </div>
  );
}
