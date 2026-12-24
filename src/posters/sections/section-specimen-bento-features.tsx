import type { ReactNode } from "react";
import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

function Tile({ area, title, bg, children }: { area: string; title: string; bg: string; children: ReactNode }) {
  const mark = (pos: Record<string, number>, b: string[]) => (
    <span className="absolute" style={{ ...pos, width: 7, height: 7, ...Object.fromEntries(b.map((k) => [k, "1px solid #565c6e"])) }} />
  );
  return (
    <div className="relative flex flex-col" style={{ gridArea: area, background: bg, borderRadius: 6, padding: 8, boxShadow: "0 1px 0 rgba(20,22,32,.06), 0 10px 22px -16px rgba(22,26,60,.35)" }}>
      {mark({ top: -4, left: -4 }, ["borderTop", "borderLeft"])}
      {mark({ top: -4, right: -4 }, ["borderTop", "borderRight"])}
      {mark({ bottom: -4, left: -4 }, ["borderBottom", "borderLeft"])}
      {mark({ bottom: -4, right: -4 }, ["borderBottom", "borderRight"])}
      <div className="relative flex-1 overflow-hidden">{children}</div>
      <div style={{ fontSize: 8.5, fontWeight: 600, marginTop: 6 }}>{title}</div>
    </div>
  );
}

export default function SpecimenBentoFeaturesPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`${className ?? ""} flex flex-col overflow-hidden`}
      style={{
        background: "#e8ebf0",
        backgroundImage: "linear-gradient(#dde1e8 1px, transparent 1px), linear-gradient(90deg, #dde1e8 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        fontFamily: sans,
        color: "#141620",
        padding: "5% 6%",
      }}
    >
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(13px, 2.4vw, 22px)", marginBottom: "3%" }}>Everything on the table</div>
      <div
        className="grid flex-1"
        style={{ gridTemplateColumns: "repeat(4, 1fr)", gridTemplateRows: "1fr 1fr 1fr", gridTemplateAreas: '"a a b c" "a a b c" "d e f f"', gap: 12 }}
      >
        <Tile area="a" title="Live previews that actually run" bg="#ffffff">
          <div className="absolute inset-0" style={{ borderRadius: 4, background: "#0d0f1e" }}>
            <svg viewBox="0 0 100 60" className="h-full w-full" preserveAspectRatio="none">
              <path d="M0 45 C20 10, 35 55, 55 25 S85 5, 100 30" fill="none" stroke="#5b67ff" strokeWidth="1.4" />
              <path d="M0 50 C25 30, 40 60, 60 40 S90 25, 100 45" fill="none" stroke="#ff5aa5" strokeWidth="1" opacity=".7" />
            </svg>
          </div>
        </Tile>
        <Tile area="b" title="Token-true colour" bg="#ffffff">
          <div className="flex h-full flex-col gap-1">
            {["#2433ff", "#5b67ff", "#a8afff", "#e4e7ff"].map((c) => (
              <div key={c} style={{ flex: 1, borderRadius: 3, background: c }} />
            ))}
          </div>
        </Tile>
        <Tile area="c" title="Type you can tune" bg="#fff2c2">
          <div style={{ fontFamily: display, fontSize: "clamp(22px, 5vw, 46px)", fontWeight: 800, lineHeight: 0.9 }}>Aa</div>
          <div style={{ fontFamily: display, fontSize: "clamp(12px, 2.4vw, 22px)", fontWeight: 300, marginTop: 4 }}>Aa</div>
        </Tile>
        <Tile area="d" title="Copy in one click" bg="#ffffff">
          <div style={{ marginTop: 4, height: 14, borderRadius: 4, background: "#e4e7ff" }} />
        </Tile>
        <Tile area="e" title="Licences, plain" bg="#fbe3ee">
          <div style={{ marginTop: 4, width: 18, height: 18, borderRadius: 99, border: "2px solid #c8166a" }} />
        </Tile>
        <Tile area="f" title="Works with your stack" bg="#ffffff">
          <div className="flex gap-1.5" style={{ marginTop: 4 }}>
            {["React", "Tailwind", "CSS", "HTML"].map((t) => (
              <span key={t} style={{ fontSize: 7, padding: "2px 6px", borderRadius: 999, border: "1px solid #c7ccd6" }}>
                {t}
              </span>
            ))}
          </div>
        </Tile>
      </div>
    </div>
  );
}
