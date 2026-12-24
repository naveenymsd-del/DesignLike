import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

const people = [
  ["MO", "#c9b8a6"],
  ["JL", "#a9b4c2"],
  ["RA", "#b8a9c2"],
  ["TK", "#a6c2b4"],
  ["SN", "#c2b4a6"],
  ["EV", "#b4bcc9"],
  ["DP", "#c2a9b4"],
  ["HW", "#aebfa9"],
];

export default function ContactSheetTeamGridPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col overflow-hidden`} style={{ background: "#f2f0eb", fontFamily: sans, color: "#141620", padding: "5% 6%" }}>
      <div className="flex items-end justify-between" style={{ marginBottom: "3%" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(13px, 2.6vw, 24px)" }}>The people behind the work</div>
        <div style={{ fontSize: 8, color: "#565c6e" }}>Roll 07, eight frames</div>
      </div>
      <div className="relative flex-1" style={{ background: "#16171c", borderRadius: 4, padding: "3% 3%" }}>
        <div className="absolute flex justify-between" style={{ left: "2%", right: "2%", top: 4 }}>
          {Array.from({ length: 22 }).map((_, i) => (
            <span key={i} style={{ width: 5, height: 4, borderRadius: 1, background: "#f2f0eb", opacity: 0.85 }} />
          ))}
        </div>
        <div className="absolute flex justify-between" style={{ left: "2%", right: "2%", bottom: 4 }}>
          {Array.from({ length: 22 }).map((_, i) => (
            <span key={i} style={{ width: 5, height: 4, borderRadius: 1, background: "#f2f0eb", opacity: 0.85 }} />
          ))}
        </div>
        <div className="grid h-full" style={{ gridTemplateColumns: "repeat(4, 1fr)", gridTemplateRows: "1fr 1fr", gap: "6% 3%", padding: "3% 0" }}>
          {people.map(([ini, c], i) => {
            const picked = i === 2;
            return (
              <div key={ini} className="relative flex flex-col" style={{ gap: 3 }}>
                <div className="relative flex-1 overflow-hidden" style={{ background: c, borderRadius: 2, filter: picked ? "none" : "grayscale(.6)" }}>
                  <div className="absolute" style={{ left: "50%", top: "26%", width: "34%", aspectRatio: "1", borderRadius: 99, background: "rgba(20,22,32,.35)", transform: "translateX(-50%)" }} />
                  <div className="absolute" style={{ left: "50%", bottom: "-28%", width: "70%", aspectRatio: "1", borderRadius: 99, background: "rgba(20,22,32,.35)", transform: "translateX(-50%)" }} />
                  <span className="absolute" style={{ left: 4, top: 3, fontSize: 7, fontWeight: 600, color: "#141620" }}>{ini}</span>
                  {picked && (
                    <div className="absolute flex flex-col justify-end" style={{ inset: 0, background: "linear-gradient(transparent 40%, rgba(13,15,30,.85))", padding: 5, color: "#fff" }}>
                      <div style={{ fontSize: 8, fontWeight: 600 }}>Rhea Adeyemi</div>
                      <div style={{ fontSize: 7, opacity: 0.8 }}>Design lead</div>
                    </div>
                  )}
                </div>
                <div className="flex justify-between" style={{ fontSize: 6.5, color: "#e0a64a" }}>
                  <span>{14 + i}</span>
                  <span>{14 + i}A</span>
                </div>
                {picked && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute" style={{ left: "-12%", top: "-10%", width: "124%", height: "112%", overflow: "visible" }}>
                    <path d="M50 4 C 86 2, 100 30, 96 56 C 92 88, 60 100, 34 96 C 6 92, -2 60, 4 36 C 10 12, 38 2, 62 8" fill="none" stroke="#ff4d6d" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
