import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const display = "var(--font-bricolage), system-ui, sans-serif";

// 40 parcels; 26 funded (example figures)
const funded = new Set([0, 1, 2, 3, 4, 8, 9, 10, 11, 12, 16, 17, 18, 19, 24, 25, 26, 32, 33, 5, 13, 20, 27, 34, 6, 21]);

export default function CommonAcreNonprofitPoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#FBF8F1", color: "#3B2A1E", fontFamily: sans, containerType: "inline-size" }}
    >
      <div className="absolute inset-x-0 top-0 h-[42%]" style={{ background: "linear-gradient(180deg, #DCE8F0, #FBF8F1)" }} />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] py-[2.4cqw]" style={{ fontSize: "1.5cqw" }}>
        <span className="flex items-center gap-[0.8cqw]" style={{ fontFamily: display, fontWeight: 700, fontSize: "2.1cqw" }}>
          <span className="inline-block size-[1.6cqw] rounded-[0.3cqw]" style={{ background: "#7BA05B" }} />
          Common Acre
        </span>
        <span className="flex items-center gap-[2.2cqw]">
          <span>The land</span>
          <span>Where money goes</span>
          <span className="rounded-full px-[1.6cqw] py-[0.6cqw]" style={{ background: "#3B2A1E", color: "#FBF8F1" }}>
            Donate
          </span>
        </span>
      </div>
      <div className="absolute left-[4cqw] top-[22%] w-[42%]">
        <h2 style={{ fontFamily: display, fontWeight: 700, fontSize: "5.4cqw", lineHeight: 1, letterSpacing: "-0.03em" }}>
          Forty acres, held in common, for good.
        </h2>
        <p className="mt-[1.8cqw]" style={{ fontSize: "1.6cqw", lineHeight: 1.5 }}>
          Help a community land trust buy the farm at the edge of town and keep it growing food, not fences.
        </p>
        <div className="mt-[2.4cqw]">
          <div className="flex justify-between" style={{ fontSize: "1.4cqw" }}>
            <span style={{ fontWeight: 600 }}>26 of 40 acres funded</span>
            <span>Example figures</span>
          </div>
          <div className="mt-[0.8cqw] h-[1.2cqw] w-full overflow-hidden rounded-full" style={{ background: "#3B2A1E1A" }}>
            <div className="h-full rounded-full" style={{ width: "65%", background: "#7BA05B" }} />
          </div>
        </div>
        <div className="mt-[2.2cqw] flex gap-[1.2cqw]" style={{ fontSize: "1.5cqw" }}>
          <span className="rounded-full px-[1.8cqw] py-[0.85cqw]" style={{ background: "#F2C14E", fontWeight: 600 }}>
            Fund a quarter acre
          </span>
          <span className="rounded-full px-[1.8cqw] py-[0.85cqw]" style={{ border: "1px solid #3B2A1E55" }}>
            See the budget
          </span>
        </div>
      </div>
      <div
        className="absolute bottom-[8%] right-[4cqw] top-[20%] grid w-[46%] grid-cols-8 gap-[0.5cqw] rounded-[1cqw] p-[1.2cqw]"
        style={{ background: "#3B2A1E", transform: "perspective(60cqw) rotateX(14deg) rotateZ(-3deg)" }}
      >
        {Array.from({ length: 40 }, (_, i) => {
          const on = funded.has(i);
          const tone = on ? (i % 5 === 0 ? "#F2C14E" : i % 3 === 0 ? "#93B872" : "#7BA05B") : "#5A4434";
          return (
            <div
              key={i}
              className="rounded-[0.3cqw]"
              style={{
                background: on
                  ? `repeating-linear-gradient(${i % 2 ? 0 : 90}deg, ${tone} 0 0.6cqw, #00000014 0.6cqw 0.75cqw)`
                  : tone,
                outline: on ? "none" : "1px dashed #FBF8F133",
                outlineOffset: "-0.4cqw",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
