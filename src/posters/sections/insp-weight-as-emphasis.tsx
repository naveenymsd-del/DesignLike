import type { PosterProps } from "../types";

const words = ["Say", "it", "a", "little", "louder", "each", "time"];
const weights = [200, 300, 400, 500, 650, 750, 800];

export default function WeightAsEmphasisPoster({ className }: PosterProps) {
  return (
    <div
      className={className}
      aria-hidden
      style={{ background: "#f6f4ef", overflow: "hidden", containerType: "inline-size", display: "flex", flexDirection: "column", justifyContent: "center", padding: "8%" }}
    >
      <div
        style={{
          fontFamily: "var(--font-bricolage), sans-serif",
          color: "#18171f",
          lineHeight: 0.98,
          letterSpacing: "-0.02em",
          display: "flex",
          flexWrap: "wrap",
          columnGap: "0.25em",
          fontSize: "11cqw",
        }}
      >
        {words.map((w, i) => (
          <span key={w} style={{ fontWeight: weights[i], color: i === words.length - 1 ? "#c8166a" : undefined }}>
            {w}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "3%", marginTop: "8%", height: "22%" }}>
        {weights.map((w, i) => (
          <div key={w} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
            <div
              style={{
                width: "100%",
                height: `${18 + i * 13}%`,
                background: i === weights.length - 1 ? "#c8166a" : "#18171f",
                opacity: 0.25 + i * 0.1,
                borderRadius: 2,
              }}
            />
            <span style={{ fontFamily: "var(--font-plex), sans-serif", fontSize: 9, color: "#5c5a66" }}>{w}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
