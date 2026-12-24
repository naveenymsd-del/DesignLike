import type { ComponentType } from "react";
import type { PosterProps } from "../types";
import { FontFaceStyle } from "@/features/fonts/font-face-style";
import { cssFamily, getFontFamily, type FontFamilyInfo } from "@/content/fonts";

/**
 * Font specimen posters. Each typeface is photographed in its own world and set in
 * itself: Ovra on a printed specimen sheet, Kestril sprayed onto an olive crate,
 * Tumla as a sticker on mint, Ledra lit on a departure board. 1600 x 1000 artboards.
 */

function fam(slug: string): FontFamilyInfo {
  return getFontFamily(slug)!;
}

function Grain({ id, opacity = 0.04 }: { id: string; opacity?: number }) {
  return (
    <filter id={id}>
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch" />
      <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0`} />
    </filter>
  );
}

/** Ovra: a specimen sheet on warm stone with its metric lines and a construction circle. */
function OvraPoster({ className }: PosterProps) {
  const f = fam("ovra");
  const ff = cssFamily(f);
  return (
    <>
      <FontFaceStyle family={f} />
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
        <defs>
          <radialGradient id="ov-stone" cx="28%" cy="16%" r="100%">
            <stop offset="0" stopColor="#F2EDE4" />
            <stop offset=".6" stopColor="#E2D9CA" />
            <stop offset="1" stopColor="#C9BEAB" />
          </radialGradient>
          <linearGradient id="ov-paper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FCF9F3" />
            <stop offset="1" stopColor="#EFE8DC" />
          </linearGradient>
          <filter id="ov-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <Grain id="ov-grain" />
        </defs>
        <rect width="1600" height="1000" fill="url(#ov-stone)" />
        <g transform="rotate(-2.5 800 500)">
          <rect x="250" y="200" width="1100" height="640" rx="6" fill="#3A3024" opacity=".3" filter="url(#ov-shadow)" transform="translate(28 36)" />
          <rect x="240" y="160" width="1120" height="660" rx="6" fill="url(#ov-paper)" />
          {/* metric lines: cap height, x-height, baseline */}
          {[
            { y: 268, label: "cap" },
            { y: 404, label: "x-height" },
            { y: 660, label: "baseline" },
          ].map((l) => (
            <g key={l.label}>
              <line x1="290" x2="1310" y1={l.y} y2={l.y} stroke={f.palette.muted} strokeOpacity=".55" strokeWidth="2" />
            </g>
          ))}
          <circle cx="842" cy="547" r="116" fill="none" stroke={f.palette.accent} strokeWidth="3" strokeDasharray="10 9" />
          <line x1="842" y1="410" x2="842" y2="690" stroke={f.palette.accent} strokeWidth="2" strokeOpacity=".7" />
          <text x="300" y="660" fontFamily={ff} fontWeight="700" fontSize="470" fill={f.palette.ink} letterSpacing="-6">
            Ao
          </text>
          <text x="1095" y="420" fontFamily={ff} fontWeight="700" fontSize="96" fill={f.palette.ink}>
            Ovra
          </text>
          <text x="1095" y="510" fontFamily={ff} fontWeight="400" fontSize="64" fill={f.palette.muted}>
            Regular
          </text>
          <text x="1095" y="590" fontFamily={ff} fontWeight="700" fontSize="64" fill={f.palette.muted}>
            Bold
          </text>
          <text x="300" y="770" fontFamily={ff} fontWeight="400" fontSize="64" fill={f.palette.accent}>
            0123456789 &amp; @
          </text>
        </g>
        <rect width="1600" height="1000" filter="url(#ov-grain)" />
      </svg>
    </>
  );
}

/** Kestril: stencilled onto an olive plank crate with an amber hazard band. */
function KestrilPoster({ className }: PosterProps) {
  const f = fam("kestril");
  const ff = cssFamily(f);
  return (
    <>
      <FontFaceStyle family={f} />
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
        <defs>
          <linearGradient id="ke-olive" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#56603F" />
            <stop offset=".55" stopColor="#3F4630" />
            <stop offset="1" stopColor="#2B301F" />
          </linearGradient>
          <filter id="ke-spray" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
          </filter>
          <pattern id="ke-hazard" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="80" height="80" fill="#2A2E1E" />
            <rect width="40" height="80" fill={f.palette.accent} />
          </pattern>
          <radialGradient id="ke-light" cx="25%" cy="10%" r="90%">
            <stop offset="0" stopColor="#fff" stopOpacity=".16" />
            <stop offset="1" stopColor="#000" stopOpacity=".28" />
          </radialGradient>
          <Grain id="ke-grain" opacity={0.07} />
        </defs>
        <rect width="1600" height="1000" fill="url(#ke-olive)" />
        {[200, 400, 600, 800].map((y) => (
          <g key={y}>
            <line x1="0" x2="1600" y1={y} y2={y} stroke="#20241A" strokeWidth="6" />
            <line x1="0" x2="1600" y1={y + 5} y2={y + 5} stroke="#6A7450" strokeOpacity=".35" strokeWidth="2" />
          </g>
        ))}
        <g filter="url(#ke-spray)">
          <text x="150" y="580" fontFamily={ff} fontWeight="700" fontSize="250" fill={f.palette.ink} fillOpacity=".93">
            CRATE 07
          </text>
          <text x="156" y="700" fontFamily={ff} fontWeight="400" fontSize="92" fill={f.palette.ink} fillOpacity=".8" letterSpacing="6">
            Kestril stencil
          </text>
        </g>
        <rect x="0" y="830" width="1600" height="90" fill="url(#ke-hazard)" opacity=".92" />
        <rect x="1240" y="90" width="210" height="210" rx="14" fill="none" stroke={f.palette.accent} strokeWidth="10" />
        <text x="1345" y="253" textAnchor="middle" fontFamily={ff} fontWeight="700" fontSize="160" fill={f.palette.accent}>
          K
        </text>
        <rect width="1600" height="1000" fill="url(#ke-light)" />
        <rect width="1600" height="1000" filter="url(#ke-grain)" />
      </svg>
    </>
  );
}

/** Tumla: a die-cut sticker on mint, with a soft contact shadow. */
function TumlaPoster({ className }: PosterProps) {
  const f = fam("tumla");
  const ff = cssFamily(f);
  return (
    <>
      <FontFaceStyle family={f} />
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
        <defs>
          <radialGradient id="tu-mint" cx="70%" cy="20%" r="100%">
            <stop offset="0" stopColor="#E2F1E6" />
            <stop offset=".6" stopColor={f.palette.bg} />
            <stop offset="1" stopColor="#B2CFBC" />
          </radialGradient>
          <linearGradient id="tu-sticker" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFBF2" />
            <stop offset="1" stopColor="#F3EADA" />
          </linearGradient>
          <filter id="tu-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <Grain id="tu-grain" opacity={0.03} />
        </defs>
        <rect width="1600" height="1000" fill="url(#tu-mint)" />
        <circle cx="1330" cy="210" r="120" fill={f.palette.accent} opacity=".9" />
        <circle cx="1330" cy="210" r="120" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="6" strokeDasharray="2 18" strokeLinecap="round" />
        <g transform="rotate(-4 760 520)">
          <rect x="250" y="300" width="1020" height="460" rx="230" fill="#24402F" opacity=".22" filter="url(#tu-shadow)" transform="translate(18 30)" />
          <rect x="240" y="270" width="1020" height="460" rx="230" fill="url(#tu-sticker)" />
          <rect x="262" y="292" width="976" height="416" rx="208" fill="none" stroke={f.palette.accent} strokeOpacity=".35" strokeWidth="4" strokeDasharray="1 16" strokeLinecap="round" />
          <text x="750" y="560" textAnchor="middle" fontFamily={ff} fontWeight="700" fontSize="250" fill={f.palette.accent}>
            Tumla
          </text>
          <text x="750" y="660" textAnchor="middle" fontFamily={ff} fontWeight="400" fontSize="76" fill={f.palette.ink}>
            soft serve, two scoops
          </text>
        </g>
        <text x="1330" y="245" textAnchor="middle" fontFamily={ff} fontWeight="700" fontSize="100" fill="#FFF7EA">
          Aa
        </text>
        <rect width="1600" height="1000" filter="url(#tu-grain)" />
      </svg>
    </>
  );
}

/** Ledra: lit amber on a departure board, unlit dots visible behind the glyphs. */
function LedraPoster({ className }: PosterProps) {
  const f = fam("ledra");
  const ff = cssFamily(f);
  const rows = [
    { t: "07:42", d: "HARBOUR", p: "4" },
    { t: "08:15", d: "NORTH QUAY", p: "2" },
    { t: "09:03", d: "LEDRA ST", p: "7" },
  ];
  return (
    <>
      <FontFaceStyle family={f} />
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
        <defs>
          <linearGradient id="le-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A2E2B" />
            <stop offset="1" stopColor="#151816" />
          </linearGradient>
          <linearGradient id="le-bezel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4A4F4B" />
            <stop offset=".08" stopColor="#262A27" />
            <stop offset="1" stopColor="#1B1E1C" />
          </linearGradient>
          <pattern id="le-dots" width="15.4" height="15.4" patternUnits="userSpaceOnUse">
            <circle cx="7.7" cy="7.7" r="4.6" fill={f.palette.muted} fillOpacity=".55" />
          </pattern>
          <filter id="le-glow" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="le-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
          <Grain id="le-grain" opacity={0.05} />
        </defs>
        <rect width="1600" height="1000" fill="url(#le-wall)" />
        <rect x="150" y="170" width="1300" height="690" rx="22" fill="#000" opacity=".6" filter="url(#le-shadow)" transform="translate(0 30)" />
        <rect x="140" y="150" width="1320" height="700" rx="22" fill="url(#le-bezel)" />
        <rect x="180" y="190" width="1240" height="620" rx="8" fill={f.palette.bg} />
        <rect x="180" y="190" width="1240" height="620" rx="8" fill="url(#le-dots)" />
        <g filter="url(#le-glow)" fontFamily={ff} fontWeight="700" fill={f.palette.ink}>
          <text x="220" y="300" fontSize="92" fill={f.palette.accent}>
            DEPARTURES
          </text>
          {rows.map((r, i) => (
            <g key={r.t} fontSize="104">
              <text x="220" y={450 + i * 130}>
                {r.t}
              </text>
              <text x="590" y={450 + i * 130}>
                {r.d}
              </text>
              <text x="1300" y={450 + i * 130}>
                {r.p}
              </text>
            </g>
          ))}
        </g>
        <rect x="180" y="190" width="1240" height="40" fill="#fff" opacity=".04" />
        <rect width="1600" height="1000" filter="url(#le-grain)" />
      </svg>
    </>
  );
}

export const fontPosters: Record<string, ComponentType<PosterProps>> = {
  "font-ovra": OvraPoster,
  "font-kestril": KestrilPoster,
  "font-tumla": TumlaPoster,
  "font-ledra": LedraPoster,
};
