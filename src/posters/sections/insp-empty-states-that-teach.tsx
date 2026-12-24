import type { PosterProps } from "../types";

const sans = { fontFamily: "var(--font-plex), sans-serif" };
const display = { fontFamily: "var(--font-bricolage), sans-serif" };

const states = [
  { title: "No projects yet", action: "Create a project", glyph: "folder" },
  { title: "Nothing matches", action: "Clear filters", glyph: "search" },
  { title: "Inbox is clear", action: "Invite a teammate", glyph: "check" },
] as const;

function Glyph({ kind }: { kind: (typeof states)[number]["glyph"] }) {
  const common = { fill: "none", stroke: "#2433ff", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "folder") return <path d="M-14,-8 h10 l4,4 h14 v16 h-28 z M0,0 v8 M-4,4 h8" {...common} />;
  if (kind === "search")
    return (
      <g {...common}>
        <circle cx="-3" cy="-3" r="9" />
        <path d="M4,4 L12,12 M-7,-3 h8" />
      </g>
    );
  return (
    <g {...common}>
      <rect x="-14" y="-10" width="28" height="22" rx="3" />
      <path d="M-6,1 l4,4 l8,-9" />
    </g>
  );
}

export default function EmptyStatesThatTeachPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#e8ebf0", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {states.map((s, i) => {
          const x = 16 + i * 126;
          const y = i === 1 ? 46 : 70;
          return (
            <g key={s.title} transform={`translate(${x} ${y})`}>
              <rect width="116" height="170" rx="10" fill="#ffffff" stroke="#d9dde5" />
              <rect x="10" y="12" width="96" height="74" rx="6" fill="#f4f6f9" stroke="#c7ccd6" strokeDasharray="3 3" />
              <circle cx="58" cy="49" r="22" fill="#e4e7ff" />
              <g transform="translate(58 49)">
                <Glyph kind={s.glyph} />
              </g>
              <text x="58" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#141620" style={display}>
                {s.title}
              </text>
              <rect x="22" y="114" width="72" height="3.5" rx="1.75" fill="#c7ccd6" />
              <rect x="30" y="121" width="56" height="3.5" rx="1.75" fill="#c7ccd6" />
              <rect x="14" y="136" width="88" height="22" rx="6" fill="#2433ff" />
              <text x="58" y="150.5" textAnchor="middle" fontSize="7.5" fill="#ffffff" style={sans}>
                {s.action}
              </text>
            </g>
          );
        })}
        <text x="16" y="282" fontSize="9" fill="#565c6e" style={sans}>
          Every empty state names the next step
        </text>
      </svg>
    </div>
  );
}
