import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "title", label: "Title", type: "text", default: "Atlas of light", maxLength: 28 },
  { name: "accent", label: "Ink colour", type: "color", default: "#1e3f36" },
  {
    name: "foil",
    label: "Foil",
    type: "select",
    options: [
      { value: "gold", label: "Gold" },
      { value: "silver", label: "Silver" },
      { value: "copper", label: "Copper" },
    ],
    default: "gold",
  },
  { name: "maxTilt", label: "Max tilt", type: "range", min: 4, max: 30, step: 1, default: 18, unit: "°" },
  { name: "depth", label: "Layer depth", type: "range", min: 0, max: 90, step: 1, default: 46, unit: "px" },
  { name: "glare", label: "Light sheen", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "radius", label: "Corner radius", type: "range", min: 0, max: 36, step: 1, default: 14, unit: "px" },
];

/** Foil inks: dark, mid, light. */
export const TC_FOILS: Record<string, [string, string, string]> = {
  gold: ["#6f511b", "#c99f45", "#fff1c4"],
  silver: ["#575c66", "#b4bac4", "#fbfcff"],
  copper: ["#66301a", "#c2683d", "#ffdcc0"],
};

/* ------------------------------------------------------------ artwork */

function circlePath(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}Z`;
}

function sealSvg(): string {
  const pts: string[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    const r = 46.5 + 2.6 * Math.cos(a * 22);
    pts.push(`${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`);
  }
  const star: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 10 : 25;
    star.push(`${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`);
  }
  const d = `M${pts.join("L")}Z${circlePath(50, 50, 38)}${circlePath(50, 50, 34.5)}M${star.join("L")}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill-rule="evenodd" d="${d}"/></svg>`;
}

const SEAL_MASK = `url("data:image/svg+xml,${encodeURIComponent(sealSvg())}")`;
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.35 0 0 0 0 0.27 0 0 0 0 0.18 0 0 0 .55 0"/></filter><rect width="160" height="160" filter="url(#g)"/></svg>',
)}")`;

/** The letterpress print. Ink is currentColor; the sun takes the warm accent. */
export const TC_ART = `<svg viewBox="0 0 200 172" preserveAspectRatio="xMidYMid slice">
<rect x="0" y="0" width="200" height="172" fill="currentColor" fill-opacity="0.06"/>
<g fill="none" stroke="currentColor" stroke-linecap="round">
<path d="M18 104A82 82 0 0 1 182 104" stroke-width="1" stroke-opacity="0.35"/>
<path d="M30 104A70 70 0 0 1 170 104" stroke-width="1.2" stroke-opacity="0.5"/>
<path d="M42 104A58 58 0 0 1 158 104" stroke-width="1.4" stroke-opacity="0.68"/>
<path d="M54 104A46 46 0 0 1 146 104" stroke-width="1.6" stroke-opacity="0.85"/>
</g>
<circle cx="100" cy="104" r="34" fill="#c8562f"/>
<circle cx="100" cy="104" r="34" fill="url(#tc-sun)"/>
<defs><linearGradient id="tc-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a15c"/><stop offset="1" stop-color="#c8562f" stop-opacity="0"/></linearGradient></defs>
<path d="M0 112C34 98 62 110 94 106C128 102 158 92 200 106L200 172L0 172Z" fill="currentColor" fill-opacity="0.55"/>
<path d="M0 128C42 116 76 128 112 122C146 116 172 118 200 126L200 172L0 172Z" fill="currentColor"/>
<g stroke="#f6efe2" stroke-opacity="0.22" stroke-width="0.8" fill="none">
<path d="M0 140C50 132 110 142 200 134"/><path d="M0 150C60 142 120 152 200 145"/><path d="M0 160C70 153 130 162 200 156"/>
</g>
<g fill="currentColor"><circle cx="34" cy="34" r="1.4"/><circle cx="160" cy="26" r="1.1"/><circle cx="128" cy="44" r="0.9"/><circle cx="62" cy="20" r="1"/><circle cx="176" cy="58" r="0.9"/></g>
</svg>`;

/** JSX version of the artwork markup. */
function artJsx(): string {
  return TC_ART.replace(/\s([a-z]+)-([a-z])([a-z]*)=/g, (_m, a: string, b: string, c: string) => ` ${a}${b.toUpperCase()}${c}=`);
}

/* ------------------------------------------------------------ styles */

/**
 * Set vars: --ink, --fa/--fb/--fc (foil), --d (depth px), --rr (radius as a fraction of card height).
 * The engine writes --rx, --ry, --lx, --ly, --fx, --shine on the card and --sx, --sy on the set.
 */
export const TC_CSS = `.tc-set { --ch: min(78cqh, 84cqw); position: relative; display: grid; place-items: center; overflow: hidden; container-type: size; perspective: 1200px; touch-action: pan-y; isolation: isolate;
  background: radial-gradient(70% 62% at 26% 14%, rgba(255,247,232,.8), transparent 62%), radial-gradient(120% 70% at 50% 112%, rgba(74,54,36,.38), transparent 62%), linear-gradient(180deg, #dbcfbe 0%, #cfc1ad 55%, #bcab95 100%); }
.tc-set::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3; background: radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(52,36,22,.34)), ${GRAIN}; background-size: auto, 160px 160px; opacity: .9; mix-blend-mode: multiply; }
.tc-cast, .tc-contact { position: absolute; left: 50%; top: 50%; pointer-events: none; }
.tc-cast { width: calc(var(--ch) * .7); height: var(--ch); border-radius: calc(var(--ch) * var(--rr)); background: rgba(58,40,24,.42); filter: blur(calc(var(--ch) * .06));
  translate: calc(-50% + var(--ch) * .07 + var(--sx, 0px) * 2.2) calc(-50% + var(--ch) * .09 + var(--sy, 0px) * 2); }
.tc-contact { width: calc(var(--ch) * .74); height: calc(var(--ch) * .09); border-radius: 50%; background: radial-gradient(closest-side, rgba(40,26,14,.55), transparent); filter: blur(4px);
  translate: calc(-50% + var(--sx, 0px)) calc(var(--ch) * .47 + var(--sy, 0px)); }
.tc-card { position: relative; height: var(--ch); aspect-ratio: 5 / 7; border-radius: calc(var(--ch) * var(--rr)); transform-style: preserve-3d; color: var(--ink); cursor: grab;
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); outline-offset: 10px; }
.tc-card > * { position: absolute; border-radius: inherit; }
.tc-edge { inset: 0; background: #b9a68a; transform: translateZ(-3px); box-shadow: 0 0 0 1px rgba(80,60,36,.25); }
.tc-face { inset: 0; background: radial-gradient(110% 80% at var(--lx, 30%) var(--ly, 20%), rgba(255,255,255,.62), transparent 58%), ${GRAIN}, linear-gradient(162deg, #faf5ea, #efe5d4 58%, #e3d5bf);
  background-size: auto, 160px 160px, auto; box-shadow: inset 0 0 0 1px rgba(255,255,255,.7), inset 0 -2px 0 rgba(120,92,58,.18); }
.tc-art { left: 8%; right: 8%; top: 6.5%; height: 52%; border-radius: calc(var(--ch) * var(--rr) * .55); overflow: hidden; transform: translateZ(calc(var(--d) * .22));
  box-shadow: inset 0 0 0 1.5px var(--ink), 0 1px 0 rgba(255,255,255,.6); }
.tc-art svg { display: block; width: 100%; height: 100%; mix-blend-mode: multiply; }
.tc-seal { right: 5%; top: 47%; width: 27%; aspect-ratio: 1; border-radius: 50%; transform: translateZ(calc(var(--d) * .6)) rotate(-12deg);
  background: linear-gradient(120deg, var(--fa) 0%, var(--fb) 20%, var(--fc) 32%, var(--fb) 44%, var(--fa) 56%, var(--fb) 70%, var(--fc) 84%, var(--fb) 100%); background-size: 280% 280%; background-position: var(--fx, 50%) 50%;
  -webkit-mask: ${SEAL_MASK} center / contain no-repeat; mask: ${SEAL_MASK} center / contain no-repeat; filter: drop-shadow(0 2px 1px rgba(60,40,10,.35)); }
.tc-copy { left: 9%; right: 9%; bottom: 7.5%; transform: translateZ(calc(var(--d) * .42)); }
.tc-rule { display: block; width: 34%; height: 2px; margin-bottom: calc(var(--ch) * .03); border-radius: 2px; background: linear-gradient(90deg, var(--fa), var(--fc), var(--fb)); background-size: 220% 100%; background-position: var(--fx, 50%) 0; }
.tc-title { margin: 0; font-family: var(--tc-font, inherit); font-weight: 650; font-size: calc(var(--ch) * .088); line-height: 1; letter-spacing: -0.035em; text-wrap: balance; }
.tc-caption { margin: calc(var(--ch) * .022) 0 0; font-size: calc(var(--ch) * .038); line-height: 1.3; opacity: .72; }
.tc-glare { inset: 0; pointer-events: none; transform: translateZ(calc(var(--d) * .7 + 1px)); opacity: var(--shine, 0); mix-blend-mode: soft-light;
  background: radial-gradient(70% 55% at var(--lx, 30%) var(--ly, 20%), rgba(255,255,255,.95), transparent 60%), linear-gradient(115deg, transparent 38%, rgba(255,255,255,.55) calc(var(--fx, 50%) * .3 + 32%), transparent 62%); }
@media (prefers-reduced-motion: reduce) { .tc-card { cursor: default; } }`;

export const OPTIONS_TYPE = `interface TiltCardOptions {
  /** Degrees of tilt at the edge of the card. */
  maxTilt: number;
  /** 0 – 1: strength of the moving light sheen. */
  glare: number;
  /** Sway on a slow loop until a pointer or key arrives. */
  demo: boolean;
}`;

export const ENGINE = `function mountTiltCard(set/*: HTMLElement*/, card/*: HTMLElement*/, o/*: TiltCardOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limit = reduced ? o.maxTilt * 0.35 : o.maxTilt;
  const target = { x: 0, y: 0 };
  // x, vx, y, vy
  const st = [0, 0, 0, 0];
  let active = false;
  let idle = o.demo ? 99 : 0;
  let clock = 1.2;
  let raf = 0;
  let last = 0;
  let onScreen = true;

  function apply() {
    const x = st[0];
    const y = st[2];
    card.style.setProperty("--rx", (-y * limit).toFixed(2) + "deg");
    card.style.setProperty("--ry", (x * limit).toFixed(2) + "deg");
    card.style.setProperty("--lx", (30 - x * 42).toFixed(1) + "%");
    card.style.setProperty("--ly", (20 - y * 34).toFixed(1) + "%");
    card.style.setProperty("--fx", (50 + x * 60 + y * 28).toFixed(1) + "%");
    card.style.setProperty("--shine", (o.glare * (0.45 + 0.55 * Math.min(1, Math.hypot(x, y)))).toFixed(3));
    set.style.setProperty("--sx", (-x * 12).toFixed(1) + "px");
    set.style.setProperty("--sy", (y * 6).toFixed(1) + "px");
  }
  function demoing() {
    return o.demo && !active && idle > 2.5 && !reduced;
  }
  function step(dt/*: number*/) {
    clock += dt;
    idle += dt;
    let tx = active ? target.x : 0;
    let ty = active ? target.y : 0;
    if (demoing()) {
      // A slow figure-of-eight that pauses near the corners, like a hand turning the card to the light.
      tx = Math.sin(clock * 0.62) * 0.8;
      ty = Math.sin(clock * 1.24 + 0.6) * 0.42;
    }
    for (let i = 0; i < 4; i += 2) {
      const goal = i === 0 ? tx : ty;
      st[i + 1] += (140 * (goal - st[i]) - 11 * st[i + 1]) * dt;
      st[i] += st[i + 1] * dt;
    }
    apply();
    const settled = Math.abs(st[1]) + Math.abs(st[3]) < 0.002 && Math.abs(st[0] - tx) + Math.abs(st[2] - ty) < 0.002;
    return !settled || demoing() || (o.demo && !active);
  }
  function tick(now/*: number*/) {
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    raf = step(dt) ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function aim(x/*: number*/, y/*: number*/) {
    target.x = Math.max(-1, Math.min(1, x));
    target.y = Math.max(-1, Math.min(1, y));
    active = true;
    idle = 0;
    if (reduced) {
      st[0] = target.x;
      st[2] = target.y;
      apply();
    } else play();
  }
  function release() {
    active = false;
    idle = 0;
    if (reduced) {
      st[0] = 0;
      st[2] = 0;
      apply();
    } else play();
  }
  function move(e/*: PointerEvent*/) {
    const r = set.getBoundingClientRect();
    const span = Math.max(40, card.offsetWidth * 0.8);
    aim((e.clientX - (r.left + r.width / 2)) / span, (e.clientY - (r.top + r.height / 2)) / (span * 1.3));
  }
  function key(e/*: KeyboardEvent*/) {
    const k = 0.35;
    if (e.key === "ArrowLeft") aim(target.x - k, target.y);
    else if (e.key === "ArrowRight") aim(target.x + k, target.y);
    else if (e.key === "ArrowUp") aim(target.x, target.y - k);
    else if (e.key === "ArrowDown") aim(target.x, target.y + k);
    else if (e.key === "Escape" || e.key === "Home") {
      target.x = 0;
      target.y = 0;
      release();
    } else return;
    e.preventDefault();
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(set);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  set.addEventListener("pointermove", move);
  set.addEventListener("pointerdown", move);
  set.addEventListener("pointerleave", release);
  set.addEventListener("pointercancel", release);
  card.addEventListener("keydown", key);
  card.addEventListener("blur", release);
  if (reduced && o.demo) {
    // A composed still: turned a little toward the light.
    st[0] = 0.45;
    st[2] = -0.25;
  }
  apply();
  play();
  return () => {
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    set.removeEventListener("pointermove", move);
    set.removeEventListener("pointerdown", move);
    set.removeEventListener("pointerleave", release);
    set.removeEventListener("pointercancel", release);
    card.removeEventListener("keydown", key);
    card.removeEventListener("blur", release);
  };
}`;

export function tcVars(ink: string, foil: string, depth: number, radius: number): Record<string, string> {
  const f = TC_FOILS[foil] ?? TC_FOILS.gold;
  return { "--ink": ink, "--fa": f[0], "--fb": f[1], "--fc": f[2], "--d": `${n(depth, 1)}px`, "--rr": n(radius / 400, 4) };
}

export const TC_CAPTION = "Spring folio, no. 07 of 120";

export const entry: LibraryEntry = {
  key: "tilt-card-3d",
  name: "Tilt card 3D",
  group: "interactive",
  summary: "A letterpress art-print card with a foil seal that turns toward the pointer on a spring, catching a moving light.",
  description:
    "This is a collector's card photographed on a warm stone sweep. The cotton-paper face carries a two-colour letterpress print, a foil seal and a set title. Each layer sits at its own depth inside a real CSS 3D scene, so the print, the seal and the type separate as the card turns, and the paper edge shows its thickness.\n\nThe tilt runs on a damped spring with a little overshoot. Light comes from the upper left: a soft key light slides across the paper, a sheen moves through the foil like real metal leaf, and both the contact shadow and the long cast shadow on the backdrop move against the tilt. Choose gold, silver or copper foil and your own ink colour.\n\nThe card follows mouse, pen and touch and is focusable: arrow keys turn it and Escape levels it. An optional demo mode turns it slowly to the light until someone reaches for it.",
  controls,
  generate(values) {
    const title = str(values, "title", "Atlas of light") || "Atlas of light";
    const ink = color(values, "accent", "#1e3f36");
    const foilRaw = str(values, "foil", "gold");
    const foil = TC_FOILS[foilRaw] ? foilRaw : "gold";
    const maxTilt = num(values, "maxTilt", 18);
    const depth = num(values, "depth", 46);
    const glare = num(values, "glare", 0.7);
    const radius = num(values, "radius", 14);
    const vars = tcVars(ink, foil, depth, radius);
    const styleAttr = Object.entries(vars)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ");

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const CSS = ${lit(TC_CSS)};

const FOILS = {
  gold: ["#6f511b", "#c99f45", "#fff1c4"],
  silver: ["#575c66", "#b4bac4", "#fbfcff"],
  copper: ["#66301a", "#c2683d", "#ffdcc0"],
} as const;

${OPTIONS_TYPE}

${toTs(ENGINE)}

export interface TiltCard3DProps {
  title?: string;
  caption?: string;
  /** Colour of the letterpress ink and the type. */
  ink?: string;
  foil?: keyof typeof FOILS;
  /** Degrees of tilt at the edge of the card. */
  maxTilt?: number;
  /** How far the layers separate, in px. */
  depth?: number;
  /** 0 – 1: strength of the moving light sheen. */
  glare?: number;
  /** Corner radius in px at a 400px-tall card; scales with the card. */
  radius?: number;
  /** Turns slowly to the light until a pointer or key arrives. */
  demo?: boolean;
  className?: string;
}

export function TiltCard3D({
  title = ${lit(title)},
  caption = ${lit(TC_CAPTION)},
  ink = "${ink}",
  foil = "${foil}",
  maxTilt = ${n(maxTilt)},
  depth = ${n(depth)},
  glare = ${n(glare)},
  radius = ${n(radius)},
  demo = false,
  className,
}: TiltCard3DProps) {
  const setRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const set = setRef.current;
    const card = cardRef.current;
    if (!set || !card) return;
    return mountTiltCard(set, card, { maxTilt, glare, demo });
  }, [maxTilt, glare, demo]);

  const f = FOILS[foil];
  const vars = { "--ink": ink, "--fa": f[0], "--fb": f[1], "--fc": f[2], "--d": depth + "px", "--rr": radius / 400, minHeight: 460 } as CSSProperties;

  return (
    <div ref={setRef} className={"tc-set " + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <div className="tc-cast" aria-hidden="true" />
      <div className="tc-contact" aria-hidden="true" />
      <div ref={cardRef} className="tc-card" tabIndex={0} role="group" aria-label={title + " card. Use the arrow keys to tilt it and Escape to level it."}>
        <div className="tc-edge" aria-hidden="true" />
        <div className="tc-face" aria-hidden="true" />
        <div className="tc-art" aria-hidden="true">
          ${artJsx().replace(/\n/g, "\n          ")}
        </div>
        <div className="tc-seal" aria-hidden="true" />
        <div className="tc-copy">
          <span className="tc-rule" aria-hidden="true" />
          <p className="tc-title">{title}</p>
          <p className="tc-caption">{caption}</p>
        </div>
        <div className="tc-glare" aria-hidden="true" />
      </div>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(title)}</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  body > .tc-set { height: 100%; min-height: 460px; }
${TC_CSS}
</style>
</head>
<body>
<div class="tc-set" style="${styleAttr}">
  <div class="tc-cast" aria-hidden="true"></div>
  <div class="tc-contact" aria-hidden="true"></div>
  <div class="tc-card" tabindex="0" role="group" aria-label="${html(title)} card. Use the arrow keys to tilt it and Escape to level it.">
    <div class="tc-edge" aria-hidden="true"></div>
    <div class="tc-face" aria-hidden="true"></div>
    <div class="tc-art" aria-hidden="true">${TC_ART}</div>
    <div class="tc-seal" aria-hidden="true"></div>
    <div class="tc-copy">
      <span class="tc-rule" aria-hidden="true"></span>
      <p class="tc-title">${html(title)}</p>
      <p class="tc-caption">${html(TC_CAPTION)}</p>
    </div>
    <div class="tc-glare" aria-hidden="true"></div>
  </div>
</div>
<script>
(() => {
${toJs(ENGINE)}
  const set = document.querySelector(".tc-set");
  mountTiltCard(set, set.querySelector(".tc-card"), { maxTilt: ${n(maxTilt)}, glare: ${n(glare)}, demo: false });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy tilt-card-3d.tsx into your components folder.",
    "Render <TiltCard3D /> in a container with a height; the stone set fills it. Pass your own title, caption, ink and foil.",
  ],
  usage: `<TiltCard3D className="h-[560px]" title="Atlas of light" caption="Spring folio, no. 07 of 120" foil="gold" />`,
  accessibility:
    "The card is focusable with a visible focus ring and an aria-label that explains the controls: arrow keys tilt it and Escape levels it. The title and caption are real text; the print, seal, shadows and light are aria-hidden. With prefers-reduced-motion the tilt is limited to about a third of its range and snaps instead of springing, and the demo sway is replaced by a still, slightly turned pose. The animation loop sleeps when the card is at rest, off screen or in a hidden tab.",
  browserNotes:
    "Needs CSS 3D transforms with transform-style: preserve-3d, container query units, CSS masks and mix-blend-mode. Works in current Chrome, Edge, Firefox and Safari 16+. Avoid overflow: hidden, opacity or filters on the card itself, which flatten the 3D layers.",
  tags: ["card", "3d", "tilt", "parallax", "foil", "letterpress", "spring"],
  tier: "free",
  tone: "light",
  featured: true,
};
