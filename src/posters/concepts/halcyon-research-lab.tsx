import type { PosterProps } from "../types";

const display = "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

const N = 12;
// Deterministic attention-like weights: strong diagonal plus a few heads attending far back.
function weight(r: number, c: number) {
  if (c > r) return 0;
  const diag = Math.exp(-Math.abs(r - c) * 0.8);
  const head = c === 0 ? 0.55 : c === 3 && r > 5 ? 0.7 : 0;
  return Math.min(1, diag + head * 0.8);
}
function color(w: number) {
  // interpolate violet #5B3DF5 -> amber #FFB84D, fading to paper at 0
  const r = Math.round(91 + (255 - 91) * w);
  const g = Math.round(61 + (184 - 61) * w);
  const b = Math.round(245 + (77 - 245) * w);
  return `rgb(${r} ${g} ${b} / ${0.12 + w * 0.88})`;
}

export default function HalcyonResearchLabPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#F7F7F4", color: "#1A1C1E", containerType: "inline-size", fontFamily: body }}
    >
      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b px-[4cqw] py-[2.4cqw]" style={{ fontSize: "1.45cqw", borderColor: "#1A1C1E22" }}>
        <span className="flex items-center gap-[1cqw]" style={{ fontFamily: display, fontWeight: 600, fontSize: "2.2cqw" }}>
          <span className="inline-block size-[1.6cqw]" style={{ background: "#5B3DF5" }} />
          Halcyon
        </span>
        <span className="flex gap-[3cqw] opacity-80">
          <span>Research</span>
          <span>Notebooks</span>
          <span>Team</span>
          <span>Careers</span>
        </span>
      </div>

      {/* Headline */}
      <div className="absolute left-[4cqw] top-[13cqw] w-[44%]">
        <p style={{ fontFamily: display, fontWeight: 500, fontSize: "4.2cqw", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
          Reading the inside of language models, one circuit at a time.
        </p>
        <p className="mt-[2cqw] w-[88%]" style={{ fontSize: "1.45cqw", lineHeight: 1.55, color: "#1A1C1Ecc" }}>
          An independent interpretability lab. We publish methods, code and every negative result.
        </p>
      </div>

      {/* Attention matrix */}
      <div className="absolute right-[4cqw] top-[13cqw] w-[38%]">
        <div className="grid gap-[0.25cqw]" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>
          {Array.from({ length: N * N }, (_, i) => {
            const r = Math.floor(i / N);
            const c = i % N;
            return <span key={i} className="aspect-square" style={{ background: color(weight(r, c)) }} />;
          })}
        </div>
        <div className="mt-[1cqw] flex justify-between" style={{ fontSize: "1.15cqw", color: "#1A1C1E99" }}>
          <span>Layer 9, head 4</span>
          <span>query × key</span>
        </div>
      </div>

      {/* Paper list */}
      <div className="absolute bottom-[3cqw] left-[4cqw] w-[48%]" style={{ fontSize: "1.3cqw" }}>
        {[
          ["Sparse features in mid-layer MLPs", "Preprint, Nov 2026"],
          ["Tracing induction heads across scale", "Notebook, Oct 2026"],
        ].map(([t, m]) => (
          <div key={t} className="flex items-baseline justify-between border-t py-[0.8cqw]" style={{ borderColor: "#1A1C1E22" }}>
            <span>{t}</span>
            <span style={{ color: "#5B3DF5" }}>{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
