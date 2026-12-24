import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "text", label: "Title", type: "text", default: "Slow light", maxLength: 32 },
  { name: "accentText", label: "Foil plate", type: "text", default: "Revised", maxLength: 16 },
  { name: "cloth", label: "Book cloth", type: "color", default: "#1f3a31" },
  { name: "color", label: "Title ink", type: "color", default: "#ede3c9" },
  { name: "gap", label: "Split width", type: "range", min: 1.6, max: 4, step: 0.1, default: 2.4, unit: "em" },
  { name: "duration", label: "Spring duration", type: "range", min: 500, max: 1800, step: 50, default: 1100, unit: "ms" },
  {
    name: "trigger",
    label: "Trigger",
    type: "select",
    options: [
      { value: "loop", label: "Timed loop" },
      { value: "hover", label: "Hover, focus or tap" },
    ],
    default: "loop",
  },
];

export const KWS_TRIGGERS = ["loop", "hover"];

export function splitHalves(text: string): [string, string] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }
  const chars = Array.from(words[0] ?? "");
  const mid = Math.ceil(chars.length / 2);
  return [chars.slice(0, mid).join(""), chars.slice(mid).join("")];
}

/** Title size (cqw of the stage) so the opened line fills the debossed frame. */
export function kwsFit(text: string, gap: number): number {
  const chars = Array.from(text.trim()).length || 1;
  return Number(Math.min(15, 70 / (chars * 0.48 + gap + 0.3)).toFixed(2));
}

/** A damped spring (about 14% overshoot) sampled into a CSS linear() easing. */
function springEasing(): string {
  const zeta = 0.52;
  const w = 9;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = i === 40 ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
    pts.push(String(Number(x.toFixed(4))));
  }
  return `linear(${pts.join(", ")})`;
}

export const KWS_FONT_HREF = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&display=swap";
export const KWS_FONT = `"Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .25  0 0 0 0 .2  0 0 0 0 .14  0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Inputs on .kws-stage: --cloth, --ink, --kws-gap (em), --kws-dur (ms), --kws-fit (cqw), --kws-font.
 * The opened state is [data-open] on .kws.
 */
export const KWS_CSS = `.kws-stage { position: relative; display: grid; place-items: center; overflow: hidden; isolation: isolate; container-type: size;
  --kws-spring: ${springEasing()};
  background: radial-gradient(70% 60% at 24% 8%, #faf6ef, transparent 66%), radial-gradient(60% 45% at 86% 96%, rgba(140, 108, 72, .2), transparent 70%), linear-gradient(160deg, #ece4d7 0%, #dcd0bd 100%); }
.kws-stage::after { content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none;
  background: radial-gradient(125% 100% at 50% 40%, transparent 58%, rgba(70, 52, 32, .26)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .85; }
.kws-book { position: relative; width: 84cqw; height: 74cqh; translate: -1cqw -1.5cqh; }
.kws-pages { position: absolute; inset: 1.4cqh -1cqw -2cqh 1cqw; border-radius: 0 .7cqw .9cqw 0;
  background: #efe7d4 repeating-linear-gradient(180deg, rgba(126, 104, 72, .2) 0 1px, transparent 1px 3px);
  box-shadow: 0 2cqh 3cqh -1.4cqh rgba(58, 40, 22, .45), 0 5cqh 9cqh -5cqh rgba(58, 40, 22, .45); }
.kws-cover { position: absolute; inset: 0; overflow: hidden; display: grid; place-items: center; border-radius: .5cqw .9cqw .9cqw .5cqw; background-color: var(--cloth);
  background-image: radial-gradient(90% 75% at 28% 0%, rgba(255,255,255,.14), transparent 60%), radial-gradient(80% 80% at 100% 100%, rgba(0,0,0,.32), transparent 62%),
    linear-gradient(90deg, rgba(0,0,0,.3) 0 4%, rgba(255,255,255,.08) 4% 4.4%, rgba(0,0,0,.2) 4.4% 5.3%, transparent 5.3%),
    repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 1px, transparent 1px 2px), repeating-linear-gradient(90deg, rgba(0,0,0,.1) 0 1px, transparent 1px 2.6px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.12), inset 0 -2px 4px rgba(0,0,0,.35), 0 1px 1px rgba(30, 20, 10, .3); }
.kws-cover::after { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: ${GRAIN}; background-size: 200px 200px; opacity: .5; mix-blend-mode: overlay; }
.kws-frame { position: absolute; inset: 8cqh 5cqw 8cqh 9cqw; border-radius: .6cqw; pointer-events: none;
  box-shadow: inset 0 1px 1.5px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.1), inset 0 0 0 max(1px, .2cqw) rgba(0,0,0,.14); }
.kws-imprint { position: absolute; left: 0; right: 0; bottom: 11.5cqh; margin: 0; padding-left: 4cqw; text-align: center; font-family: var(--kws-font); font-style: italic; font-size: max(11px, 1.9cqw); letter-spacing: .02em;
  color: color-mix(in srgb, var(--ink) 55%, var(--cloth)); text-shadow: 0 -1px 0 rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.08); }
