import type { PosterProps } from "../types";

const serif = "ui-serif, Georgia, 'Times New Roman', serif";
const sans = "var(--font-plex), system-ui, sans-serif";

const spines = [
  { h: 78, w: 5.2, bg: "#2E4A3B", fg: "#EFE4CF", t: "The salt year" },
  { h: 88, w: 6.4, bg: "#A4471F", fg: "#EFE4CF", t: "Small hours, long rooms" },
  { h: 70, w: 4.4, bg: "#2B1E16", fg: "#E6C9A0", t: "Field notes" },
  { h: 84, w: 5.8, bg: "#D9C7A4", fg: "#2B1E16", t: "A house of weather" },
  { h: 92, w: 7, bg: "#2E4A3B", fg: "#F2C98A", t: "What the river kept" },
  { h: 74, w: 4.8, bg: "#7A3A1C", fg: "#EFE4CF", t: "Letters to nobody" },
  { h: 82, w: 5.4, bg: "#EADBBE", fg: "#A4471F", t: "Orchard" },
  { h: 66, w: 4.2, bg: "#2B1E16", fg: "#EFE4CF", t: "Lantern" },
];

export default function FoxedPressPoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{
        background: "radial-gradient(circle at 18% 30%, #E6D6B8 0 6%, transparent 7%), radial-gradient(circle at 74% 14%, #E8D9BC 0 3%, transparent 4%), #EFE4CF",
        color: "#2B1E16",
        fontFamily: sans,
        containerType: "inline-size",
      }}
    >
      <div
        className="absolute inset-x-[4cqw] top-0 flex items-baseline justify-between py-[2.6cqw]"
        style={{ borderBottom: "1px solid #2B1E1640", fontSize: "1.55cqw" }}
      >
        <span style={{ fontFamily: serif, fontStyle: "italic", fontSize: "2.4cqw" }}>Foxed Press</span>
        <span className="flex gap-[2.6cqw]">
          <span>Catalogue</span>
          <span>Authors</span>
          <span>Excerpts</span>
          <span style={{ color: "#A4471F", textDecoration: "underline", textUnderlineOffset: "0.4em" }}>Subscribe</span>
        </span>
      </div>
      <div className="absolute left-[4cqw] top-[20%] w-[44%]">
        <p style={{ fontSize: "1.5cqw", color: "#A4471F" }}>Autumn list, eight new books</p>
        <h2 className="mt-[1.4cqw]" style={{ fontFamily: serif, fontWeight: 400, fontSize: "6cqw", lineHeight: 1, letterSpacing: "-0.01em" }}>
          Books with <em>slow</em> pages and long lives.
        </h2>
        <p className="mt-[2cqw]" style={{ fontSize: "1.65cqw", lineHeight: 1.5, maxWidth: "90%" }}>
          An independent literary press publishing fiction, essays and translated poetry, sewn and printed on paper that ages well.
        </p>
        <div className="mt-[2.4cqw] flex items-center gap-[2cqw]" style={{ fontSize: "1.6cqw" }}>
          <span className="px-[1.8cqw] py-[0.9cqw]" style={{ background: "#2E4A3B", color: "#EFE4CF" }}>
            Get the year&apos;s books
          </span>
          <span style={{ borderBottom: "1px solid #2B1E16" }}>Browse the catalogue</span>
        </div>
      </div>
      <div className="absolute bottom-[10%] right-[4cqw] top-[18%] flex w-[44%] items-end justify-center gap-[0.5cqw]">
        {spines.map((s) => (
          <div
            key={s.t}
            className="relative flex items-center justify-center"
            style={{
              height: `${s.h}%`,
              width: `${s.w}cqw`,
              background: s.bg,
              color: s.fg,
              boxShadow: "inset -0.4cqw 0 0 rgb(0 0 0 / 0.15), inset 0.2cqw 0 0 rgb(255 255 255 / 0.12)",
            }}
          >
            <span
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                fontFamily: serif,
                fontSize: "1.45cqw",
                whiteSpace: "nowrap",
              }}
            >
              {s.t}
            </span>
            <span className="absolute bottom-[3%] h-[0.25cqw] w-[60%]" style={{ background: s.fg, opacity: 0.6 }} />
          </div>
        ))}
        <div
          className="h-[66%] w-[6cqw] origin-bottom-left"
          style={{ background: "#A4471F", transform: "rotate(14deg) translateX(0.6cqw)", boxShadow: "inset -0.4cqw 0 0 rgb(0 0 0 / 0.18)" }}
        />
      </div>
      <div className="absolute bottom-[10%] right-[3cqw] h-[1cqw] w-[47%]" style={{ background: "#2B1E16" }} />
    </div>
  );
}
