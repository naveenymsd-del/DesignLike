import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const display = "var(--font-bricolage), system-ui, sans-serif";

export default function StillwaterWellnessPoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{
        background: "linear-gradient(160deg, #F3F1F7 0%, #E4DEF1 45%, #CFC6E8 75%, #B7CFDA 100%)",
        color: "#2D2240",
        fontFamily: sans,
        containerType: "inline-size",
      }}
    >
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] py-[2.6cqw]" style={{ fontSize: "1.55cqw" }}>
        <span style={{ fontFamily: display, fontWeight: 600, fontSize: "2.2cqw", letterSpacing: "-0.02em" }}>Stillwater</span>
        <span className="flex items-center gap-[2.4cqw]">
          <span>How it works</span>
          <span>The science</span>
          <span className="rounded-full px-[1.6cqw] py-[0.6cqw]" style={{ background: "#2D2240", color: "#F3F1F7" }}>
            Get the app
          </span>
        </span>
      </div>
      <div className="absolute left-[5cqw] top-[26%] w-[42%]">
        <h2 style={{ fontFamily: display, fontWeight: 500, fontSize: "5.6cqw", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
          Four seconds in. Seven to hold. Eight to let go.
        </h2>
        <p className="mt-[2cqw]" style={{ fontSize: "1.7cqw", lineHeight: 1.55, color: "#4A3F5E", maxWidth: "92%" }}>
          Guided breathwork sessions from two to twenty minutes, paced by a circle you can follow with your eyes closed.
        </p>
        <div className="mt-[2.6cqw] flex gap-[1.2cqw]" style={{ fontSize: "1.5cqw" }}>
          <span className="rounded-full px-[1.8cqw] py-[0.9cqw]" style={{ background: "#2D2240", color: "#F3F1F7" }}>
            Download for iOS
          </span>
          <span className="rounded-full px-[1.8cqw] py-[0.9cqw]" style={{ border: "1px solid #2D224055" }}>
            Download for Android
          </span>
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet" className="absolute right-[3cqw] top-[14%] h-[80%] w-[48%]">
        <defs>
          <radialGradient id="sw-core" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#CFC6E8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8FB8C9" stopOpacity="0.85" />
          </radialGradient>
        </defs>
        {[138, 118, 98].map((r, i) => (
          <circle key={r} cx="150" cy="150" r={r} fill="none" stroke="#2D2240" strokeOpacity={0.08 + i * 0.06} strokeWidth="1" />
        ))}
        <circle cx="150" cy="150" r="80" fill="url(#sw-core)" />
        <circle cx="150" cy="150" r="80" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />
        <path d="M150 12 A138 138 0 0 1 281 107" fill="none" stroke="#2D2240" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="281" cy="107" r="5" fill="#2D2240" />
        <text x="150" y="146" textAnchor="middle" fontSize="15" fill="#2D2240" style={{ fontFamily: display }}>
          Breathe in
        </text>
        <text x="150" y="168" textAnchor="middle" fontSize="11" fill="#4A3F5E" style={{ fontFamily: sans }}>
          3 of 4
        </text>
      </svg>
      <div
        className="absolute bottom-0 left-0 right-0 h-[14%]"
        style={{ background: "linear-gradient(180deg, transparent, #8FB8C933)", borderTop: "1px solid #FFFFFF66" }}
      />
    </div>
  );
}
