import type { PosterProps } from "../types";

const serif = "ui-serif, Georgia, 'Times New Roman', serif";
const body = "var(--font-plex), ui-sans-serif, system-ui, sans-serif";

const menu = [
  ["Burrata, charred leeks, hazelnut", "14"],
  ["Pici, slow ragù of wood-roast pork", "22"],
  ["Whole bream from the embers", "31"],
  ["Olive oil cake, smoked honey", "9"],
];

export default function OsteriaFumoPoster({ className }: PosterProps) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: "#F4EDE2", color: "#1E1A17", containerType: "inline-size", fontFamily: body }}
    >
      {/* Ember sun */}
      <div
        className="absolute left-[6%] top-[22%] size-[46cqw] rounded-full"
        style={{ background: "radial-gradient(circle at 50% 40%, #D9542F, #B8341B 60%, #8E2512)" }}
      />
      {/* Smoke wisps */}
      <svg viewBox="0 0 300 200" className="absolute left-[10%] top-[6%] h-[30%] w-[36%]" preserveAspectRatio="none">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${120 + i * 30} 200 C ${90 + i * 30} 150 ${170 + i * 30} 120 ${130 + i * 30} 70 S ${150 + i * 30} 10 ${120 + i * 30} 0`}
            fill="none"
            stroke="#1E1A17"
            strokeOpacity="0.18"
            strokeWidth="2"
          />
        ))}
      </svg>

      {/* Nav */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4cqw] pt-[3cqw]" style={{ fontSize: "1.5cqw" }}>
        <span style={{ fontFamily: serif, fontStyle: "italic", fontSize: "2.6cqw" }}>Osteria Fumo</span>
        <span className="flex items-center gap-[3cqw]">
          <span>Menu</span>
          <span>The fire</span>
          <span>Private dining</span>
          <span className="rounded-full px-[1.6cqw] py-[0.6cqw]" style={{ background: "#1E1A17", color: "#F4EDE2" }}>
            Book a table
          </span>
        </span>
      </div>

      {/* Headline over sun */}
      <p
        className="absolute left-[9%] top-[42%] w-[40%]"
        style={{ fontFamily: serif, fontSize: "5.4cqw", lineHeight: 0.98, color: "#F4EDE2", letterSpacing: "-0.02em" }}
      >
        Everything here touches the fire.
      </p>

      {/* Daily menu card */}
      <div
        className="absolute right-[5cqw] top-[18%] w-[38%] rotate-[1.5deg] px-[2.6cqw] py-[2.4cqw]"
        style={{ background: "#FBF7F0", boxShadow: "0 1.2cqw 3cqw -1.4cqw rgb(30 26 23 / 0.45)" }}
      >
        <p style={{ fontFamily: serif, fontStyle: "italic", fontSize: "2.4cqw", color: "#B8341B" }}>Oggi, Tuesday</p>
        <div className="mt-[0.4cqw] h-px" style={{ background: "#55602F" }} />
        {menu.map(([dish, price]) => (
          <div key={dish} className="flex items-baseline gap-[1cqw] py-[0.9cqw]" style={{ fontSize: "1.45cqw" }}>
            <span style={{ fontFamily: serif }}>{dish}</span>
            <span className="flex-1 border-b border-dotted" style={{ borderColor: "#55602F" }} />
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{price}</span>
          </div>
        ))}
        <p className="mt-[1cqw]" style={{ fontSize: "1.2cqw", color: "#55602F" }}>
          Written each morning after the market.
        </p>
      </div>

      <p className="absolute bottom-[3cqw] right-[5cqw]" style={{ fontSize: "1.3cqw", color: "#55602F" }}>
        Open Wednesday to Sunday, from 6 pm
      </p>
    </div>
  );
}
