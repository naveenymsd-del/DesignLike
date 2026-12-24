import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const cols: [string, number[]][] = [
  ["Product", [70, 54, 62, 48]],
  ["Studio", [58, 66, 44]],
  ["Resources", [72, 50, 60, 40]],
  ["Legal", [46, 58]],
];

export default function ColophonFooterPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col overflow-hidden`} style={{ background: "#0b0c14", fontFamily: sans, color: "#e9ebff" }}>
      <div className="flex" style={{ padding: "6% 6% 0", gap: "5%" }}>
        <div className="flex flex-col" style={{ width: "34%", gap: 8 }}>
          <div style={{ fontFamily: display, fontSize: "clamp(12px, 2vw, 18px)", fontWeight: 600, lineHeight: 1.1 }}>Letters from the workshop, once a month.</div>
          <div className="flex items-center" style={{ padding: 3, borderRadius: 8, border: "1px solid #2a2f4d" }}>
            <span style={{ flex: 1, fontSize: 8, color: "#6b7194", paddingLeft: 6 }}>Email address</span>
            <span style={{ fontSize: 8, padding: "5px 9px", borderRadius: 6, background: "#e9ebff", color: "#0b0c14" }}>Subscribe</span>
          </div>
        </div>
        <div className="grid flex-1" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "4%" }}>
          {cols.map(([h, ws]) => (
            <div key={h} className="flex flex-col gap-2">
              <div style={{ fontSize: 8.5, color: "#9ca2c4" }}>{h}</div>
              {ws.map((w, i) => (
                <div key={i} style={{ height: 4, width: `${w}%`, borderRadius: 3, background: "#2a2f4d" }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between" style={{ margin: "5% 6% 0", paddingTop: 8, borderTop: "1px solid #22263f", fontSize: 7.5, color: "#7d84a8" }}>
        <span>Set in Halden Grotesk and Moor Serif. Built by hand, hosted on wind power.</span>
        <span className="flex items-center gap-1" style={{ color: "#e9ebff" }}>
          Back to top
          <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 9, border: "1px solid #6b7194", fontSize: 7, lineHeight: "9px", textAlign: "center" }}>↑</span>
        </span>
      </div>
      <div className="relative" style={{ marginTop: "auto", height: "44%" }}>
        <div
          className="absolute"
          style={{
            left: "4%",
            bottom: "-16%",
            fontFamily: display,
            fontWeight: 800,
            fontSize: "clamp(64px, 21vw, 220px)",
            lineHeight: 0.8,
            letterSpacing: "-0.06em",
            whiteSpace: "nowrap",
            background: "linear-gradient(180deg, #e9ebff 30%, #2433ff 140%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Kilnworks
        </div>
      </div>
    </div>
  );
}