.kws { position: relative; z-index: 1; margin: 0 0 0 4cqw; padding: .12em .1em; border: 0; background: none; font: inherit; color: var(--ink); cursor: pointer; border-radius: .08em;
  font-family: var(--kws-font); font-size: min(220px, calc(var(--kws-fit) * 1cqw)); }
div.kws { cursor: default; }
.kws-line { display: flex; align-items: center; white-space: nowrap; font-weight: 560; font-variation-settings: "opsz" 144; letter-spacing: -.028em; line-height: .95;
  text-shadow: 0 -.012em 0 rgba(0,0,0,.5), 0 .014em 0 rgba(255,255,255,.16); }
.kws-side { display: inline-block; padding: .02em .03em .08em; }
.kws-gap { position: relative; display: grid; place-items: center; align-self: center; width: .08em; height: .78em; margin: 0 .07em; transition: width calc(var(--kws-dur) * .8) cubic-bezier(.4, 0, .2, 1); }
.kws[data-open] .kws-gap { width: var(--kws-gap); transition: width var(--kws-dur) var(--kws-spring); }
.kws-plate { position: absolute; inset: 0; border-radius: .045em; opacity: 0; scale: .3 .82; rotate: -5deg;
  background: linear-gradient(112deg, #8a6631 0%, #d6b46c 20%, #f7e7b6 36%, #c4994f 52%, #f0d99d 70%, #94702f 100%); background-size: 240% 100%; background-position: 100% 0;
  box-shadow: inset 0 1px 0 rgba(255, 248, 220, .75), inset 0 -1px 0 rgba(90, 60, 20, .55), 0 .015em .02em rgba(0,0,0,.4), 0 .05em .1em -.02em rgba(0,0,0,.5);
  transition: opacity .25s ease-out, scale calc(var(--kws-dur) * .5) cubic-bezier(.4, 0, .2, 1), rotate calc(var(--kws-dur) * .5) ease-in, background-position .4s; }
.kws[data-open] .kws-plate { opacity: 1; scale: 1 1; rotate: 0deg; background-position: 0 0;
  transition: opacity .2s ease-out calc(var(--kws-dur) * .12), scale var(--kws-dur) var(--kws-spring) calc(var(--kws-dur) * .12), rotate var(--kws-dur) var(--kws-spring) calc(var(--kws-dur) * .12), background-position 1.8s cubic-bezier(.2, .7, .2, 1) calc(var(--kws-dur) * .45); }
.kws-accent { position: relative; font-size: .3em; font-style: italic; font-weight: 500; font-variation-settings: "opsz" 24; letter-spacing: 0; color: #4a3311; text-shadow: 0 .04em 0 rgba(255, 240, 200, .65);
  opacity: 0; translate: 0 .25em; transition: opacity .2s, translate .3s; }
.kws[data-open] .kws-accent { opacity: 1; translate: 0 0; transition: opacity .3s ease-out calc(var(--kws-dur) * .4), translate var(--kws-dur) var(--kws-spring) calc(var(--kws-dur) * .35); }
.kws-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@supports not (transition-timing-function: linear(0, 1)) { .kws-stage { --kws-spring: cubic-bezier(.3, 1.4, .5, 1); } }
@media (prefers-reduced-motion: reduce) { .kws *, .kws-gap { transition: none !important; } }`;

export const KWS_OPTIONS_TYPE = `interface WordSplitOptions {
  trigger: "loop" | "hover";
  /** Spring duration in ms. */
  duration: number;
}`;

/** Toggles [data-open]: on a calm timer, or from hover, keyboard focus and taps. */
export const KWS_ENGINE = `function mountWordSplit(root/*: HTMLElement*/, el/*: HTMLElement*/, o/*: WordSplitOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (open/*: boolean*/) => {
    if (open) el.setAttribute("data-open", "");
    else el.removeAttribute("data-open");
    if (o.trigger === "hover") el.setAttribute("aria-pressed", String(open));
  };
  if (o.trigger === "hover") {
    let hovered = false;
    let pinned = reduced;
    let focused = false;
    const sync = () => set(hovered || pinned || focused);
    const enter = (e/*: PointerEvent*/) => {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      sync();
    };
    const leave = () => {
      hovered = false;
      sync();
    };
    const click = () => {
      pinned = !pinned;
      sync();
    };
    const focus = () => {
      focused = el.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);
    sync();
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", click);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
    };
  }
  // Timed loop. Reduced motion shows the opened title, still.
  if (reduced) {
    set(true);
    return () => {};
  }
  let open = false;
  let id = 0;
  let onScreen = true;
  const next = () => {
    open = !open;
    set(open);
    id = window.setTimeout(next, o.duration + (open ? 2300 : 900));
  };
  const start = () => {
    if (!id && onScreen && !document.hidden) id = window.setTimeout(next, open ? 1200 : 650);
  };
  const stop = () => {
    window.clearTimeout(id);
    id = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);
  set(false);
  start();
  return () => {
    stop();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}`;

export const entry: LibraryEntry = {
  key: "kinetic-word-split",
  name: "Kinetic word split",
  group: "typography",
  summary: "A clothbound book title parts down the middle on a spring and a gold foil plate is pressed into the gap.",
  description:
    "The title is debossed into green bookcloth on the cover of a closed book. Every few seconds, or when you hover it, the title re-sets itself: the two halves part on a damped spring, overshoot a little and settle, and a gold foil plate is pressed into the space, landing slightly askew and straightening as it beds in. A slow highlight then rolls across the foil, the way a stamped edition mark catches a reading lamp.\n\nThe set is built from CSS alone: woven cloth from two fine line patterns, a hinge groove along the spine, a blind-debossed frame, the page block showing beneath the cover and a soft contact shadow on pale stone. The spring is a real damped oscillator sampled into a CSS linear() easing, so the motion has genuine overshoot and settle without any per-frame JavaScript.\n\nThe title is set in Fraunces at its largest optical size, with the italic for the foil and the imprint. The trigger can be a calm timed loop for hero sections, or hover, keyboard focus and tap for an interactive heading.",
  controls,
  generate(values) {
    const text = str(values, "text", "Slow light").trim() || "Slow light";
    const accentText = str(values, "accentText", "Revised").trim() || "Revised";
    const cloth = color(values, "cloth", "#1f3a31");
    const ink = color(values, "color", "#ede3c9");
    const gap = num(values, "gap", 2.4);
    const duration = num(values, "duration", 1100);
    const triggerRaw = str(values, "trigger", "loop");
    const trigger = KWS_TRIGGERS.includes(triggerRaw) ? triggerRaw : "loop";
    const [left, right] = splitHalves(text);
    const fit = kwsFit(text, gap);

    const react = `"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
 * Kinetic word split: an original DesignLike piece.
 * Fonts: Fraunces (roman and italic) loads once from Google Fonts. With next/font, load Fraunces, pass its name via --kws-font and delete FONT_HREF.
 */
