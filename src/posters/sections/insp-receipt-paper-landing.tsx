import type { PosterProps } from "../types";

const mono = { fontFamily: "var(--font-jetbrains), monospace" };
const display = { fontFamily: "var(--font-bricolage), sans-serif" };

function zigzag(y: number, down: boolean) {
  const pts: string[] = [];
  for (let x = 130; x <= 270; x += 7) {
    const offset = ((x - 130) / 7) % 2 === 0 ? 0 : down ? 5 : -5;
    pts.push(`${x},${y + offset}`);
  }
  return pts.join(" ");
}

const lines = [
  ["Headline", "1 × hero"],
  ["Proof points", "3 × 0.00"],
  ["Pricing table", "1 × plan"],
  ["Testimonials", "4 × quote"],
  ["Footer", "1 × end"],
];

export default function ReceiptPaperLandingPoster({ className }: PosterProps) {
  return (
    <div className={className} aria-hidden style={{ background: "#d8d3c6", overflow: "hidden" }}>
      <svg className="h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="receipt-paper-shade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fffdf7" />
            <stop offset="1" stopColor="#f1ede2" />
          </linearGradient>
        </defs>
        <rect x="136" y="10" width="140" height="290" fill="#1b1a17" opacity="0.12" transform="rotate(-3 200 150)" />
        <g transform="rotate(-3 200 150)">
          <polygon
            points={`${zigzag(6, false)} 270,296 ${zigzag(296, true).split(" ").reverse().join(" ")}`}
            fill="url(#receipt-paper-shade)"
          />
          <text x="200" y="34" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1b1a17" style={display}>
            Corner shop
          </text>
          <text x="200" y="46" textAnchor="middle" fontSize="6" fill="#5b574c" style={mono}>
            Landing page, printed to order
          </text>
          <line x1="142" x2="258" y1="56" y2="56" stroke="#1b1a17" strokeDasharray="2 2" strokeWidth="0.6" />
          {lines.map(([label, qty], i) => (
            <g key={label} style={mono} fontSize="6.4" fill="#1b1a17">
              <text x="144" y={72 + i * 14}>{label}</text>
              <text x="256" y={72 + i * 14} textAnchor="end">
                {qty}
              </text>
            </g>
          ))}
          <line x1="142" x2="258" y1="140" y2="140" stroke="#1b1a17" strokeDasharray="2 2" strokeWidth="0.6" />
          <text x="144" y="156" fontSize="8" fontWeight="700" fill="#1b1a17" style={mono}>
            Total
          </text>
          <text x="256" y="156" fontSize="8" fontWeight="700" fill="#1b1a17" textAnchor="end" style={mono}>
            1 page
          </text>
          <rect x="150" y="172" width="100" height="22" rx="3" fill="#1b1a17" />
          <text x="200" y="186" textAnchor="middle" fontSize="7" fill="#fffdf7" style={mono}>
            Start free trial
          </text>
          {Array.from({ length: 28 }, (_, i) => (
            <rect key={i} x={150 + i * 3.6} y="210" width={i % 3 === 0 ? 2 : 1} height="26" fill="#1b1a17" />
          ))}
          <text x="200" y="250" textAnchor="middle" fontSize="5.6" fill="#5b574c" style={mono}>
            Thank you for scrolling
          </text>
          <line x1="132" x2="270" y1="266" y2="266" stroke="#b9b3a3" strokeDasharray="1 3" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}
