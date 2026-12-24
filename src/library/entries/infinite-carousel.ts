import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num, str } from "./_shared";

const controls: ControlDef[] = [
  { name: "speed", label: "Speed", type: "range", min: 10, max: 160, step: 5, default: 45, unit: "px/s" },
  {
    name: "direction",
    label: "Direction",
    type: "select",
    options: [
      { value: "left", label: "Scroll left" },
      { value: "right", label: "Scroll right" },
    ],
    default: "left",
  },
  { name: "gap", label: "Gap", type: "range", min: 8, max: 64, step: 2, default: 16, unit: "px" },
  { name: "accent", label: "Lead ink", type: "color", default: "#e4572e" },
  {
    name: "tileStyle",
    label: "Tile style",
    type: "select",
    options: [
      { value: "solid", label: "Printed stock" },
      { value: "outline", label: "Blind deboss" },
      { value: "plain", label: "Ink only" },
    ],
    default: "solid",
  },
  { name: "tilt", label: "Perspective tilt", type: "range", min: 0, max: 30, step: 1, default: 16, unit: "°" },
  { name: "fadeEdges", label: "Fade edges", type: "toggle", default: true },
];

/** Fictional studio marks. Glyphs are single white SVG paths on a 24-unit grid. */
export const IC_BRANDS: { name: string; tag: string; glyph: string }[] = [
  { name: "Paperkite", tag: "Editorial", glyph: "M12 3 21 20H3Z" },
  { name: "Orbitwell", tag: "Space tech", glyph: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Zm0 4a5 5 0 1 1 0 10a5 5 0 1 1 0-10Z" },
  { name: "Fernstack", tag: "Climate", glyph: "M3 3h8v18H3Zm10 0h8v18h-8Z" },
  { name: "Kilnworks", tag: "Ceramics", glyph: "M12 2 22 12 12 22 2 12Z" },
  { name: "Tidepool", tag: "Ocean data", glyph: "M2 13c3-6 6-6 10 0s7 6 10 0v8H2Z" },
  { name: "Moth Studio", tag: "Type foundry", glyph: "M6 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6Zm6 0a3 3 0 1 0 0 6a3 3 0 1 0 0-6Zm6 0a3 3 0 1 0 0 6a3 3 0 1 0 0-6Z" },
  { name: "Brightvale", tag: "Energy", glyph: "M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" },
  { name: "Monoform", tag: "Furniture", glyph: "M4 21V12a8 8 0 0 1 16 0v9h-5v-9a3 3 0 0 0-6 0v9Z" },
  { name: "Quillfield", tag: "Publishing", glyph: "M4 4h16v4H4Zm0 6h10v4H4Zm0 6h16v4H4Z" },
  { name: "Lanternhaus", tag: "Hospitality", glyph: "M12 2c4 4 6 7 6 11a6 6 0 0 1-12 0c0-4 2-7 6-11Z" },
];

/**
 * Printed card stock for tile i: a fixed letterpress palette (cream stock, ink, cobalt, ochre)
 * plus your lead ink, arranged so neighbouring cards never repeat. `a` is the stock, `b` the ink.
 */
export function icTile(accent: string, i: number): { a: string; b: string } {
  const CREAM = "#f7f1e4";
  const INK = "#1f2330";
  const pairs = [
    { a: accent, b: CREAM },
    { a: CREAM, b: INK },
    { a: "#2f4cae", b: CREAM },
    { a: "#e8b54a", b: INK },
    { a: CREAM, b: accent },
    { a: INK, b: "#e8b54a" },
  ];
  return pairs[i % pairs.length];
}

/** Rows: brand offset, speed multiplier, direction sign relative to the chosen direction. */
export const IC_ROWS: [number, number, number][] = [
  [0, 1, 1],
  [3, 0.78, -1],
  [6, 1.16, 1],
];

export const CAROUSEL_CSS = `.ic-root { overflow: hidden; container-type: size; color: #1f2330; background: radial-gradient(80% 70% at 16% 6%, #fbf8f1, transparent 60%), radial-gradient(60% 50% at 80% 90%, color-mix(in srgb, var(--ic-glow) 12%, transparent), transparent 70%), linear-gradient(170deg, #eee7da, #d9cfbf); }
.ic-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
.ic-view { position: absolute; inset: 0; }
.ic-view.is-faded { -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); }
.ic-plane { position: absolute; inset: -14% -24%; display: flex; flex-direction: column; justify-content: center; gap: var(--ic-gap); transform: perspective(1100px) rotateX(var(--ic-tilt)) rotateZ(calc(var(--ic-tilt) * -0.4)); }
.ic-track { display: flex; width: max-content; will-change: transform; }
.ic-list { display: flex; gap: var(--ic-gap); margin: 0; padding: 0 var(--ic-gap) 0 0; list-style: none; }
.ic-tile { position: relative; flex: none; box-sizing: border-box; height: clamp(62px, 25cqh, 136px); aspect-ratio: 1.72; padding: clamp(10px, 3.4cqh, 18px); border-radius: clamp(12px, 4cqh, 22px); display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; color: var(--b); transition: transform .8s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); }
.ic-tile:hover { transform: translateY(-8px) rotate(-1.5deg); }
.ic-tile svg { width: clamp(18px, 6.5cqh, 34px); height: auto; fill: currentColor; position: relative; }
.ic-name { position: relative; display: block; font-weight: 650; letter-spacing: -0.02em; font-size: clamp(12px, 4.4cqh, 22px); line-height: 1.05; white-space: nowrap; }
.ic-tag { position: relative; display: block; margin-top: .2em; font-size: clamp(9px, 2.6cqh, 13px); opacity: .78; white-space: nowrap; }
.ic-solid { background: var(--a); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), inset 0 0 0 1px rgba(0,0,0,.05), 0 1px 1px rgba(70,50,30,.28), 0 10px 14px -8px rgba(70,50,30,.38), 0 26px 34px -24px rgba(70,50,30,.45); }
.ic-solid svg { filter: drop-shadow(0 1px 0 rgba(255,255,255,.25)) drop-shadow(0 -1px 0 rgba(0,0,0,.18)); }
.ic-solid::before { content: ""; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.22), transparent 45%, rgba(0,0,0,.08)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; opacity: .9; }
.ic-outline { color: #1f2330; background: #f7f1e4; box-shadow: inset 2px 2px 4px rgba(90,70,40,.18), inset -2px -2px 4px rgba(255,255,255,.7), 0 1px 1px rgba(70,50,30,.2), 0 14px 20px -14px rgba(70,50,30,.4); }
.ic-outline svg { color: #d9cdb6; filter: drop-shadow(1px 1px 0 rgba(255,255,255,.9)) drop-shadow(-1px -1px 0 rgba(90,70,40,.35)); }
.ic-plain { padding-inline: 0; aspect-ratio: auto; justify-content: center; }
.ic-plain { color: #1f2330; }
.ic-plain svg { color: var(--ic-glow); }
.ic-shade { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(80,60,40,.32)); }
.ic-pause { position: absolute; right: 14px; bottom: 14px; z-index: 2; border: 0; border-radius: 999px; padding: 8px 15px; font: inherit; font-size: 12px; font-weight: 600; color: #f7f1e4; background: #1f2330; box-shadow: 0 8px 16px -8px rgba(40,30,20,.5); cursor: pointer; }
.ic-pause:hover { background: #343a4c; }
.ic-pause:focus-visible { outline: 2px solid #1f2330; outline-offset: 3px; }`;

/** The lead ink, used for the plain style's marks and a faint warm bounce light on the table. */
export function icGlow(accent: string): string {
  return accent;
}

export const entry: LibraryEntry = {
  key: "infinite-carousel",
  name: "Infinite carousel",
  group: "interactive",
  summary: "A letterpress client wall: printed cards in five inks drift across a paper table in three opposing rows, with a visible pause button.",
  description:
    "Three rows of brand tiles stream past on a plane tilted toward the viewer, alternating direction and speed so the wall feels deep and alive. The concept is a print studio's wall of client cards: each tile is a letterpress card on coloured stock (cream, ink, cobalt, ochre and your lead ink), with paper grain, a raking light from the left and a soft contact shadow on the table. A blind-debossed style and an ink-only style are one switch away, and cards lift on a spring when hovered.\n\nEach row moves a single track by a measured period, so the loop point is exact at any gap, font or container width. Every track holds three copies of its list: the first row's first copy is the real, readable list and everything else is aria-hidden, so screen readers hear each brand once.\n\nMotion is driven by requestAnimationFrame, so speed is a true pixels-per-second value and pausing freezes the wall exactly where it is. It halts on hover, while anything inside has keyboard focus, when it scrolls off screen and when the tab is hidden, and a visible pause button satisfies WCAG 2.2.2.",
  controls,
  generate(values) {
    const speed = num(values, "speed", 45);
    const dirValue = str(values, "direction", "left") === "right" ? "right" : "left";
    const gap = num(values, "gap", 16);
    const accent = color(values, "accent", "#e4572e");
    const tileStyleRaw = str(values, "tileStyle", "solid");
    const tileStyle = ["outline", "solid", "plain"].includes(tileStyleRaw) ? tileStyleRaw : "solid";
    const tilt = num(values, "tilt", 16);
    const fade = bool(values, "fadeEdges", true);
    const brands = IC_BRANDS.map((b, i) => ({ ...b, ...icTile(accent, i) }));
    const brandsLit = brands
      .map((b) => `  { name: ${JSON.stringify(b.name)}, tag: ${JSON.stringify(b.tag)}, a: "${b.a}", b: "${b.b}", glyph: "${b.glyph}" },`)
      .join("\n");
    const rowsLit = JSON.stringify(IC_ROWS);
    const glow = icGlow(accent);

    const react = `"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CarouselItem {
  name: string;
  tag: string;
  /** Gradient stops for the tile. */
  a: string;
  b: string;
  /** SVG path data on a 24 × 24 grid, filled with currentColor. */
  glyph: string;
}

export interface InfiniteCarouselProps {
  items?: CarouselItem[];
  /** Pixels per second for the first row. */
  speed?: number;
  direction?: "left" | "right";
  gap?: number;
  /** Degrees the wall leans back. 0 keeps it flat. */
  tilt?: number;
  tileStyle?: "solid" | "outline" | "plain";
  fadeEdges?: boolean;
  label?: string;
  className?: string;
}

const ITEMS: CarouselItem[] = [
${brandsLit}
];

/** [brand offset, speed multiplier, direction sign] per row. */
const ROWS: [number, number, number][] = ${rowsLit};

const CSS = ${JSON.stringify(CAROUSEL_CSS)};

export function InfiniteCarousel({
  items = ITEMS,
  speed = ${n(speed)},
  direction = "${dirValue}",
  gap = ${n(gap)},
  tilt = ${n(tilt)},
  tileStyle = "${tileStyle}",
  fadeEdges = ${fade},
  label = "Studios we work with",
  className,
}: InfiniteCarouselProps) {
  const [paused, setPaused] = useState(false);
  const viewRef = useRef<HTMLDivElement>(null);
  const holds = useRef({ hover: false, focus: false, paused: false });

  useEffect(() => {
    holds.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    // Reduced motion: start paused; visitors can opt in with the play button.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const tracks = Array.from(view.querySelectorAll<HTMLElement>(".ic-track"));
    const offsets = tracks.map(() => 0);
    const sign = direction === "right" ? -1 : 1;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const frame = (dt: number) => {
      const h = holds.current;
      const moving = !(h.hover || h.focus || h.paused);
      tracks.forEach((track, r) => {
        const period = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
        if (moving) offsets[r] += speed * ROWS[r][1] * ROWS[r][2] * sign * dt;
        if (period > 0) offsets[r] = ((offsets[r] % period) + period) % period;
        track.style.transform = "translate3d(" + (-offsets[r]).toFixed(2) + "px,0,0)";
      });
    };
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      frame(dt);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    // Stagger the rows so tiles never line up in columns.
    tracks.forEach((_, r) => (offsets[r] = r * 97));
    frame(0);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(view);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    play();
    return () => {
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [speed, direction]);

  const list = (offset: number, hidden: boolean, key: number) => (
    <ul key={key} className="ic-list" aria-hidden={hidden || undefined}>
      {items.map((_, i) => {
        const item = items[(i + offset) % items.length];
        return (
          <li key={i} className={"ic-tile ic-" + tileStyle} style={{ "--a": item.a, "--b": item.b } as CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.glyph} fillRule="evenodd" /></svg>
            <span>
              <span className="ic-name">{item.name}</span>
              <span className="ic-tag">{item.tag}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section
      className={"ic-root " + (className ?? "")}
      style={{ position: "relative", minHeight: 360, "--ic-gap": gap + "px", "--ic-tilt": tilt + "deg", "--ic-glow": "${glow}" } as CSSProperties}
    >
      <style>{CSS}</style>
      <div
        ref={viewRef}
        role="region"
        aria-label={label}
        className={"ic-view" + (fadeEdges ? " is-faded" : "")}
        onPointerEnter={() => (holds.current.hover = true)}
        onPointerLeave={() => (holds.current.hover = false)}
        onFocus={() => (holds.current.focus = true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) holds.current.focus = false;
        }}
      >
        <div className="ic-plane">
          {ROWS.map(([offset], r) => (
            <div key={r} className="ic-track">
              {[0, 1, 2].map((c) => list(offset, r > 0 || c > 0, c))}
            </div>
          ))}
        </div>
      </div>
      <div className="ic-shade" aria-hidden="true" />
      <button type="button" className="ic-pause" onClick={() => setPaused(!paused)}>
        {paused ? "Play carousel" : "Pause carousel"}
      </button>
    </section>
  );
}
`;

    const tileHtml = (offset: number) =>
      brands
        .map((_, i) => {
          const b = brands[(i + offset) % brands.length];
          return `<li class="ic-tile ic-${tileStyle}" style="--a: ${b.a}; --b: ${b.b}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.glyph}" fill-rule="evenodd"/></svg><span><span class="ic-name">${b.name}</span><span class="ic-tag">${b.tag}</span></span></li>`;
        })
        .join("\n        ");
    const rowsHtml = IC_ROWS.map(
      ([offset], r) =>
        `    <div class="ic-track">\n${[0, 1, 2].map((c) => `      <ul class="ic-list"${r > 0 || c > 0 ? ' aria-hidden="true"' : ""}>\n        ${tileHtml(offset)}\n      </ul>`).join("\n")}\n    </div>`,
    ).join("\n");

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Infinite carousel</title>
<style>
  html, body { margin: 0; height: 100%; background: #07080d; font-family: system-ui, sans-serif; }
  .ic-root { position: relative; height: 100%; min-height: 360px; --ic-gap: ${n(gap)}px; --ic-tilt: ${n(tilt)}deg; --ic-glow: ${glow}; }
${CAROUSEL_CSS}
</style>
</head>
<body>
<section class="ic-root">
  <div class="ic-view${fade ? " is-faded" : ""}" role="region" aria-label="Studios we work with">
  <div class="ic-plane">
${rowsHtml}
  </div>
  </div>
  <div class="ic-shade" aria-hidden="true"></div>
  <button type="button" class="ic-pause">Pause carousel</button>
</section>
<script>
(() => {
  const SPEED = ${n(speed)};
  const SIGN = ${dirValue === "right" ? -1 : 1};
  const ROWS = ${rowsLit};
  const view = document.querySelector(".ic-view");
  const button = document.querySelector(".ic-pause");
  const tracks = Array.from(view.querySelectorAll(".ic-track"));
  const offsets = tracks.map((_, r) => r * 97);
  let hover = false, focus = false;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, last = 0, onScreen = true;
  function sync() { button.textContent = paused ? "Play carousel" : "Pause carousel"; }
  function frame(dt) {
    const moving = !(hover || focus || paused);
    tracks.forEach((track, r) => {
      const period = track.firstElementChild.offsetWidth;
      if (moving) offsets[r] += SPEED * ROWS[r][1] * ROWS[r][2] * SIGN * dt;
      if (period > 0) offsets[r] = ((offsets[r] % period) + period) % period;
      track.style.transform = "translate3d(" + (-offsets[r]).toFixed(2) + "px,0,0)";
    });
  }
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    frame(dt);
    raf = requestAnimationFrame(tick);
  }
  function play() { if (raf || !onScreen || document.hidden) return; last = 0; raf = requestAnimationFrame(tick); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  button.addEventListener("click", () => { paused = !paused; sync(); });
  view.addEventListener("pointerenter", () => (hover = true));
  view.addEventListener("pointerleave", () => (hover = false));
  view.addEventListener("focusin", () => (focus = true));
  view.addEventListener("focusout", (e) => { if (!view.contains(e.relatedTarget)) focus = false; });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : pause(); }).observe(view);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  sync();
  frame(0);
  play();
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy infinite-carousel.tsx into your components folder.",
    "Give the section a height, then pass your own items: a name, a tag, two gradient stops and a 24 × 24 SVG path for the mark.",
  ],
  usage: `<InfiniteCarousel className="h-[420px]" speed={45} tilt={16} tileStyle="solid" />`,
  accessibility:
    "A visible pause and play button (WCAG 2.2.2). Motion also stops on hover and while keyboard focus is inside the wall. Only the first copy of the first row is exposed to assistive technology; every duplicate is aria-hidden. With prefers-reduced-motion the carousel starts paused and visitors can opt in with the play button.",
  browserNotes:
    "Uses requestAnimationFrame, CSS 3D transforms, container query units for tile sizing and CSS mask-image for the edge fade. Works in all evergreen browsers (Safari 16+).",
  tags: ["marquee", "carousel", "logos", "ticker", "accessible", "3d"],
  tier: "free",
  tone: "light",
};
