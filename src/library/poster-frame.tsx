import type { CSSProperties } from "react";
import { SCENES, type PosterForm, type PosterSpec } from "./poster-palette";
import { cn } from "@/lib/utils";

const FALLBACK: PosterSpec = { name: "", form: "orb", scene: "studio", hues: ["#8a8f9c", "#c9ccd4", "#5d6170"] };

/**
 * The designed still a preview shows until it is live. A studio set in the piece's own scene,
 * one object that says what the piece is (a pill for a button, a card, a letterform, a page,
 * a colour field) lit from the upper left with a contact shadow, then vignette, grain and the
 * piece's name set small in the corner. Pure CSS: no client work, no network.
 */
export function PosterFrame({ spec, className, style, showName = true }: { spec?: PosterSpec; className?: string; style?: CSSProperties; showName?: boolean }) {
  const s = spec ?? FALLBACK;
  const scene = SCENES[s.scene];
  const [a, b, c] = s.hues;
  const field = s.form === "field";
  return (
    <div
      aria-hidden
      className={cn("poster-frame grain", className)}
      style={{
        background: field
          ? `radial-gradient(70% 90% at 18% 20%, ${a} 0%, transparent 70%), radial-gradient(60% 80% at 85% 30%, ${b} 0%, transparent 70%), radial-gradient(80% 90% at 60% 110%, ${c} 0%, transparent 70%), ${scene.dark ? "#0d0e14" : scene.top}`
          : `radial-gradient(120% 90% at 28% 8%, ${scene.top} 0%, ${scene.top} 30%, ${scene.floor} 100%)`,
        ...style,
      }}
    >
      {!field && (
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(60% 50% at 22% 12%, ${scene.dark ? "rgb(255 255 255 / 0.07)" : "rgb(255 255 255 / 0.7)"}, transparent 70%)` }}
        />
      )}
      {!field && <Form form={s.form} a={a} b={b} c={c} dark={scene.dark} />}
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(120% 100% at 50% 45%, transparent 55%, ${scene.dark || field ? "rgb(0 0 0 / 0.4)" : "rgb(60 50 40 / 0.12)"} 100%)` }}
      />
      {showName && s.name && (
        <span
          className="absolute bottom-[7%] left-[5%] z-[3] text-[0.875rem] font-medium tracking-[-0.01em]"
          style={{ color: field ? "rgb(255 255 255 / 0.78)" : scene.text }}
        >
          {s.name}
        </span>
      )}
    </div>
  );
}

function Shadow({ dark, top = "72%", width = "46%" }: { dark: boolean; top?: string; width?: string }) {
  return (
    <div
      className="absolute left-1/2 h-[8%] -translate-x-1/2 rounded-[50%] blur-[12px]"
      style={{ top, width, background: dark ? "rgb(0 0 0 / 0.6)" : "rgb(40 32 24 / 0.22)" }}
    />
  );
}