const FONT_HREF = ${lit(KWS_FONT_HREF)};

const CSS = ${lit(KWS_CSS)};

${KWS_OPTIONS_TYPE}

${toTs(KWS_ENGINE)}

export interface KineticWordSplitProps {
  text?: string;
  accentText?: string;
  cloth?: string;
  /** Title ink. */
  color?: string;
  /** Width of the opened gap, in em. */
  gap?: number;
  /** Spring duration in ms. */
  duration?: number;
  trigger?: "loop" | "hover";
  /** Imprint at the foot of the cover. */
  imprint?: string;
  className?: string;
  style?: CSSProperties;
}

function halves(text: string): [string, string] {
  const words = text.split(/\\s+/).filter(Boolean);
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }
  const chars = Array.from(words[0] ?? "");
  const mid = Math.ceil(chars.length / 2);
  return [chars.slice(0, mid).join(""), chars.slice(mid).join("")];
}

function fit(text: string, gap: number): number {
  const chars = Array.from(text.trim()).length || 1;
  return Number(Math.min(15, 70 / (chars * 0.48 + gap + 0.3)).toFixed(2));
}

export function KineticWordSplit({
  text = ${lit(text)},
  accentText = ${lit(accentText)},
  cloth = "${cloth}",
  color = "${ink}",
  gap = ${n(gap)},
  duration = ${n(duration)},
  trigger = ${lit(trigger)},
  imprint = "Halden Press",
  className,
  style,
}: KineticWordSplitProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const el = titleRef.current;
    if (!root || !el) return;
    return mountWordSplit(root, el, { trigger, duration });
  }, [trigger, duration]);

  const [left, right] = halves(text);
  const vars = {
    minHeight: 320,
    "--cloth": cloth,
    "--ink": color,
    "--kws-gap": gap + "em",
    "--kws-dur": duration + "ms",
    "--kws-fit": fit(text, gap),
    "--kws-font": ${lit(KWS_FONT)},
    ...style,
  } as CSSProperties;

  const line: ReactNode = (
    <>
      <span className="kws-sr">{text + ", " + accentText}</span>
      <span className="kws-line" aria-hidden="true">
        <span className="kws-side">{left}</span>
        <span className="kws-gap">
          <span className="kws-plate" />
          <span className="kws-accent">{accentText}</span>
        </span>
        <span className="kws-side">{right}</span>
      </span>
    </>
  );

  return (
    <div ref={rootRef} className={"kws-stage " + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <div className="kws-book">
        <div className="kws-pages" />
        <div className="kws-cover">
          <div className="kws-frame" />
          {trigger === "hover" ? (
            <button ref={(el) => { titleRef.current = el; }} type="button" className="kws" aria-pressed="false">
              {line}
            </button>
          ) : (
            <div ref={(el) => { titleRef.current = el; }} className="kws">
              {line}
            </div>
          )}
          <p className="kws-imprint" aria-hidden="true">{imprint}</p>
        </div>
      </div>
    </div>
  );
}
`;

    const tag = trigger === "hover" ? "button" : "div";
    const tagAttrs = trigger === "hover" ? ` type="button" aria-pressed="false"` : "";
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Kinetic word split</title>
<!-- Fraunces (roman and italic) from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(KWS_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; }
  body > .kws-stage { height: 100%; }
${KWS_CSS}
</style>
</head>
<body>
<div class="kws-stage" style="--cloth: ${cloth}; --ink: ${ink}; --kws-gap: ${n(gap)}em; --kws-dur: ${n(duration)}ms; --kws-fit: ${n(fit)}; --kws-font: ${html(KWS_FONT)}">
  <div class="kws-book">
    <div class="kws-pages"></div>
    <div class="kws-cover">
      <div class="kws-frame"></div>
      <${tag} class="kws"${tagAttrs}>
        <span class="kws-sr">${html(text)}, ${html(accentText)}</span>
        <span class="kws-line" aria-hidden="true"><span class="kws-side">${html(left)}</span><span class="kws-gap"><span class="kws-plate"></span><span class="kws-accent">${html(accentText)}</span></span><span class="kws-side">${html(right)}</span></span>
      </${tag}>
      <p class="kws-imprint" aria-hidden="true">Halden Press</p>
    </div>
  </div>
</div>
<script>
(() => {
${toJs(KWS_ENGINE)}
  const root = document.querySelector(".kws-stage");
  mountWordSplit(root, root.querySelector(".kws"), { trigger: ${lit(trigger)}, duration: ${n(duration)} });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy kinetic-word-split.tsx into your components folder.",
    "It loads Fraunces from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <KineticWordSplit /> inside a container with a width and height.",
  ],
  usage: `<KineticWordSplit className="h-[440px]" text="Slow light" accentText="Revised" trigger="hover" />`,
  accessibility:
    "Screen readers hear the title and the foil text once, from a visually hidden copy; the animated line is aria-hidden. In hover mode the title is a real button with aria-pressed: hover, keyboard focus or a tap opens it, and a click pins it open. With prefers-reduced-motion the title rests in its opened state with no transitions. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "The spring uses the CSS linear() easing (Chrome 113+, Firefox 112+, Safari 17.2+); older browsers fall back to a cubic-bezier with a small overshoot. Container query units and color-mix() are required. Without the web font it falls back to Palatino or Georgia.",
  tags: ["typography", "headline", "split", "book", "foil", "spring", "editorial"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
};
