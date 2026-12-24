import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

export const SLT_DEFAULT_TEXT =
  "The heron stands so still in the shallows that the fish forget it is there. Then, between one breath and the next, the water is empty.";

const controls: ControlDef[] = [
  { name: "text", label: "Passage", type: "text", default: SLT_DEFAULT_TEXT, maxLength: 200 },
  { name: "baseColor", label: "Unread pencil", type: "color", default: "#bdb09a" },
  { name: "accent", label: "Highlighter", type: "color", default: "#f4d64e" },
  { name: "fillColor", label: "Read ink", type: "color", default: "#1d1a16" },
  {
    name: "effect",
    label: "Reveal style",
    type: "select",
    options: [
      { value: "fill", label: "Ink in place" },
      { value: "rise", label: "Rise and settle" },
      { value: "blur", label: "Focus from blur" },
    ],
    default: "rise",
  },
  { name: "spread", label: "Words in transition", type: "range", min: 1, max: 10, step: 1, default: 4 },
  { name: "size", label: "Max font size", type: "range", min: 24, max: 96, step: 2, default: 54, unit: "px" },
];

export const SLT_FONT_HREF = "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400&display=swap";
export const SLT_FONT = `"Newsreader", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .24  0 0 0 0 .15  0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Inputs on .slt-stage: --slt-base, --slt-accent, --slt-fill, --slt-size, --slt-len, --slt-font.
 * --slt-p (0 to 1 progress) is written by the script.
 */
export const SLT_CSS = `.slt-stage { position: relative; overflow: hidden; isolation: isolate; color: var(--slt-fill);
  background: radial-gradient(75% 70% at 22% 10%, #fbf6ec, transparent 68%), radial-gradient(80% 70% at 96% 104%, rgba(132, 98, 58, .22), transparent 64%), linear-gradient(90deg, rgba(94, 70, 40, .16), transparent 7%), #efe5d1; }
.slt-stage::after { content: ""; position: absolute; inset: 0; z-index: 4; pointer-events: none;
  background: radial-gradient(130% 100% at 50% 45%, transparent 60%, rgba(84, 60, 32, .22)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .9; }
.slt-head, .slt-folio { position: absolute; z-index: 3; margin: 0; font-family: var(--slt-font); font-style: italic; font-size: max(11px, min(14px, 2.6cqw)); color: color-mix(in srgb, var(--slt-fill) 55%, #efe5d1); pointer-events: none; }
.slt-head { left: 9%; top: 7%; }
.slt-folio { right: 8%; bottom: 7%; font-style: normal; font-variant-numeric: oldstyle-nums; }
.slt-scroll { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
.slt-scroll::-webkit-scrollbar { display: none; }
.slt-scroll:focus-visible { outline: 2px solid var(--slt-fill); outline-offset: -6px; }
.slt-stage[data-auto] .slt-scroll { overflow: hidden; }
.slt-track { height: calc(var(--slt-len) * 100%); }
.slt-stage[data-auto] .slt-track { height: 100%; }
.slt-pin { position: sticky; top: 0; height: calc(100% / var(--slt-len)); display: grid; place-items: center; padding: 0 9%; box-sizing: border-box; container-type: size; }
.slt-stage[data-auto] .slt-pin { height: 100%; }
.slt-text { margin: 0; max-width: 24ch; font-family: var(--slt-font); font-weight: 460; font-variation-settings: "opsz" 72; letter-spacing: -.018em; line-height: 1.12; text-wrap: pretty;
  font-size: min(var(--slt-size), 6.4cqw, 9.6cqh); }
.slt-text::first-letter { font-style: italic; }
.slt-word { display: inline-block; color: var(--slt-base); padding: 0 .08em; margin: 0 -.08em; border-radius: .18em .08em .22em .1em; background-repeat: no-repeat; background-position: 0 86%; background-size: 0% 46%; will-change: transform; }
.slt-rail { position: absolute; left: 9%; bottom: 7.6%; z-index: 3; width: 34%; height: 1px; background: color-mix(in srgb, var(--slt-fill) 16%, transparent); pointer-events: none; }
.slt-rail::before { content: ""; position: absolute; inset: 0; background: var(--slt-fill); transform-origin: 0 50%; transform: scaleX(var(--slt-p, 0)); }
.slt-rail::after { content: ""; position: absolute; top: 50%; left: calc(var(--slt-p, 0) * 100%); width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; background: var(--slt-accent); box-shadow: 0 0 0 1px color-mix(in srgb, var(--slt-fill) 30%, transparent); }`;

export const SLT_OPTIONS_TYPE = `interface ReadingOptions {
  base: string;
  accent: string;
  fill: string;
  effect: string;
  spread: number;
  /** true: loop until the reader scrolls. "always": loop and never hand over. false: follow scroll only. */
  autoplay: boolean | "always";
}`;

/** Ties each word to the panel's scroll progress (or a calm reading loop until the reader scrolls). */
export const SLT_ENGINE = `function mountReading(stage/*: HTMLElement*/, scroller/*: HTMLElement*/, o/*: ReadingOptions*/)/*: () => void*/ {
  const words/*: HTMLElement[]*/ = [];
  for (const el of Array.from(stage.querySelectorAll(".slt-word"))) if (el instanceof HTMLElement) words.push(el);
  const rgb = (hex/*: string*/) => {
    const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
    const v = parseInt(s, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const cBase = rgb(o.base);
  const cFill = rgb(o.fill);
  const hl = rgb(o.accent).join(",");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = !reduced;
  const mix = (t/*: number*/) =>
    "rgb(" + Math.round(cBase[0] + (cFill[0] - cBase[0]) * t) + "," + Math.round(cBase[1] + (cFill[1] - cBase[1]) * t) + "," + Math.round(cBase[2] + (cFill[2] - cBase[2]) * t) + ")";
  const apply = (progress/*: number*/) => {
    const total = words.length + o.spread;
    words.forEach((el, i) => {
      const p = Math.min(1, Math.max(0, (progress * total - i) / o.spread));
      const e = 1 - Math.pow(1 - p, 3);
      // Rising words overshoot their baseline a touch and settle, like a word dropped onto the page.
      const q = p - 1;
      const back = 1 + 2.4 * q * q * q + 1.4 * q * q;
      el.style.color = mix(e);
      el.style.transform = motion && o.effect === "rise" ? "translateY(" + ((1 - back) * 0.3).toFixed(3) + "em)" : "none";
      el.style.filter = motion && o.effect === "blur" && p < 1 ? "blur(" + ((1 - e) * 0.12).toFixed(3) + "em)" : "none";
      el.style.opacity = o.effect === "fill" ? "1" : (0.62 + 0.38 * e).toFixed(3);
      // The marker swipes across while a word is being read, then fades to a faint stain.
      const width = Math.min(1, p * 2.4);
      const alpha = p <= 0 ? 0 : p < 0.55 ? 0.85 : 0.85 - 0.6 * Math.min(1, (p - 0.55) / 0.45);
      el.style.backgroundImage =
        alpha > 0 ? "linear-gradient(100deg, rgba(" + hl + "," + (alpha * 0.7).toFixed(3) + ") 0, rgba(" + hl + "," + alpha.toFixed(3) + ") .25em, rgba(" + hl + "," + alpha.toFixed(3) + ") calc(100% - .2em), rgba(" + hl + "," + (alpha * 0.6).toFixed(3) + "))" : "none";
      el.style.backgroundSize = (width * 100).toFixed(1) + "% 46%";
    });
    stage.style.setProperty("--slt-p", progress.toFixed(4));
  };
  // A slow read forward, a pause, then the page quietly resets.
  const loop = (t/*: number*/) => {
    const phase = (t % 11) / 11;
    const tri = phase < 0.62 ? phase / 0.62 : phase < 0.8 ? 1 : 1 - (phase - 0.8) / 0.2;
    const eased = tri * tri * (3 - 2 * tri);
    return Math.min(1, Math.max(0, eased * 1.12 - 0.04));
  };
  let auto = !!o.autoplay;
  let raf = 0;
  let last = 0;
  let time = 3.4;
  let onScreen = true;
  const fromScroll = () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    apply(max > 0 ? scroller.scrollTop / max : 0);
  };
  const tick = (now/*: number*/) => {
    time += last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    apply(loop(time));
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (!auto || reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  // Any real scroll hands control to the reader (unless autoplay is "always").
  const takeOver = () => {
    if (o.autoplay === "always" || !auto) return;
    auto = false;
    pause();
  };
  let scrollRaf = 0;
  const onScroll = () => {
    if (auto || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      fromScroll();
    });
  };
  const onIntent = () => {
    takeOver();
    onScroll();
  };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("wheel", onIntent, { passive: true });
  scroller.addEventListener("touchstart", onIntent, { passive: true });
  scroller.addEventListener("keydown", onIntent);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(stage);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  // First frame: the passage is already half read, mid-sentence.
  if (auto) apply(reduced ? 0.62 : loop(time));
  else fromScroll();
  play();
  return () => {
    pause();
    cancelAnimationFrame(scrollRaf);
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    scroller.removeEventListener("scroll", onScroll);
    scroller.removeEventListener("wheel", onIntent);
    scroller.removeEventListener("touchstart", onIntent);
    scroller.removeEventListener("keydown", onIntent);
  };
}`;

export const entry: LibraryEntry = {
  key: "scroll-linked-type",
  name: "Scroll-linked type",
  group: "typography",
  summary: "A field-journal passage that reads itself in as you scroll: pencil words ink in, rise into place and catch a marker swipe.",
  description:
    "The passage sits on a page from a naturalist's field journal, with a running head, a folio and a little ribbon of progress. As you scroll, each word turns from faint pencil into ink, rises and settles onto the baseline with a small overshoot, and a highlighter swipes across it while it is being read before fading to a faint stain. Several words are in transition at once, so the reveal moves like a reading eye rather than a switch.\n\nIt is set in Newsreader at its display optical size, tracked a touch tight, with an italic running head and old-style numerals. The paper has a warm light falloff, a gutter shadow along the spine and fine grain, so it reads as a page rather than a panel.\n\nThe component never touches page scrolling. It owns a scroll container, uses position: sticky for the text and reads scrollTop once per frame. The panel is focusable, so arrow keys, Page Down and Space scroll it. With autoplay it reads on a slow loop until the reader scrolls, which suits heroes and gallery thumbnails.",
  controls,
  generate(values) {
    const text = str(values, "text", SLT_DEFAULT_TEXT).trim() || SLT_DEFAULT_TEXT;
    const base = color(values, "baseColor", "#bdb09a");
    const accent = color(values, "accent", "#f4d64e");
    const fill = color(values, "fillColor", "#1d1a16");
    const effectRaw = str(values, "effect", "rise");
    const effect = ["fill", "rise", "blur"].includes(effectRaw) ? effectRaw : "rise";
    const spread = num(values, "spread", 4);
    const size = num(values, "size", 54);
    const wordsHtml = text
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `<span class="slt-word">${html(w)}</span>`)
      .join(" ");

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * Scroll-linked type: an original DesignLike piece.
 * Fonts: Newsreader loads once from Google Fonts. With next/font, load it, pass its name via fontFamily and delete FONT_HREF.
 */
const FONT_HREF = ${lit(SLT_FONT_HREF)};

const CSS = ${lit(SLT_CSS)};

${SLT_OPTIONS_TYPE}

${toTs(SLT_ENGINE)}

export interface ScrollLinkedTypeProps {
  text?: string;
  baseColor?: string;
  /** Highlighter colour. */
  accent?: string;
  fillColor?: string;
  effect?: "fill" | "rise" | "blur";
  /** How many words are mid-transition at once. */
  spread?: number;
  /** Largest font size in px; the text also scales to its panel. */
  size?: number;
  /** Scroll distance in multiples of the panel height. */
  scrollLength?: number;
  /** true: loop until the reader scrolls. "always": loop and never scroll. false: follow scroll only. */
  autoplay?: boolean | "always";
  runningHead?: string;
  folio?: string;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
}

export function ScrollLinkedType({
  text = ${lit(text)},
  baseColor = "${base}",
  accent = "${accent}",
  fillColor = "${fill}",
  effect = "${effect}",
  spread = ${n(spread)},
  size = ${n(size)},
  scrollLength = 3,
  autoplay = true,
  runningHead = "Notes from the estuary",
  folio = "41",
  fontFamily = ${lit(SLT_FONT)},
  className,
  style,
}: ScrollLinkedTypeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const stage = ref.current;
    const scroller = scrollerRef.current;
    if (!stage || !scroller) return;
    return mountReading(stage, scroller, { base: baseColor, accent, fill: fillColor, effect, spread, autoplay });
  }, [text, baseColor, accent, fillColor, effect, spread, autoplay]);

  const words = text.split(/\\s+/).filter(Boolean);
  const always = autoplay === "always";
  const vars = {
    "--slt-base": baseColor,
    "--slt-accent": accent,
    "--slt-fill": fillColor,
    "--slt-size": size + "px",
    "--slt-len": scrollLength,
    "--slt-font": fontFamily,
  } as CSSProperties;

  return (
    <div ref={ref} className={"slt-stage " + (className ?? "")} data-auto={always ? "" : undefined} style={{ height: "100%", minHeight: 360, ...vars, ...style }}>
      <style>{CSS}</style>
      <p className="slt-head" aria-hidden="true">{runningHead}</p>
      <div
        ref={scrollerRef}
        className="slt-scroll"
        tabIndex={always ? undefined : 0}
        role={always ? undefined : "region"}
        aria-label={always ? undefined : "Scroll to read the passage"}
      >
        <div className="slt-track">
          <div className="slt-pin">
            <p className="slt-text">
              {words.map((w, i) => (
                <span key={i}>
                  {i > 0 ? " " : null}
                  <span className="slt-word">{w}</span>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
      <div className="slt-rail" aria-hidden="true" />
      <p className="slt-folio" aria-hidden="true">{folio}</p>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Scroll-linked type</title>
<!-- Newsreader from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(SLT_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; background: #efe5d1; }
  .slt-stage { height: 100%; --slt-base: ${base}; --slt-accent: ${accent}; --slt-fill: ${fill}; --slt-size: ${n(size)}px; --slt-len: 3; --slt-font: ${SLT_FONT}; }
${SLT_CSS}
</style>
</head>
<body>
<div class="slt-stage">
  <p class="slt-head" aria-hidden="true">Notes from the estuary</p>
  <div class="slt-scroll" tabindex="0" role="region" aria-label="Scroll to read the passage">
    <div class="slt-track">
      <div class="slt-pin">
        <p class="slt-text">${wordsHtml}</p>
      </div>
    </div>
  </div>
  <div class="slt-rail" aria-hidden="true"></div>
  <p class="slt-folio" aria-hidden="true">41</p>
</div>
<script>
(() => {
${toJs(SLT_ENGINE)}
  const stage = document.querySelector(".slt-stage");
  // autoplay: reads on a slow loop until the visitor scrolls the panel.
  mountReading(stage, stage.querySelector(".slt-scroll"), { base: "${base}", accent: "${accent}", fill: "${fill}", effect: "${effect}", spread: ${n(spread)}, autoplay: true });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy scroll-linked-type.tsx into your components folder.",
    "It loads Newsreader from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <ScrollLinkedType /> inside an element with a fixed height; the component scrolls inside that height.",
    "Pass autoplay={false} to follow scroll only, or autoplay=\"always\" for a non-scrolling hero.",
  ],
  usage: `<div className="h-[70vh]">\n  <ScrollLinkedType effect="rise" runningHead="Notes from the estuary" />\n</div>`,
  accessibility:
    "The passage is ordinary text, read normally by screen readers regardless of scroll position; the running head, folio and progress rail are aria-hidden. The scroll panel is a labelled region with tabIndex 0, so keyboard users can focus it and scroll with arrow keys, Page Up/Down and Space. It never captures page scroll (overscroll-behavior: contain). With prefers-reduced-motion the rise and blur motions are dropped and autoplay shows a still, partly read page.",
  browserNotes:
    "position: sticky inside a scroll container, a passive scroll listener, color-mix(), text-wrap: pretty (ignored where unsupported) and container query units: Chrome and Edge 111+, Firefox 113+, Safari 16.4+.",
  tags: ["scroll", "reveal", "reading", "paragraph", "storytelling", "editorial"],
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  tone: "light",
};