function Form({ form, a, b, c, dark }: { form: PosterForm; a: string; b: string; c: string; dark: boolean }) {
  const lit = (base: string, edge: string) =>
    `linear-gradient(160deg, color-mix(in oklab, ${base} 55%, white) 0%, ${base} 42%, color-mix(in oklab, ${base} 60%, ${edge}) 100%)`;
  switch (form) {
    case "pill":
      return (
        <>
          <Shadow dark={dark} top="60%" width="40%" />
          <div
            className="absolute left-1/2 top-1/2 h-[19%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: lit(a, c),
              boxShadow: `inset 0 2px 0 rgb(255 255 255 / 0.45), inset 0 -6px 14px color-mix(in oklab, ${c} 55%, transparent), 0 18px 40px -18px color-mix(in oklab, ${a} 70%, black)`,
            }}
          >
            <span className="absolute left-[14%] right-[14%] top-[18%] h-[22%] rounded-full bg-white/35 blur-[1px]" />
            <span className="absolute left-1/2 top-1/2 h-[12%] w-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `color-mix(in oklab, ${b} 70%, white)` }} />
          </div>
        </>
      );
    case "card":
      return (
        <>
          <Shadow dark={dark} top="74%" width="44%" />
          <div className="absolute inset-0 [perspective:900px]">
            <div
              className="absolute left-1/2 top-[45%] h-[54%] w-[40%] rounded-[14px] [transform:translate(-50%,-50%)_rotateX(14deg)_rotateY(-18deg)_rotateZ(-3deg)]"
              style={{
                background: lit(a, c),
                boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.5), 0 30px 50px -24px color-mix(in oklab, ${a} 50%, black)`,
              }}
            >
              <span className="absolute inset-[8%] rounded-[9px] opacity-70" style={{ background: `radial-gradient(80% 70% at 30% 20%, color-mix(in oklab, ${b} 80%, white), transparent 70%)` }} />
              <span className="absolute bottom-[10%] left-[9%] h-[6%] w-[46%] rounded-full bg-white/60" />
              <span className="absolute bottom-[20%] left-[9%] h-[6%] w-[28%] rounded-full bg-white/35" />
            </div>
          </div>
        </>
      );
    case "glyph":
      return (
        <div
          className="absolute inset-0 grid place-items-center pb-[4%] font-display text-[clamp(4rem,13vw,10rem)] font-semibold leading-none tracking-[-0.06em] max-sm:text-[6.5rem]"
          style={{
            backgroundImage: `linear-gradient(170deg, color-mix(in oklab, ${a} 60%, white) 10%, ${a} 50%, color-mix(in oklab, ${a} 50%, ${c}) 90%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: `drop-shadow(0 18px 22px ${dark ? "rgb(0 0 0 / 0.45)" : "rgb(40 32 24 / 0.18)"})`,
          }}
        >
          Aa
        </div>
      );
    case "page":
      return (
        <>
          <Shadow dark={dark} top="80%" width="60%" />
          <div
            className="absolute left-1/2 top-[48%] h-[66%] w-[66%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[10px]"
            style={{
              background: dark ? "#16171d" : "#fdfcfa",
              boxShadow: `0 0 0 1px ${dark ? "rgb(255 255 255 / 0.06)" : "rgb(22 22 26 / 0.06)"}, 0 30px 60px -30px rgb(0 0 0 / ${dark ? 0.7 : 0.3})`,
            }}
          >
            <span className="absolute left-[6%] right-[6%] top-[7%] h-[4%] rounded-full opacity-20" style={{ background: dark ? "#fff" : "#16161a" }} />
            <span className="absolute left-[6%] top-[22%] h-[9%] w-[42%] rounded-[3px]" style={{ background: dark ? "rgb(255 255 255 / 0.85)" : "#16161a" }} />
            <span className="absolute left-[6%] top-[35%] h-[9%] w-[30%] rounded-[3px]" style={{ background: dark ? "rgb(255 255 255 / 0.85)" : "#16161a" }} />
            <span className="absolute left-[6%] top-[50%] h-[3.5%] w-[36%] rounded-full opacity-30" style={{ background: dark ? "#fff" : "#16161a" }} />
            <span className="absolute left-[6%] top-[58%] h-[7%] w-[16%] rounded-full" style={{ background: a }} />
            <span className="absolute bottom-[9%] right-[6%] top-[22%] w-[38%] rounded-[6px]" style={{ background: lit(a, c) }}>
              <span className="absolute inset-0 rounded-[6px]" style={{ background: `radial-gradient(70% 60% at 70% 30%, color-mix(in oklab, ${b} 80%, white), transparent 70%)` }} />
            </span>
          </div>
        </>
      );
    default:
      return (
        <>
          <Shadow dark={dark} />
          <div
            className="absolute left-1/2 top-[46%] aspect-square w-[32%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle at 34% 28%, color-mix(in oklab, ${a} 40%, white) 0%, ${a} 38%, color-mix(in oklab, ${a} 55%, ${c}) 72%, color-mix(in oklab, ${c} 60%, black) 100%)`,
              boxShadow: `inset -10px -14px 28px color-mix(in oklab, ${b} 45%, transparent), inset 6px 8px 18px rgb(255 255 255 / 0.25)`,
            }}
          />
        </>
      );
  }
}
