import type { PosterProps } from "../types";

const display = "var(--font-bricolage), sans-serif";
const sans = "var(--font-plex), sans-serif";

type Card = { q: string; n: string; c: string; h: number; r?: number; pin?: string; big?: boolean };
const columns: Card[][] = [
  [
    { q: "We retired three tools the week we switched.", n: "Ines, ops lead", c: "#ffffff", h: 30 },
    { q: "Reviews that used to take a day now take an hour.", n: "Tom, art director", c: "#fff2c2", h: 34, r: -2, pin: "#c8166a" },
  ],
  [
    { q: "It feels like the product was designed by people who actually ship work every week.", n: "Priya Raman, head of design at Lumen Bay", c: "#141620", h: 48, big: true },
    { q: "Onboarding took ten minutes.", n: "Dev, founder", c: "#ffffff", h: 22 },
  ],
  [
    { q: "Our clients finally comment in one place.", n: "Sara, studio owner", c: "#e4e7ff", h: 26, r: 1.5, pin: "#2433ff" },
    { q: "Support replied before I'd finished my coffee.", n: "Kofi, engineer", c: "#ffffff", h: 30 },
  ],
];

export default function PinboardTestimonialWallPoster({ className }: PosterProps) {
  return (
    <div aria-hidden className={`${className ?? ""} flex flex-col overflow-hidden`} style={{ background: "#efe9dd", fontFamily: sans, color: "#141620", padding: "5% 6% 0" }}>
      <div className="flex items-end justify-between">
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: "clamp(13px, 2.6vw, 24px)" }}>Notes from the wall</div>
        <div className="flex gap-1.5" style={{ fontSize: 7.5 }}>
          {["All", "Designers", "Engineers", "Founders"].map((f, i) => (
            <span key={f} style={{ padding: "2px 8px", borderRadius: 999, background: i === 0 ? "#141620" : "#fffaf0", color: i === 0 ? "#fff" : "#141620", border: "1px solid #d8cfbd" }}>
              {f}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-1" style={{ gap: "3%", marginTop: "4%" }}>
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-1 flex-col" style={{ gap: 10, marginTop: ci === 1 ? -4 : ci === 2 ? 10 : 0 }}>
            {col.map((c) => (
              <div
                key={c.q}
                className="relative flex flex-col justify-between"
                style={{
                  minHeight: `${c.h}%`,
                  padding: 9,
                  borderRadius: c.pin ? 2 : 8,
                  background: c.c,
                  color: c.big ? "#fff" : "#141620",
                  transform: c.r ? `rotate(${c.r}deg)` : undefined,
                  boxShadow: "0 8px 18px -12px rgba(40,30,10,.45)",
                }}
              >
                {c.pin && <span className="absolute" style={{ top: -4, left: "50%", width: 8, height: 8, borderRadius: 99, background: c.pin, boxShadow: "0 2px 3px rgba(0,0,0,.3)" }} />}
                <div style={{ fontFamily: c.big ? display : sans, fontSize: c.big ? "clamp(10px, 1.9vw, 17px)" : 8.5, fontWeight: c.big ? 600 : 400, lineHeight: 1.25 }}>
                  {c.big ? `“${c.q}”` : c.q}
                </div>
                <div className="flex items-center gap-1.5" style={{ marginTop: 6, fontSize: 7, opacity: 0.7 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 99, background: c.big ? "#5b67ff" : "#d8cfbd" }} />
                  {c.n}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div
        className="absolute flex items-end justify-center"
        style={{ left: 0, right: 0, bottom: 0, height: "22%", background: "linear-gradient(transparent, #efe9dd 70%)", paddingBottom: "3%" }}
      >
        <span style={{ fontSize: 8.5, padding: "5px 12px", borderRadius: 999, background: "#fffaf0", border: "1px solid #d8cfbd" }}>Show more notes</span>
      </div>
    </div>
  );
}
