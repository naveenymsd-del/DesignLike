import type { CSSProperties } from "react";
import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const mastheads: { n: string; s: CSSProperties }[] = [
  { n: "The Weekly Loom", s: { fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700 } },
  { n: "FORMWORK", s: { fontFamily: display, fontWeight: 800, letterSpacing: "0.02em" } },
  { n: "harbour & co", s: { fontFamily: sans, fontWeight: 300, letterSpacing: "-0.02em" } },
  { n: "Signal/Noise", s: { fontFamily: "'Courier New', monospace", fontWeight: 700 } },
  { n: "Meridian Review", s: { fontFamily: "Georgia, serif", fontWeight: 400, fontVariant: "small-caps" } },
  { n: "Pixel Gazette", s: { fontFamily: display, fontWeight: 500, fontStyle: "italic" } },
];

export default function MastheadPressStripPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col items-center justify-center overflow-hidden`} style={{ background: "#faf8f3", fontFamily: sans, color: "#141620", gap: "6%" }}>
      <div className="flex flex-col items-center" style={{ maxWidth: "76%", textAlign: "center", gap: 8 }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: "clamp(28px, 6vw, 56px)", lineHeight: 0.5, color: "#c8166a" }}>“</div>
        <div style={{ fontFamily: display, fontWeight: 500, fontSize: "clamp(13px, 2.6vw, 25px)", lineHeight: 1.15, letterSpacing: "-0.015em" }}>
          The rare tool that makes a team feel smaller in the best way: fewer meetings, more finished work.
        </div>
        <div style={{ fontSize: 8.5, color: "#565c6e" }}>Formwork, spring issue</div>
      </div>
      <div className="relative w-full" style={{ borderTop: "1px solid #e4e0d4", borderBottom: "1px solid #e4e0d4", padding: "3% 0" }}>
        <div className="flex items-center justify-center" style={{ gap: "5%", whiteSpace: "nowrap" }}>
          {mastheads.map((m, i) => (
            <span key={m.n} style={{ ...m.s, fontSize: "clamp(10px, 1.8vw, 17px)", color: i === 1 ? "#141620" : "#6b6658", opacity: i === 1 ? 1 : 0.85 }}>
              {m.n}
            </span>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0" style={{ width: "12%", background: "linear-gradient(90deg, #faf8f3, transparent)" }} />
        <div className="absolute inset-y-0 right-0" style={{ width: "12%", background: "linear-gradient(-90deg, #faf8f3, transparent)" }} />
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: i === 1 ? 14 : 5, height: 5, borderRadius: 9, background: i === 1 ? "#141620" : "#d8d3c6" }} />
        ))}
      </div>
    </div>
  );
}
