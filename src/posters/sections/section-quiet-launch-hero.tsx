import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

export default function QuietLaunchHeroPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`${className ?? ""} flex flex-col items-center justify-center overflow-hidden`}
      style={{
        background: "radial-gradient(70% 60% at 50% 40%, #ffffff 0%, #f3f1ec 70%, #ebe8e1 100%)",
        fontFamily: sans,
        color: "#141620",
        gap: 10,
        textAlign: "center",
      }}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundImage: "radial-gradient(rgba(20,22,32,.07) 0.6px, transparent 0.6px)", backgroundSize: "5px 5px" }}
      />
      <div className="absolute flex w-full items-center justify-between" style={{ top: 0, padding: "4% 7%" }}>
        <div className="flex items-center gap-1.5" style={{ fontFamily: display, fontWeight: 700, fontSize: 11 }}>
          <span style={{ width: 9, height: 9, borderRadius: 9, border: "2px solid #141620" }} />
          Stillwater
        </div>
        <div style={{ fontSize: 8, color: "#565c6e" }}>Read the manifesto</div>
      </div>
      <div className="relative flex items-center gap-1.5" style={{ fontSize: 8, padding: "3px 9px 3px 4px", borderRadius: 999, background: "#fff", border: "1px solid #e1ddd3" }}>
        <span style={{ fontSize: 7, padding: "1px 6px", borderRadius: 999, background: "#141620", color: "#fff" }}>Spring</span>
        Private beta opens in April
      </div>
      <div className="relative" style={{ fontFamily: display, fontWeight: 600, fontSize: "clamp(18px, 4.6vw, 44px)", lineHeight: 1.02, letterSpacing: "-0.025em", maxWidth: "70%" }}>
        A calmer inbox for people who make things
      </div>
      <div className="relative" style={{ fontSize: 9.5, color: "#565c6e", maxWidth: "52%" }}>
        One quiet place for feedback, files and decisions.
      </div>
      <div
        className="relative flex items-center"
        style={{ marginTop: 6, width: "min(64%, 360px)", padding: 4, borderRadius: 12, background: "#fff", border: "1px solid #d9d5ca", boxShadow: "0 10px 26px -18px rgba(20,22,32,.5)" }}
      >
        <div style={{ flex: 1, textAlign: "left", fontSize: 9, color: "#9a978d", paddingLeft: 8 }}>you@studio.com</div>
        <div style={{ fontSize: 9, padding: "7px 11px", borderRadius: 8, background: "#141620", color: "#fff" }}>Join the waitlist</div>
      </div>
      <div className="relative flex items-center gap-2" style={{ marginTop: 4, fontSize: 8, color: "#565c6e" }}>
        <div className="flex">
          {[
            ["AK", "#ffd7a8"],
            ["MR", "#c9d3ff"],
            ["JO", "#f7c3d8"],
            ["LT", "#cdebd9"],
          ].map(([t, c], i) => (
            <span
              key={t}
              className="flex items-center justify-center"
              style={{ width: 16, height: 16, borderRadius: 99, background: c, border: "1.5px solid #f7f5f0", marginLeft: i ? -5 : 0, fontSize: 6, fontWeight: 600, color: "#141620" }}
            >
              {t}
            </span>
          ))}
        </div>
        2,400 makers already waiting
      </div>
    </div>
  );
}
