import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card: white canvas, ink type and the DesignLike mark (same artwork as icon.svg). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#ffffff",
          color: "#16161a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="8" fill="#16161a" />
            <rect x="5.5" y="10" width="15" height="15" rx="4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.38" />
            <rect x="10" y="6" width="16" height="16" rx="4.5" fill="#fff" />
            <path d="M14 12h8M14 15.8h4.6" stroke="#16161a" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>{site.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1 }}>{site.tagline}</div>
          <div style={{ fontSize: 30, color: "#6e6e78", lineHeight: 1.4, maxWidth: 940 }}>{site.description}</div>
        </div>
        <div style={{ display: "flex", height: 2, background: "#ececef" }} />
      </div>
    ),
    size,
  );
}
