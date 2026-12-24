import type { CSSProperties, ReactNode } from "react";
import type { PackId } from "@/content/motion/types";

/**
 * Art-directed specimens for each motion pack. Pure markup (no hooks), so the
 * same scene renders as a static poster on the server and as a live stage in
 * the motion lab. Everything is sized in container-query units (cqw), so a
 * specimen looks identical at 280 px and at 1200 px. Parts that animate carry
 * data-m="…"; see player.ts.
 *
 * Hex colours are deliberate here: each pack has its own designed palette.
 */

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const abs: CSSProperties = { position: "absolute" };

function Finish({ grain = 0.035, vignette = 0.18, dark = false }: { grain?: number; vignette?: number; dark?: boolean }) {
  return (
    <>
      <div aria-hidden style={{ ...abs, inset: 0, backgroundImage: GRAIN, opacity: dark ? grain * 1.6 : grain, mixBlendMode: dark ? "screen" : "multiply", pointerEvents: "none" }} />
      <div
        aria-hidden
        style={{ ...abs, inset: 0, pointerEvents: "none", background: `radial-gradient(120% 95% at 50% 42%, transparent 55%, rgba(${dark ? "0,0,0" : "40,28,18"},${vignette}) 100%)` }}
      />
    </>
  );
}

/* ------------------------------------------------------------ Arrivals */

function ArrivalsScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(120% 90% at 20% 8%, #FBF5EC 0%, #EDE4D6 46%, #D9CBB7 100%)" }}>
      {/* linen weave */}
      <div aria-hidden style={{ ...abs, inset: 0, opacity: 0.22, backgroundImage: "repeating-linear-gradient(0deg, rgba(120,96,70,0.12) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(120,96,70,0.10) 0 1px, transparent 1px 4px)" }} />
      {/* table horizon */}
      <div aria-hidden style={{ ...abs, left: 0, right: 0, top: "58%", bottom: 0, background: "linear-gradient(180deg, rgba(160,130,100,0.10), rgba(120,90,60,0.18))" }} />
      {/* out-of-focus sage cup, back left */}
      <div aria-hidden style={{ ...abs, left: "9%", top: "26%", width: "15cqw", height: "20cqw", borderRadius: "2cqw 2cqw 5cqw 5cqw", background: "linear-gradient(90deg, #6F8063 0%, #A3B391 38%, #8A9A7B 70%, #5E6D52 100%)", filter: "blur(0.7cqw)", opacity: 0.85 }} />
      <div aria-hidden style={{ ...abs, left: "8%", top: "44%", width: "17cqw", height: "3cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(42,34,29,0.28), transparent)", filter: "blur(0.6cqw)" }} />
      {/* contact shadow */}
      <div data-m="shadow" aria-hidden style={{ ...abs, left: "29%", top: "63%", width: "42cqw", height: "6cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(52,32,20,0.45), rgba(52,32,20,0.12) 60%, transparent)", filter: "blur(0.5cqw)" }} />
      {/* the tile */}
      <div
        data-m="subject"
        style={{
          ...abs,
          left: "33%",
          top: "21%",
          width: "34cqw",
          height: "34cqw",
          borderRadius: "3.4cqw",
          background: "linear-gradient(150deg, #DE7754 0%, #C25B3C 46%, #9C4127 100%)",
          boxShadow:
            "inset 0 0.45cqw 0 rgba(255,232,210,0.5), inset 0.4cqw 0 0.8cqw rgba(255,220,190,0.18), inset 0 -0.9cqw 1.4cqw rgba(70,22,8,0.38), 0 1.6cqw 2.4cqw -1cqw rgba(70,30,12,0.45)",
          overflow: "hidden",
        }}
      >
        <div aria-hidden style={{ ...abs, inset: 0, background: "radial-gradient(70% 55% at 26% 18%, rgba(255,244,228,0.55), transparent 60%)" }} />
        <div aria-hidden style={{ ...abs, left: "-20%", top: "-40%", width: "60%", height: "180%", transform: "rotate(28deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)" }} />
        <svg aria-hidden viewBox="0 0 40 40" style={{ ...abs, left: "13%", top: "13%", width: "9cqw", height: "9cqw" }}>
          <circle cx="20" cy="20" r="17" fill="none" stroke="#F6E3CF" strokeOpacity="0.85" strokeWidth="2" />
          <path d="M9 24c4-6 7-6 11 0s7 6 11 0" fill="none" stroke="#F6E3CF" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
          <path d="M11 17c3-4 6-4 9 0s6 4 9 0" fill="none" stroke="#F6E3CF" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div style={{ ...abs, left: "13%", bottom: "12%", color: "#FBEBDC", fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>
          <div style={{ fontSize: "8.5cqw" }}>No. 04</div>
          <div style={{ fontSize: "3cqw", opacity: 0.8, marginTop: "1cqw", letterSpacing: "0" }}>ember glaze</div>
        </div>
        <div aria-hidden style={{ ...abs, right: "11%", top: "12%", width: "4.2cqw", height: "4.2cqw", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #C3D0B4, #8A9A7B 60%, #66755A)", boxShadow: "0 0.3cqw 0.5cqw rgba(60,20,8,0.35)" }} />
      </div>
      <Finish />
    </div>
  );
}

/* ---------------------------------------------------------- Departures */

function DeparturesScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(75% 70% at 50% 26%, #3D3247 0%, #2A2331 48%, #17131C 100%)" }}>
      {/* counter */}
      <div aria-hidden style={{ ...abs, left: 0, right: 0, top: "62%", bottom: 0, background: "linear-gradient(180deg, #2F2737 0%, #221C29 60%, #1A1520 100%)", boxShadow: "inset 0 0.25cqw 0 rgba(217,211,224,0.18)" }} />
      {/* debossed slot where the tag sits */}
      <div aria-hidden style={{ ...abs, left: "27%", top: "66%", width: "46cqw", height: "4.6cqw", borderRadius: "2.4cqw", background: "#16121B", boxShadow: "inset 0 0.5cqw 0.8cqw rgba(0,0,0,0.6), 0 0.2cqw 0 rgba(217,211,224,0.12)" }} />
      <div data-m="shadow" aria-hidden style={{ ...abs, left: "25%", top: "60%", width: "50cqw", height: "7cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)", filter: "blur(0.6cqw)" }} />
      {/* the brass tag */}
      <div data-m="subject" style={{ ...abs, left: "22%", top: "22%", width: "56cqw", height: "38cqw" }}>
        <div
          style={{
            ...abs,
            inset: 0,
            clipPath: "polygon(12% 0, 100% 0, 100% 100%, 12% 100%, 0 78%, 0 22%)",
            borderRadius: "2cqw",
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px), linear-gradient(165deg, #F3DEAE 0%, #D8B878 30%, #C9A86A 52%, #9C7B40 100%)",
          }}
        >
          <div aria-hidden style={{ ...abs, inset: 0, background: "radial-gradient(60% 80% at 70% 10%, rgba(255,250,235,0.55), transparent 60%)" }} />
          <div aria-hidden style={{ ...abs, left: "-10%", top: "-60%", width: "30%", height: "220%", transform: "rotate(24deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)" }} />
          {/* eyelet */}
          <div aria-hidden style={{ ...abs, left: "6%", top: "41%", width: "6.4cqw", height: "6.4cqw", borderRadius: "50%", background: "#211B27", boxShadow: "0 0 0 1.1cqw #B8955A, 0 0 0 1.4cqw #7E6231, inset 0 0.4cqw 0.6cqw rgba(0,0,0,0.8)" }} />
          <div style={{ ...abs, left: "22%", top: "16%", right: "8%", color: "#4D3A18", fontFamily: "var(--font-display), ui-sans-serif", lineHeight: 1 }}>
            <div style={{ fontSize: "12cqw", fontWeight: 700, letterSpacing: "-0.04em", textShadow: "0 0.18cqw 0 rgba(255,244,214,0.6), 0 -0.1cqw 0 rgba(60,40,10,0.35)" }}>OSL</div>
            <div style={{ fontSize: "3.8cqw", fontWeight: 500, marginTop: "1.6cqw", opacity: 0.85 }}>Oslo, gate 4, seat 14A</div>
            <div aria-hidden style={{ marginTop: "2.6cqw", height: "0.35cqw", background: "rgba(77,58,24,0.35)" }} />
            <div style={{ fontSize: "3.4cqw", fontWeight: 500, marginTop: "1.6cqw", opacity: 0.7 }}>boarding 07:40</div>
          </div>
        </div>
      </div>
      <Finish dark vignette={0.4} />
    </div>
  );
}

/* --------------------------------------------------------------- Nudges */

function NudgesScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(95% 85% at 28% 18%, #EEF6F0 0%, #DCEAE1 52%, #C3D8CA 100%)" }}>
      {/* plaster texture */}
      <div aria-hidden style={{ ...abs, inset: 0, opacity: 0.5, backgroundImage: "radial-gradient(rgba(19,58,46,0.05) 0.6px, transparent 0.7px)", backgroundSize: "7px 7px" }} />
      {/* wall shadow under the badge */}
      <div aria-hidden style={{ ...abs, left: "36%", top: "24%", width: "34cqw", height: "34cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(19,58,46,0.28), transparent)", transform: "translate(1.8cqw, 2.6cqw)", filter: "blur(1.2cqw)" }} />
      {/* ring that leaves the badge */}
      <div data-m="ring" aria-hidden style={{ ...abs, left: "35%", top: "21%", width: "30cqw", height: "30cqw", borderRadius: "50%", border: "0.7cqw solid #F2622E", opacity: 0 }} />
      <div
        data-m="subject"
        style={{
          ...abs,
          left: "35%",
          top: "21%",
          width: "30cqw",
          height: "30cqw",
          borderRadius: "50%",
          background: "radial-gradient(circle at 34% 28%, #FF9A6E 0%, #F2622E 48%, #C2441A 100%)",
          boxShadow: "inset 0 0 0 1.3cqw #FFF8EE, inset 0 0 0 1.6cqw rgba(19,58,46,0.18), inset 0 -1.4cqw 2cqw rgba(110,30,6,0.35), 0 1.2cqw 2cqw -0.6cqw rgba(19,58,46,0.45)",
        }}
      >
        <div aria-hidden style={{ ...abs, inset: "8%", borderRadius: "50%", background: "radial-gradient(60% 45% at 35% 22%, rgba(255,255,255,0.55), transparent 70%)" }} />
        <svg aria-hidden viewBox="0 0 48 48" style={{ ...abs, left: "27%", top: "25%", width: "46%", height: "46%" }}>
          <path d="M24 7c-6.4 0-11 4.9-11 11.4v7.3c0 1.6-.6 3.1-1.6 4.3L9.6 32.3c-.8 1-.1 2.5 1.2 2.5h26.4c1.3 0 2-1.5 1.2-2.5L36.6 30c-1-1.2-1.6-2.7-1.6-4.3v-7.3C35 11.9 30.4 7 24 7z" fill="#FFF8EE" />
          <path d="M19.5 38.2a4.6 4.6 0 0 0 9 0" fill="none" stroke="#FFF8EE" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div
          style={{
            ...abs,
            right: "-3%",
            top: "-3%",
            minWidth: "10cqw",
            height: "10cqw",
            borderRadius: "5cqw",
            background: "linear-gradient(180deg, #1D4D3D, #133A2E)",
            color: "#FFF8EE",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-display), ui-sans-serif",
            fontWeight: 700,
            fontSize: "5.4cqw",
            boxShadow: "0 0 0 0.8cqw #DCEAE1, 0 0.6cqw 1cqw rgba(19,58,46,0.4)",
          }}
        >
          3
        </div>
      </div>
      <div style={{ ...abs, left: 0, right: 0, top: "68%", textAlign: "center", color: "#133A2E", fontFamily: "var(--font-display), ui-sans-serif", lineHeight: 1.15 }}>
        <div style={{ fontSize: "5.4cqw", fontWeight: 600, letterSpacing: "-0.03em" }}>3 letters waiting</div>
        <div style={{ fontSize: "3.6cqw", opacity: 0.7, marginTop: "0.8cqw" }}>the last one came at 09:12</div>
      </div>
      <Finish vignette={0.14} />
    </div>
  );
}

