import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const outer = ["Routing", "Ledgers", "Audit trail", "Webhooks", "Roles", "Exports"];
const inner = ["Sync", "Search", "Alerts"];

function Chip({ label, angle, r, hot }: { label: string; angle: number; r: number; hot?: boolean }) {
  const a = (angle * Math.PI) / 180;
  return (
    <div
      className="absolute"
      style={{
        left: `${50 + r * Math.cos(a)}%`,
        top: `${50 + r * Math.sin(a)}%`,
        transform: "translate(-50%, -50%)",
        fontSize: 7.5,
        whiteSpace: "nowrap",
        padding: "3px 7px",
        borderRadius: 999,
        background: hot ? "#2433ff" : "#171a30",
        border: `1px solid ${hot ? "#5b67ff" : "#2a2f4d"}`,
        color: hot ? "#fff" : "#c7cbe8",
      }}
    >
      {label}
    </div>
  );
}

export default function OrbitIndexHeroPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex overflow-hidden`} style={{ background: "#090b17", fontFamily: sans, color: "#e9ebff" }}>
      <div className="flex flex-col justify-center" style={{ width: "44%", padding: "0 0 0 7%", gap: 10, zIndex: 1 }}>
        <div style={{ fontSize: 8, color: "#9ca2c4" }}>Orbit platform, version 4</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(18px, 4vw, 40px)", lineHeight: 1, letterSpacing: "-0.03em" }}>
          Every system you run, in one index
        </div>
        <div className="flex flex-col gap-1.5">
          <div style={{ height: 5, width: "90%", borderRadius: 3, background: "#22263f" }} />
          <div style={{ height: 5, width: "66%", borderRadius: 3, background: "#22263f" }} />
        </div>
        <div className="flex gap-2" style={{ marginTop: 4 }}>
          <div style={{ fontSize: 9, padding: "6px 11px", borderRadius: 8, background: "#e9ebff", color: "#0d0f1e", fontWeight: 600 }}>Explore the index</div>
          <div style={{ fontSize: 9, padding: "6px 11px", borderRadius: 8, border: "1px solid #2a2f4d" }}>Docs</div>
        </div>
      </div>
      <div className="relative" style={{ width: "56%" }}>
        <div className="absolute" style={{ left: "50%", top: "50%", width: "118%", aspectRatio: "1", transform: "translate(-42%, -50%)" }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id="orbit-index-core" cx="50%" cy="45%" r="50%">
                <stop offset="0%" stopColor="#8a93ff" />
                <stop offset="60%" stopColor="#2433ff" />
                <stop offset="100%" stopColor="#0d0f1e" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="42" fill="none" stroke="#2a2f4d" strokeWidth="0.3" />
            <circle cx="50" cy="50" r="27" fill="none" stroke="#2a2f4d" strokeWidth="0.3" strokeDasharray="1 1.2" />
            <circle cx="50" cy="50" r="14" fill="url(#orbit-index-core)" />
            <circle cx="50" cy="50" r="18" fill="none" stroke="#2433ff" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M44 50 L50 43 L56 50 L50 57 Z" fill="none" stroke="#fff" strokeWidth="0.9" />
            <circle cx="92" cy="50" r="0.9" fill="#ff5aa5" />
          </svg>
          {outer.map((l, i) => (
            <Chip key={l} label={l} angle={i * 60 + 200} r={42} hot={i === 1} />
          ))}
          {inner.map((l, i) => (
            <Chip key={l} label={l} angle={i * 120 + 250} r={27} />
          ))}
        </div>
      </div>
    </div>
  );
}
