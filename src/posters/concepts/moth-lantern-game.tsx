import type { PosterProps } from "../types";

const sans = "var(--font-plex), system-ui, sans-serif";
const serif = "ui-serif, Georgia, serif";

function trees(seed: number, base: number, h: number) {
  let d = `M0 ${base}`;
  for (let x = 0; x <= 400; x += 16) {
    const k = ((x * 7 + seed * 13) % 23) / 23;
    const top = base - h * (0.4 + k * 0.6);
    d += ` L${x} ${base - h * 0.2} L${x + 8} ${top.toFixed(1)} L${x + 16} ${base - h * 0.2}`;
  }
  return `${d} L400 260 L0 260 Z`;
}

export default function MothLanternGamePoster({ className }: PosterProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#0C0A14", color: "#F3E9D8", fontFamily: sans, containerType: "inline-size" }}
    >
      <svg aria-hidden viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="ml-glow" cx="68%" cy="58%" r="40%">
            <stop offset="0%" stopColor="#FFC15E" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#F0653A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0C0A14" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill="url(#ml-glow)" />
        {[18, 32, 9, 44].map((s, i) => (
          <circle key={s} cx={40 + s * 7} cy={14 + i * 9} r="0.9" fill="#B9A6C9" opacity="0.7" />
        ))}
        <path d={trees(3, 200, 90)} fill="#1A1526" />
        <path d={trees(11, 225, 70)} fill="#120F1C" />
        <g transform="translate(272 150)">
          <line x1="0" y1="-26" x2="0" y2="-14" stroke="#3A3044" strokeWidth="1.5" />
          <rect x="-9" y="-14" width="18" height="26" rx="3" fill="#FFC15E" stroke="#5A3A20" strokeWidth="2" />
          <circle cx="0" cy="-1" r="4" fill="#FFF3D1" />
        </g>
        <g transform="translate(300 112) rotate(-18)" fill="#B9A6C9">
          <path d="M0 0 C -14 -14, -26 -4, -18 6 C -12 12, -4 6, 0 0 Z" />
          <path d="M0 0 C 14 -14, 26 -4, 18 6 C 12 12, 4 6, 0 0 Z" />
          <ellipse cx="0" cy="3" rx="2" ry="7" fill="#6E5F7E" />
        </g>
        <path d="M0 238 Q 120 226 220 240 T 400 236 L400 260 L0 260 Z" fill="#07060C" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] py-[2.4cqw]" style={{ fontSize: "1.5cqw", color: "#CFC3DB" }}>
        <span style={{ fontFamily: serif, fontSize: "2.2cqw", color: "#FFC15E" }}>Moth &amp; Lantern</span>
        <span className="flex gap-[2.4cqw]">
          <span>Trailer</span>
          <span>World</span>
          <span>Press kit</span>
        </span>
      </div>
      <div className="absolute left-[5cqw] top-[24%] w-[46%]">
        <p style={{ fontSize: "1.5cqw", color: "#B9A6C9" }}>A narrative game for one long night</p>
        <h2 className="mt-[1.2cqw]" style={{ fontFamily: serif, fontWeight: 400, fontSize: "6cqw", lineHeight: 1, letterSpacing: "-0.01em" }}>
          Carry the light. Something is following it.
        </h2>
        <div className="mt-[2.6cqw] flex items-center gap-[1.4cqw]" style={{ fontSize: "1.55cqw" }}>
          <span className="rounded-[0.5cqw] px-[1.8cqw] py-[0.9cqw]" style={{ background: "#FFC15E", color: "#0C0A14", fontWeight: 600 }}>
            Wishlist on Steam
          </span>
          <span className="rounded-[0.5cqw] px-[1.8cqw] py-[0.9cqw]" style={{ border: "1px solid #B9A6C966" }}>
            Watch the trailer
          </span>
        </div>
        <p className="mt-[1.8cqw]" style={{ fontSize: "1.35cqw", color: "#8E829C" }}>
          PC, Switch and PlayStation 5. Release date to be announced.
        </p>
      </div>
    </div>
  );
}