/* --------------------------------------------------------------- Inkset */

const INK_WORD = "Inkwell";

function InksetScene({ mask }: { mask: boolean }) {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(110% 90% at 30% 10%, #FAF7F0 0%, #F3EFE6 50%, #E6DFD0 100%)" }}>
      <div aria-hidden style={{ ...abs, inset: 0, opacity: 0.6, backgroundImage: "repeating-linear-gradient(90deg, transparent 0 8.2cqw, rgba(22,20,26,0.05) 8.2cqw calc(8.2cqw + 1px))" }} />
      <div style={{ ...abs, left: "9%", right: "9%", top: "11%", display: "flex", justifyContent: "space-between", color: "#7E776A", fontSize: "3.4cqw", fontFamily: "var(--font-sans), ui-sans-serif" }}>
        <span>No. 118</span>
        <span>Thursday edition</span>
      </div>
      <div aria-hidden style={{ ...abs, left: "9%", right: "9%", top: "19%", height: "0.3cqw", background: "#16141A", opacity: 0.85 }} />
      <div aria-hidden style={{ ...abs, left: "9%", right: "9%", top: "20.4%", height: "0.15cqw", background: "#16141A", opacity: 0.5 }} />
      <div style={{ ...abs, left: 0, right: 0, top: "29%", textAlign: "center" }}>
        <div
          data-m="subject"
          role="img"
          aria-label={INK_WORD}
          style={{
            display: "inline-block",
            fontFamily: "var(--font-display), ui-sans-serif",
            fontWeight: 700,
            fontSize: "19cqw",
            lineHeight: 1.08,
            letterSpacing: "-0.035em",
            color: "#16141A",
            textShadow: "0 0 0.12cqw rgba(22,20,26,0.45)",
            whiteSpace: "nowrap",
          }}
        >
          {INK_WORD.split("").map((ch, i) => (
            <span key={i} aria-hidden style={{ display: "inline-block", overflow: mask ? "hidden" : "visible", verticalAlign: "top", paddingBottom: mask ? "0.06em" : 0 }}>
              <span data-m="item" style={{ display: "inline-block" }}>
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div data-m="accent" aria-hidden style={{ ...abs, left: "24%", width: "52cqw", top: "62%", height: "1.3cqw", borderRadius: "1cqw", background: "linear-gradient(90deg, #D23B2A, #E0503D 60%, #C2321F)", boxShadow: "0 0.2cqw 0.4cqw rgba(210,59,42,0.25)" }} />
      <div style={{ ...abs, left: 0, right: 0, top: "70%", textAlign: "center", color: "#4A453D", fontSize: "4cqw", fontFamily: "var(--font-sans), ui-sans-serif", fontStyle: "italic" }}>a weekly on type, ink and paper</div>
      <Finish grain={0.05} vignette={0.12} />
    </div>
  );
}

/* -------------------------------------------------------- Scene changes */

function PageLines({ color, widths }: { color: string; widths: number[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.1cqw" }}>
      {widths.map((w, i) => (
        <div key={i} style={{ height: "1cqw", width: `${w}%`, borderRadius: "1cqw", background: color }} />
      ))}
    </div>
  );
}

function SceneChangesScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "linear-gradient(180deg, #E8E9EB 0%, #D9DADC 58%, #C6C7CA 100%)" }}>
      <div aria-hidden style={{ ...abs, left: "12%", right: "12%", top: "80%", height: "7cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(43,45,49,0.38), transparent)", filter: "blur(1cqw)" }} />
      <div style={{ ...abs, left: "14%", top: "12%", width: "72cqw", height: "50cqw", borderRadius: "1.8cqw", background: "#F5F4F0", boxShadow: "0 0 0 0.2cqw rgba(43,45,49,0.08), 0 2.4cqw 4cqw -1.6cqw rgba(43,45,49,0.45)", overflow: "hidden" }}>
        {/* chrome */}
        <div style={{ height: "6.4cqw", display: "flex", alignItems: "center", gap: "1cqw", padding: "0 2cqw", borderBottom: "0.2cqw solid #E4E2DC", background: "linear-gradient(180deg, #FBFAF7, #F1EFEA)" }}>
          {["#2B2D31", "#8C8E93", "#C9CACD"].map((c) => (
            <span key={c} aria-hidden style={{ width: "1.4cqw", height: "1.4cqw", borderRadius: "50%", background: c }} />
          ))}
          <span style={{ marginLeft: "3cqw", flex: 1, height: "3.4cqw", borderRadius: "2cqw", background: "#E7E5DF", color: "#5C5E63", fontSize: "2.6cqw", display: "flex", alignItems: "center", paddingLeft: "1.6cqw", fontFamily: "var(--font-sans), ui-sans-serif" }}>
            lumen.studio/journal
          </span>
        </div>
        <div style={{ position: "relative", height: "calc(100% - 6.4cqw)", overflow: "hidden", background: "#2B2D31" }}>
          {/* outgoing page */}
          <div data-m="outgoing" style={{ ...abs, inset: 0, background: "#F5F4F0", padding: "3cqw" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "2.4cqw", height: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "2cqw" }}>
                <div style={{ color: "#2B2D31", fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 700, fontSize: "6cqw", letterSpacing: "-0.04em", lineHeight: 0.95 }}>Spring issue</div>
                <PageLines color="#D7D4CC" widths={[100, 92, 70]} />
                <span style={{ marginTop: "auto", alignSelf: "flex-start", padding: "1cqw 2cqw", borderRadius: "3cqw", background: "#2B2D31", color: "#F5F4F0", fontSize: "2.6cqw", fontFamily: "var(--font-sans), ui-sans-serif" }}>Read the journal</span>
              </div>
              <div style={{ borderRadius: "1.2cqw", background: "radial-gradient(80% 70% at 30% 30%, #EBC46E, #D9A441 55%, #B07F22)", boxShadow: "inset 0 -2cqw 3cqw rgba(90,60,10,0.3)" }} />
            </div>
          </div>
          {/* incoming page */}
          <div data-m="incoming" style={{ ...abs, inset: 0, background: "#2B2D31", padding: "3cqw", color: "#F5F4F0" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 700, fontSize: "6cqw", letterSpacing: "-0.04em", lineHeight: 0.95 }}>Journal</div>
              <div style={{ fontSize: "2.6cqw", color: "#D9A441", fontFamily: "var(--font-sans), ui-sans-serif" }}>12 entries</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.6cqw", marginTop: "2.6cqw" }}>
              {["#D9A441", "#8C8E93", "#5C5E63"].map((c, i) => (
                <div key={c} style={{ display: "flex", flexDirection: "column", gap: "1.2cqw" }}>
                  <div style={{ height: "14cqw", borderRadius: "1cqw", background: i === 0 ? "radial-gradient(80% 70% at 30% 30%, #EBC46E, #D9A441 55%, #B07F22)" : `linear-gradient(160deg, ${c}, #3A3C41)` }} />
                  <PageLines color="rgba(245,244,240,0.28)" widths={[90, 64]} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Finish vignette={0.12} />
    </div>
  );
}

/* ------------------------------------------------------------- Cascades */

const INGREDIENTS: Array<[string, string]> = [
  ["Parsley", "a handful"],
  ["Capers", "1 tbsp"],
  ["Anchovies", "3 fillets"],
  ["Lemon zest", "half"],
  ["Olive oil", "120 ml"],
];

function CascadesScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(100% 85% at 72% 0%, #FCF2D2 0%, #F5E6B8 52%, #E6CF92 100%)" }}>
      <div aria-hidden style={{ ...abs, left: "20%", top: "14%", width: "60cqw", height: "62cqw", borderRadius: "1.4cqw", background: "rgba(80,60,20,0.28)", filter: "blur(2cqw)", transform: "translate(1.4cqw, 2.2cqw) rotate(-2deg)" }} />
      <div style={{ ...abs, left: "20%", top: "9%", width: "60cqw", height: "60cqw", borderRadius: "1.2cqw", background: "linear-gradient(170deg, #FFFDF6 0%, #FFFBF0 60%, #F6EEDA 100%)", transform: "rotate(-2deg)", padding: "4.4cqw 5cqw", boxShadow: "inset 0 0 0 0.2cqw rgba(47,58,31,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1.6cqw" }}>
          <span aria-hidden style={{ width: "2.4cqw", height: "2.4cqw", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FF8A65, #E4572E 60%, #B53A18)" }} />
          <span style={{ color: "#2F3A1F", fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 700, fontSize: "6.2cqw", letterSpacing: "-0.04em" }}>Salsa verde</span>
        </div>
        <div style={{ color: "#6B7357", fontSize: "3cqw", marginTop: "0.6cqw", marginLeft: "4cqw", fontFamily: "var(--font-sans), ui-sans-serif" }}>serves four, ten minutes</div>
        <ul style={{ listStyle: "none", margin: "3cqw 0 0", padding: 0 }}>
          {INGREDIENTS.map(([name, qty]) => (
            <li
              key={name}
              data-m="item"
              style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "2cqw", padding: "1.7cqw 0", borderBottom: "0.25cqw dotted rgba(47,58,31,0.25)", fontFamily: "var(--font-sans), ui-sans-serif" }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "1.6cqw", color: "#2F3A1F", fontSize: "3.4cqw", fontWeight: 500, whiteSpace: "nowrap" }}>
                <span aria-hidden style={{ width: "1.3cqw", height: "1.3cqw", borderRadius: "50%", background: "#E4572E" }} />
                {name}
              </span>
              <span style={{ color: "#6B7357", fontSize: "3cqw", whiteSpace: "nowrap" }}>{qty}</span>
            </li>
          ))}
        </ul>
      </div>
      <Finish vignette={0.14} />
    </div>
  );
}

/* ---------------------------------------------------------------- Touch */

function TouchScene() {
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(95% 85% at 24% 14%, #F4EFE6 0%, #E6DFD3 50%, #CFC5B4 100%)" }}>
      <div aria-hidden style={{ ...abs, inset: 0, opacity: 0.55, backgroundImage: "radial-gradient(rgba(90,70,50,0.10) 0.8px, transparent 1px), radial-gradient(rgba(255,255,255,0.5) 0.6px, transparent 0.8px)", backgroundSize: "9px 9px, 13px 13px", backgroundPosition: "0 0, 4px 6px" }} />
      {/* recessed well */}
      <div aria-hidden style={{ ...abs, left: "21%", top: "33%", width: "58cqw", height: "24cqw", borderRadius: "12cqw", background: "linear-gradient(180deg, #CFC5B4, #DDD5C7)", boxShadow: "inset 0 0.9cqw 1.6cqw rgba(70,55,35,0.35), inset 0 -0.3cqw 0 rgba(255,255,255,0.6)" }} />
      <div data-m="shadow" aria-hidden style={{ ...abs, left: "25%", top: "45%", width: "50cqw", height: "10cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(18,40,38,0.55), rgba(18,40,38,0.15) 65%, transparent)", filter: "blur(0.8cqw)" }} />
      <div
        data-m="subject"
        style={{
          ...abs,
          left: "25%",
          top: "35%",
          width: "50cqw",
          height: "16.5cqw",
          borderRadius: "9cqw",
          background: "linear-gradient(180deg, #34958F 0%, #1F6F6B 52%, #185E5A 100%)",
          boxShadow: "inset 0 0.45cqw 0 rgba(220,255,250,0.35), inset 0 -0.6cqw 1cqw rgba(0,30,28,0.35), 0 1.3cqw 0 #114A47, 0 1.5cqw 0.4cqw rgba(17,74,71,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "2cqw",
          color: "#F4EFE6",
          fontFamily: "var(--font-display), ui-sans-serif",
          fontWeight: 600,
          fontSize: "5.6cqw",
          letterSpacing: "-0.02em",
        }}
      >
        <div aria-hidden style={{ ...abs, left: "8%", right: "8%", top: "10%", height: "38%", borderRadius: "9cqw", background: "linear-gradient(180deg, rgba(255,255,255,0.22), transparent)" }} />
        <span aria-hidden style={{ width: "2.2cqw", height: "2.2cqw", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFB199, #E8735A 60%, #B94E36)", boxShadow: "0 0 1.2cqw rgba(232,115,90,0.6)" }} />
        <span style={{ position: "relative" }}>Stamp it</span>
      </div>
      <div style={{ ...abs, left: 0, right: 0, top: "70%", textAlign: "center", color: "#5B5244", fontSize: "3.6cqw", fontFamily: "var(--font-sans), ui-sans-serif" }}>enamel key, 4 mm travel</div>
      <Finish vignette={0.16} />
    </div>
  );
}

/* --------------------------------------------------------- Scroll lines */

function ScrollLinesScene({ interactive }: { interactive: boolean }) {
  const line = (w: number, key: string | number) => <div key={key} style={{ height: "1.1cqw", width: `${w}%`, borderRadius: "1cqw", background: "rgba(111,90,67,0.28)" }} />;
  return (
    <div style={{ ...abs, inset: 0, background: "radial-gradient(70% 70% at 82% 8%, #5A3F1F 0%, #2C241C 45%, #1E1A16 100%)" }}>
      <div aria-hidden style={{ ...abs, right: "6%", top: "4%", width: "26cqw", height: "26cqw", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(233,162,59,0.45), transparent)", filter: "blur(1.5cqw)" }} />
      <div style={{ ...abs, left: "20%", top: "7%", width: "60cqw", height: "64cqw", borderRadius: "2cqw", background: "#F1E8D8", boxShadow: "0 2cqw 4cqw -1cqw rgba(0,0,0,0.6), 0 0 0 0.25cqw rgba(233,162,59,0.25)", overflow: "hidden" }}>
        <div
          data-scroller
          tabIndex={interactive ? 0 : undefined}
          aria-label={interactive ? "Scrollable article preview" : undefined}
          role={interactive ? "region" : undefined}
          style={{ ...abs, inset: 0, overflowY: interactive ? "auto" : "hidden", overscrollBehavior: "contain", scrollbarWidth: "none" }}
        >
          <div style={{ position: "sticky", top: 0, zIndex: 2, background: "rgba(241,232,216,0.94)", borderBottom: "0.2cqw solid rgba(111,90,67,0.18)" }}>
            <div data-m="progress" aria-hidden style={{ height: "0.9cqw", background: "linear-gradient(90deg, #E9A23B, #F2BD62)", transformOrigin: "0 50%", transform: "scaleX(0.36)" }} />
            <div data-m="header" style={{ padding: "2.2cqw 4cqw 2cqw", color: "#1E1A16", fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 700, fontSize: "5.4cqw", letterSpacing: "-0.01em", lineHeight: 1 }}>
              The lamp room
            </div>
          </div>
          <div style={{ padding: "3cqw 4cqw 6cqw", display: "flex", flexDirection: "column", gap: "3cqw" }}>
            <div data-m="subject" style={{ position: "relative", height: "30cqw", borderRadius: "1cqw", overflow: "hidden", background: "#E9A23B" }}>
              <div data-m="back" aria-hidden style={{ ...abs, left: 0, right: 0, top: "-20%", bottom: "-20%", background: "radial-gradient(40% 40% at 70% 34%, #FFE2A6 0%, #F2BD62 30%, transparent 60%), linear-gradient(180deg, #F6C778 0%, #E9A23B 45%, #B06A1E 100%)" }} />
              <svg data-m="front" aria-hidden viewBox="0 0 200 100" preserveAspectRatio="none" style={{ ...abs, left: 0, right: 0, bottom: "-25%", width: "100%", height: "80%" }}>
                <path d="M0 60 C 30 40, 55 52, 80 44 S 130 30, 160 46 S 190 50, 200 44 L200 100 L0 100Z" fill="#6F5A43" />
                <path d="M0 76 C 40 60, 70 72, 110 62 S 170 58, 200 68 L200 100 L0 100Z" fill="#3A2E22" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.4cqw" }}>{[100, 96, 88, 94, 60].map((w, i) => line(w, i))}</div>
            {["Wick", "Oil", "Glass", "Flame"].map((t, i) => (
              <div key={t} data-m="item" style={{ display: "flex", alignItems: "center", gap: "2.4cqw", padding: "2.4cqw", borderRadius: "1.2cqw", background: "#E8DCC6", boxShadow: "inset 0 0 0 0.2cqw rgba(111,90,67,0.12)" }}>
                <span style={{ width: "7cqw", height: "7cqw", borderRadius: "1cqw", display: "grid", placeItems: "center", background: "#1E1A16", color: "#E9A23B", fontFamily: "var(--font-display), ui-sans-serif", fontWeight: 700, fontSize: "3.6cqw" }}>{i + 1}</span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", color: "#1E1A16", fontSize: "3.6cqw", fontWeight: 600, fontFamily: "var(--font-sans), ui-sans-serif" }}>{t}</span>
                  <span style={{ display: "block", marginTop: "1cqw" }}>{line(70, "l")}</span>
                </span>
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.4cqw" }}>{[100, 90, 76].map((w, i) => line(w, i))}</div>
          </div>
        </div>
      </div>
      <Finish dark vignette={0.45} />
    </div>
  );
}

/* --------------------------------------------------------------- export */

export function SpecimenScene({ pack, maskItems = false, interactive = false }: { pack: PackId; maskItems?: boolean; interactive?: boolean }): ReactNode {
  switch (pack) {
    case "arrivals":
      return <ArrivalsScene />;
    case "departures":
      return <DeparturesScene />;
    case "nudges":
      return <NudgesScene />;
    case "inkset":
      return <InksetScene mask={maskItems} />;
    case "scene-changes":
      return <SceneChangesScene />;
    case "cascades":
      return <CascadesScene />;
    case "touch":
      return <TouchScene />;
    case "scroll-lines":
      return <ScrollLinesScene interactive={interactive} />;
  }
}

/** A specimen frame: 4:3, sized in container units so the art scales with its box. */
export function Specimen({
  pack,
  maskItems,
  interactive,
  className,
  label,
}: {
  pack: PackId;
  maskItems?: boolean;
  interactive?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <div className={className} style={{ position: "relative", aspectRatio: "4 / 3", overflow: "hidden", containerType: "inline-size", isolation: "isolate" }} aria-label={label} role={label ? "img" : undefined}>
      <SpecimenScene pack={pack} maskItems={maskItems} interactive={interactive} />
    </div>
  );
}
