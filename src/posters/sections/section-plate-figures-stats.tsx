import type { ReactNode } from "react";
import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

function Spark({ d, color }: { d: string; color: string }) {
  return (
    <svg viewBox="0 0 60 20" className="w-full" style={{ height: 18 }} preserveAspectRatio="none">
      <path d={d} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Bars({ hs, color }: { hs: number[]; color: string }) {
  return (
    <div className="flex items-end gap-0.5" style={{ height: 18 }}>
      {hs.map((h, i) => (
        <span key={i} style={{ flex: 1, height: `${h}%`, background: i === hs.length - 1 ? color : "#d6d8e4", borderRadius: 1 }} />
      ))}
    </div>
  );
}

const figs: { n: string; u: string; cap: string; plate: ReactNode; fn: number }[] = [
  { n: "38", u: "%", cap: "less time in review per project", plate: <Spark d="M0 4 L12 6 L24 9 L36 12 L48 15 L60 17" color="#2433ff" />, fn: 1 },
  { n: "2.4", u: "M", cap: "frames approved last quarter", plate: <Bars hs={[30, 42, 38, 55, 64, 72, 100]} color="#2433ff" />, fn: 2 },
  { n: "91", u: "", cap: "net promoter score from studios", plate: <Spark d="M0 16 L10 14 L20 15 L30 9 L40 8 L50 5 L60 3" color="#c8166a" />, fn: 3 },
  { n: "14", u: "min", cap: "median time to first shared room", plate: <Bars hs={[100, 80, 66, 52, 40, 34, 28]} color="#c8166a" />, fn: 4 },
];

export default function PlateFiguresStatsPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col overflow-hidden`} style={{ background: "#f4f5f9", fontFamily: sans, color: "#141620", padding: "6% 6% 4%" }}>
      <div className="flex items-end justify-between" style={{ gap: 12 }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(13px, 2.6vw, 24px)", lineHeight: 1.05, maxWidth: "50%" }}>A year of work, measured</div>
        <div style={{ fontSize: 8, color: "#565c6e", maxWidth: "38%", textAlign: "right" }}>Figures from 1,200 active teams, January to December.</div>
      </div>
      <div className="grid flex-1" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: "5%", borderTop: "1px solid #141620" }}>
        {figs.map((f, i) => (
          <div key={f.n} className="flex flex-col" style={{ padding: "10px 8px 6px", borderLeft: i ? "1px solid #d9dde5" : "none", gap: 6 }}>
            <div style={{ fontSize: 7, color: "#9ca2b4" }}>Plate {String.fromCharCode(65 + i)}</div>
            <div className="flex items-start" style={{ fontFamily: display, fontWeight: 700, lineHeight: 0.9, letterSpacing: "-0.03em" }}>
              <span style={{ fontSize: "clamp(22px, 5vw, 48px)", fontVariantNumeric: "tabular-nums" }}>{f.n}</span>
              <span style={{ fontSize: "clamp(10px, 1.8vw, 18px)", marginTop: 2, marginLeft: 1 }}>{f.u}</span>
              <sup style={{ fontFamily: sans, fontSize: 7, fontWeight: 400, color: "#2433ff", marginLeft: 2 }}>{f.fn}</sup>
            </div>
            <div style={{ fontSize: 8, color: "#33384a", lineHeight: 1.3 }}>{f.cap}</div>
            <div style={{ marginTop: "auto", padding: 5, borderRadius: 4, background: "#fff", border: "1px solid #e1e4ea" }}>{f.plate}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 8, paddingTop: 6, borderTop: "1px solid #d9dde5", fontSize: 7, color: "#565c6e" }}>
        1–4. Self-reported usage data, opt-in teams only. Method and raw tables in the annual report.
      </div>
    </div>
  );
}
