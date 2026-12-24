import type { ComponentType } from "react";
import type { PosterProps } from "../types";

/**
 * Abstract DesignLike-made cards for attributed external references.
 * They show the site's name and domain only; the patterns are ours and never imitate the referenced site.
 */
const palettes = [
  { bg: "#141620", ink: "#e9ebff", accent: "#6f7bff" },
  { bg: "#f4f1ea", ink: "#141620", accent: "#c8166a" },
  { bg: "#0f2a2a", ink: "#e6f2ee", accent: "#4fd1a5" },
  { bg: "#e4e7ff", ink: "#141620", accent: "#2433ff" },
  { bg: "#1d1426", ink: "#f2e9ff", accent: "#ff8a5c" },
  { bg: "#fbf6e4", ink: "#2a2414", accent: "#d39a00" },
  { bg: "#eef0f3", ink: "#141620", accent: "#0b7a52" },
  { bg: "#20160f", ink: "#f6eadf", accent: "#f2a65a" },
];

function Pattern({ variant, color }: { variant: number; color: string }) {
  switch (variant) {
    case 0:
      return <g>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="320" cy="70" r={16 + i * 16} fill="none" stroke={color} strokeOpacity={0.7 - i * 0.12} />)}</g>;
    case 1:
      return <g>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={250 + i * 14} y="24" width="6" height={40 + ((i * 37) % 70)} fill={color} opacity="0.8" />)}</g>;
    case 2:
      return <g>{Array.from({ length: 36 }, (_, i) => <circle key={i} cx={262 + (i % 6) * 20} cy={26 + Math.floor(i / 6) * 20} r={i % 7 === 0 ? 4 : 1.8} fill={color} />)}</g>;
    case 3:
      return <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={260 + i * 18} y={20 + i * 18} width="80" height="60" rx="8" fill="none" stroke={color} strokeWidth="1.4" />)}</g>;
    case 4:
      return <g>{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M240,${30 + i * 16} C290,${10 + i * 16} 330,${60 + i * 16} 390,${30 + i * 16}`} fill="none" stroke={color} strokeOpacity={0.4 + i * 0.08} />)}</g>;
    case 5:
      return <g>{Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => <rect key={`${r}-${c}`} x={256 + c * 16} y={24 + r * 16} width="10" height="10" fill={color} opacity={(r + c) % 3 === 0 ? 0.9 : 0.2} />))}</g>;
    case 6:
      return <g><polygon points="320,20 380,120 260,120" fill="none" stroke={color} strokeWidth="1.5" /><polygon points="320,50 356,110 284,110" fill={color} opacity="0.3" /></g>;
    default:
      return <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="250" y={26 + i * 16} width={30 + ((i * 53) % 110)} height="8" rx="4" fill={color} opacity={0.3 + i * 0.1} />)}</g>;
  }
}

function ExternalCard({ className, name, domain, variant }: PosterProps & { name: string; domain: string; variant: number }) {
  const p = palettes[variant % palettes.length];
  return (
    <div className={className} aria-hidden style={{ background: p.bg, overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <Pattern variant={variant} color={p.accent} />
        <rect x="24" y="26" width="104" height="20" rx="10" fill="none" stroke={p.ink} strokeOpacity="0.4" />
        <text x="76" y="39.5" textAnchor="middle" fontSize="8" fill={p.ink} style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          External reference
        </text>
        <text x="24" y="214" fontSize={name.length > 12 ? 34 : 42} fontWeight="700" fill={p.ink} letterSpacing="-1" style={{ fontFamily: "var(--font-bricolage), sans-serif" }}>
          {name}
        </text>
        <line x1="24" x2="376" y1="238" y2="238" stroke={p.ink} strokeOpacity="0.25" />
        <text x="24" y="262" fontSize="10" fill={p.ink} opacity="0.75" style={{ fontFamily: "var(--font-plex), sans-serif" }}>
          {domain}
        </text>
        <circle cx="370" cy="258" r="5" fill={p.accent} />
      </svg>
    </div>
  );
}

function RecentDesignCard(p: PosterProps) {
  return <ExternalCard {...p} name="Recent Design" domain="recent.design" variant={0} />;
}
function CuratedDesignCard(p: PosterProps) {
  return <ExternalCard {...p} name="Curated Design" domain="curated.design" variant={1} />;
}
function LayersCard(p: PosterProps) {
  return <ExternalCard {...p} name="Layers" domain="getlayers.ai" variant={2} />;
}
function MotionSitesCard(p: PosterProps) {
  return <ExternalCard {...p} name="Motion Sites" domain="motionsites.ai/backgrounds" variant={3} />;
}
function ThreeUiCard(p: PosterProps) {
  return <ExternalCard {...p} name="ThreeUI" domain="threeui.com" variant={4} />;
}
function AsciiMagicCard(p: PosterProps) {
  return <ExternalCard {...p} name="ASCII Magic" domain="ascii-magic.com/ascii" variant={5} />;
}
function OriginKitCard(p: PosterProps) {
  return <ExternalCard {...p} name="OriginKit" domain="originkit.dev" variant={6} />;
}
function ComponentryCard(p: PosterProps) {
  return <ExternalCard {...p} name="Componentry" domain="componentry.dev" variant={7} />;
}

export const externalCardPosters: Record<string, ComponentType<PosterProps>> = {
  "insp-recent-design": RecentDesignCard,
  "insp-curated-design": CuratedDesignCard,
  "insp-getlayers": LayersCard,
  "insp-motionsites-backgrounds": MotionSitesCard,
  "insp-threeui": ThreeUiCard,
  "insp-ascii-magic": AsciiMagicCard,
  "insp-originkit": OriginKitCard,
  "insp-componentry": ComponentryCard,
};
