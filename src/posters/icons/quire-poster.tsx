import type { ComponentType } from "react";
import type { PosterProps } from "../types";
import { QuireIcon } from "@/components/icons/icon";
import { getIconDef, quireIcons } from "@/components/icons/registry";
import type { IconDef } from "@/components/icons/core";

/**
 * Quire poster: a printed specimen card lying on warm stone, lit from the upper left.
 * Left half is the construction tile (24-unit grid, live area, keylines) with the bell
 * drawn large; the right half is a sample sheet of the family.
 * Palette: stone #E6DFD3, paper #FBF8F1, ink #1E1C19, vermilion keyline #D2462A.
 */
const SAMPLE = [
  "bezier", "artboard", "kerning", "color-picker",
  "motion-curve", "component", "cube", "prompt",
  "heart", "send", "lock", "calendar",
  "download", "palette", "settings", "sparkles",
];

function defOf(name: string): IconDef {
  return getIconDef(name) ?? quireIcons[0];
}

function QuirePoster({ className }: PosterProps) {
  const grid = Array.from({ length: 25 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <radialGradient id="qp-stone" cx="30%" cy="18%" r="95%">
          <stop offset="0" stopColor="#F1ECE3" />
          <stop offset=".55" stopColor="#E6DFD3" />
          <stop offset="1" stopColor="#CFC6B6" />
        </radialGradient>
        <linearGradient id="qp-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F3EEE4" />
        </linearGradient>
        <filter id="qp-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="qp-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .035 0" />
        </filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#qp-stone)" />
      <g transform="rotate(-3.5 800 520)">
        <rect x="300" y="250" width="1010" height="610" rx="10" fill="#3B3226" opacity=".32" filter="url(#qp-shadow)" transform="translate(26 34)" />
        <rect x="290" y="210" width="1020" height="620" rx="8" fill="url(#qp-paper)" />
        <rect x="290.5" y="210.5" width="1019" height="619" rx="7.5" fill="none" stroke="#000" strokeOpacity=".06" />
        {/* construction tile */}
        <g transform="translate(350 290)">
          <rect width="460" height="460" fill="#F6F1E7" />
          {grid.map((i) => (
            <g key={i} stroke="#1E1C19" strokeOpacity={i % 6 === 0 ? 0.14 : 0.06} strokeWidth="1">
              <line x1={(i * 460) / 24} y1="0" x2={(i * 460) / 24} y2="460" />
              <line x1="0" y1={(i * 460) / 24} x2="460" y2={(i * 460) / 24} />
            </g>
          ))}
          <rect x={(2 * 460) / 24} y={(2 * 460) / 24} width={(20 * 460) / 24} height={(20 * 460) / 24} fill="none" stroke="#D2462A" strokeOpacity=".55" strokeDasharray="6 6" />
          <circle cx="230" cy="230" r={(9 * 460) / 24} fill="none" stroke="#D2462A" strokeOpacity=".45" />
          <rect x={(3.5 * 460) / 24} y={(3.5 * 460) / 24} width={(17 * 460) / 24} height={(17 * 460) / 24} rx={(3 * 460) / 24} fill="none" stroke="#D2462A" strokeOpacity=".3" />
          <g color="#1E1C19">
            <QuireIcon def={defOf("bell")} size={460} />
          </g>
          <text x="0" y="500" fontFamily="system-ui, sans-serif" fontSize="22" fill="#6B645A">Bell, drawn on the 24 grid</text>
        </g>
        {/* sample sheet */}
        <g transform="translate(880 300)" color="#1E1C19">
          <text x="0" y="0" fontFamily="system-ui, sans-serif" fontSize="46" fontWeight="600" letterSpacing="-1.5" fill="#1E1C19">Quire</text>
          <text x="0" y="40" fontFamily="system-ui, sans-serif" fontSize="22" fill="#6B645A">{quireIcons.length} icons, outline &amp; solid</text>
          {SAMPLE.map((n, i) => (
            <QuireIcon
              key={n}
              def={defOf(n)}
              x={(i % 4) * 96}
              y={90 + Math.floor(i / 4) * 96}
              size={56}
              strokeWidth={1.5}
              variant={i === 5 || i === 8 || i === 13 ? "solid" : "outline"}
              color={i === 8 ? "#D2462A" : undefined}
            />
          ))}
        </g>
      </g>
      <rect width="1600" height="1000" filter="url(#qp-grain)" />
    </svg>
  );
}

export const iconPosters: Record<string, ComponentType<PosterProps>> = { "quire-icons": QuirePoster };
