import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

export const MT_SPRINGS: Record<string, { k: number; c: number }> = {
  wobbly: { k: 170, c: 7 },
  snappy: { k: 320, c: 24 },
};

export const MT_PALETTES: Record<string, string[]> = {
  primary: ["#d93a2f", "#1f5aa6", "#f0b21c", "#2a8649", "#e2662a"],
  sorbet: ["#ef8475", "#f2c65a", "#7fbcae", "#8fb6e2", "#f29fba"],
  ink: ["#23262d", "#23262d", "#c8392c", "#23262d", "#3b4250"],
};

const controls: ControlDef[] = [
  { name: "text", label: "Note", type: "text", default: "Back by six", maxLength: 28 },
  { name: "door", label: "Fridge door", type: "color", default: "#d3e2d6" },
  {
    name: "palette",
    label: "Letter set",
    type: "select",
    options: [
      { value: "primary", label: "Primary enamel" },
      { value: "sorbet", label: "Sorbet" },
      { value: "ink", label: "Ink with one red" },
    ],
    default: "primary",
  },
  { name: "strength", label: "Magnet strength", type: "range", min: 0.1, max: 1, step: 0.05, default: 0.6 },
  { name: "radius", label: "Field radius", type: "range", min: 80, max: 420, step: 10, default: 240, unit: "px" },
  {
    name: "spring",
    label: "Spring",
    type: "select",
    options: [
      { value: "wobbly", label: "Wobbly" },
      { value: "snappy", label: "Snappy" },
    ],
    default: "wobbly",
  },
  { name: "idle", label: "Magnet drifts on its own", type: "toggle", default: true },
];

export const MT_FONT_HREF = "https://fonts.googleapis.com/css2?family=Fredoka:wght@600&display=swap";
export const MT_FONT = `"Fredoka", "Arial Rounded MT Bold", "Nunito", ui-rounded, system-ui, sans-serif`;

/** Letter size (cqw) so the longest word fills about 78% of the door. */
export function mtFit(text: string): number {
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => Array.from(w).length));
  const total = Array.from(text).length || 1;
  return Number(Math.min(19, 80 / (longest * 0.62 + 0.6), 150 / (total * 0.6 + 1)).toFixed(2));
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2  0 0 0 0 .24  0 0 0 0 .22  0 0 0 .45 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Vars on .mt-root: --door, --fit (cqw), --mt-font. Letters carry --c (enamel colour). */
export const MT_CSS = `.mt-root { position: relative; overflow: hidden; isolation: isolate; container-type: size; display: grid; place-items: center; touch-action: none;
  background-color: var(--door);
  background-image: radial-gradient(75% 85% at 18% 6%, rgba(255,255,255,.55), transparent 60%), radial-gradient(90% 80% at 96% 100%, rgba(20, 40, 30, .22), transparent 62%),
    linear-gradient(180deg, transparent 0 15.6%, rgba(0,0,0,.16) 15.6% 16.4%, rgba(255,255,255,.5) 16.4% 16.9%, transparent 16.9%); }
.mt-root::after { content: ""; position: absolute; inset: 0; z-index: 6; pointer-events: none;
  background: radial-gradient(130% 100% at 45% 45%, transparent 60%, rgba(20, 34, 26, .2)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .8; }
.mt-handle { position: absolute; right: 4.5cqw; top: 26cqh; width: max(10px, 2.2cqw); height: 46cqh; border-radius: 99px; pointer-events: none;
  background: linear-gradient(90deg, color-mix(in srgb, var(--door) 70%, #fff) 0%, color-mix(in srgb, var(--door) 80%, #000) 55%, color-mix(in srgb, var(--door) 60%, #000) 100%);
  box-shadow: inset 1px 0 0 rgba(255,255,255,.6), .6cqw 1cqh 1.6cqw rgba(20, 40, 30, .35); }
.mt-slip { position: absolute; left: 7cqw; top: 4cqh; width: 15cqw; height: 9cqh; rotate: -4deg; pointer-events: none;
  background: #fbf8f0 repeating-linear-gradient(180deg, transparent 0 1.8cqh, rgba(70, 110, 160, .22) 1.8cqh calc(1.8cqh + 1px)); box-shadow: 0 1px 2px rgba(0,0,0,.18), 0 .8cqh 1.4cqh -.6cqh rgba(0,0,0,.22); }
.mt-slip::before { content: ""; position: absolute; left: 44%; top: -1.4cqh; width: max(9px, 2.6cqw); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ff8a7a, #d93a2f 55%, #9c221b); box-shadow: 0 .4cqh .8cqh rgba(0,0,0,.3); }
.mt-line { position: relative; z-index: 2; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 0 .32em; max-width: 82cqw; margin: 4cqh 4cqw 0 0;
  font-family: var(--mt-font); font-weight: 600; line-height: 1.02; font-size: min(calc(var(--fit) * 1cqw), 38cqh); }
.mt-word { display: inline-flex; white-space: nowrap; gap: .03em; }
.mt-letter { position: relative; display: inline-block; color: var(--c); will-change: transform; transform: rotate(var(--r, 0deg));
  text-shadow: 0 .02em 0 color-mix(in srgb, var(--c) 78%, #000), 0 .04em 0 color-mix(in srgb, var(--c) 66%, #000), 0 .055em 0 color-mix(in srgb, var(--c) 58%, #000);
  filter: drop-shadow(0 .05em .04em rgba(20, 36, 28, .3)); }
.mt-letter::before { content: attr(data-ch); position: absolute; inset: 0; pointer-events: none; text-shadow: none; color: transparent;
  background: linear-gradient(160deg, rgba(255,255,255,.75) 0%, rgba(255,255,255,.18) 30%, transparent 46%, transparent 80%, rgba(255,255,255,.2) 100%); -webkit-background-clip: text; background-clip: text; }
.mt-magnet { position: absolute; left: 0; top: 0; z-index: 4; width: max(32px, 7.6cqw); pointer-events: none; opacity: 0; transition: opacity .4s ease-out;
  filter: drop-shadow(.4cqw .9cqh .7cqw rgba(20, 36, 28, .35)); }
.mt-magnet svg { display: block; width: 100%; height: auto; }
.mt-magnet[data-on] { opacity: 1; }
.mt-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }`;

export const MT_MAGNET_SVG = `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M12 6v18a12 12 0 0 0 24 0V6" fill="none" stroke="#c9302a" stroke-width="10"/><path d="M12 6v18a12 12 0 0 0 24 0V6" fill="none" stroke="#ff7b6b" stroke-width="2.4" stroke-opacity=".55" transform="translate(-2.6 -1)"/><path d="M12 1v10M36 1v10" stroke="#d9dde0" stroke-width="10"/><path d="M8.6 1v10M32.6 1v10" stroke="#fff" stroke-width="1.6" stroke-opacity=".8"/></svg>`;

export const MT_OPTIONS_TYPE = `interface MagnetOptions {
  text: string;
  /** Enamel colours, cycled letter by letter. */
  palette: string[];
  /** 0 to 1: how far letters slide toward the magnet. */
  strength: number;
  /** Field radius in px at a 900px-wide door. */
  radius: number;
  spring: { k: number; c: number };
  /** A magnet drifts across the door when no pointer is present. */
  idle: boolean;
  magnetSvg: string;
}`;

/** Builds the letters and the magnet, then runs one spring per letter toward the magnet. */
export const MT_ENGINE = `function mountMagnets(root/*: HTMLElement*/, line/*: HTMLElement*/, o/*: MagnetOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters/*: HTMLElement[]*/ = [];
  const rest/*: number[]*/ = [];
  let i = 0;
  for (const word of o.text.split(/\\s+/).filter(Boolean)) {
    const wordEl = document.createElement("span");
    wordEl.className = "mt-word";
    for (const ch of Array.from(word)) {
      const el = document.createElement("span");
      el.className = "mt-letter";
      el.textContent = ch;
      el.setAttribute("data-ch", ch);
      el.style.setProperty("--c", o.palette[i % o.palette.length]);
      // Letters are never stuck on straight: a fixed, hand-placed tilt per letter.
      const tilt = (((i * 37 + 11) % 9) - 4) * 1.15;
      rest.push(tilt);
      el.style.transform = "rotate(" + tilt.toFixed(2) + "deg)";
      wordEl.appendChild(el);
      letters.push(el);
      i++;
    }
    line.appendChild(wordEl);
  }
  const magnet = document.createElement("div");
  magnet.className = "mt-magnet";
  magnet.innerHTML = o.magnetSvg;
  root.appendChild(magnet);
  const cleanupDom = () => {
    line.textContent = "";
    magnet.remove();
  };
  if (reduced) return cleanupDom;

  const s = letters.map(() => ({ hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
  const pointer = { x: 0, y: 0, active: false };
  const m = { x: 0, y: 0, vx: 0, vy: 0 };
  let w = 1;
  let h = 1;
  let field = o.radius;
  let mw = 30;
  let mh = 35;
  function measure() {
    const base = root.getBoundingClientRect();
    w = Math.max(1, base.width);
    h = Math.max(1, base.height);
    field = o.radius * Math.min(1.2, Math.max(0.4, w / 900));
    mw = magnet.offsetWidth;
    mh = magnet.offsetHeight;
    letters.forEach((el, j) => {
      const r = el.getBoundingClientRect();
      s[j].hx = r.left + r.width / 2 - base.left - s[j].x;
      s[j].hy = r.top + r.height / 2 - base.top - s[j].y;
    });
  }
  function step(t/*: number*/, dt/*: number*/) {
    let tx = 0;
    let ty = 0;
    let on = false;
    if (pointer.active) {
      tx = pointer.x;
      ty = pointer.y;
      on = true;
    } else if (o.idle) {
      // The magnet drifts along a slow figure-of-eight across the note.
      tx = w * (0.5 + 0.36 * Math.sin(t * 0.42));
      ty = h * (0.56 + 0.2 * Math.sin(t * 0.84 + 0.8));
      on = true;
    }
    if (on) {
      // The magnet itself trails the hand a little.
      m.vx += (-140 * (m.x - tx) - 18 * m.vx) * dt;
      m.vy += (-140 * (m.y - ty) - 18 * m.vy) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      magnet.setAttribute("data-on", "");
      const tiltM = Math.max(-18, Math.min(18, m.vx * 0.03));
      magnet.style.transform = "translate(" + (m.x - mw / 2).toFixed(1) + "px, " + (m.y - mh * 0.85).toFixed(1) + "px) rotate(" + tiltM.toFixed(2) + "deg)";
    } else {
      magnet.removeAttribute("data-on");
    }
    const reach = field * 0.28 * o.strength;
    for (let j = 0; j < s.length; j++) {
      const p = s[j];
      let gx = 0;
      let gy = 0;
      let gr = rest[j];
      let lift = 0;
      if (on) {
        const dx = m.x - p.hx;
        const dy = m.y - p.hy;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / field);
        lift = f * f;
        const pull = Math.min(d * 0.55, reach) * lift;
        gx = (dx / d) * pull;
        gy = (dy / d) * pull;
        gr = rest[j] * (1 - lift) + Math.max(-14, Math.min(14, dx * 0.09)) * lift;
      }
      const k = o.spring.k;
      const c = o.spring.c;
      p.vx += (-k * (p.x - gx) - c * p.vx) * dt;
      p.vy += (-k * (p.y - gy) - c * p.vy) * dt;
      p.vr += (-k * (p.r - gr) - c * p.vr) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      const lifted = Math.min(1, Math.hypot(p.x, p.y) / Math.max(1, reach));
      letters[j].style.transform =
        "translate(" + p.x.toFixed(2) + "px, " + p.y.toFixed(2) + "px) rotate(" + p.r.toFixed(2) + "deg) scale(" + (1 + lifted * 0.06).toFixed(3) + ")";
      letters[j].style.filter = "drop-shadow(" + (lifted * 0.05).toFixed(3) + "em " + (0.05 + lifted * 0.1).toFixed(3) + "em " + (0.04 + lifted * 0.1).toFixed(3) + "em rgba(20, 36, 28, " + (0.3 - lifted * 0.1).toFixed(3) + "))";
    }
  }
  const onMove = (e/*: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerdown", onMove);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointercancel", onLeave);
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  measure();
  if (document.fonts) void document.fonts.ready.then(measure);
  m.x = w * 0.5;
  m.y = h * 0.56;
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt / 2);
    step(time, dt / 2);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerdown", onMove);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointercancel", onLeave);
    cleanupDom();
  };
}`;

export const entry: LibraryEntry = {
  key: "magnetic-text",
  name: "Magnetic text",
  group: "typography",
  summary: "Enamel fridge-magnet letters spell a note on a sage door and slide, tilt and lift toward a horseshoe magnet.",
  description:
    "The headline is a note left on the fridge, spelled out in chunky enamel magnet letters, each one tilted the way a hand would stick it on. Bring the pointer over the door and it becomes a little red horseshoe magnet: letters inside its field slide toward it, swing to face it and lift off the door, their contact shadows growing as they rise. Pull the magnet away and every letter springs back to its spot with a wobble, a beat behind its neighbours.\n\nEach letter has its own spring for position and tilt, with a quadratic falloff so the pull feels like a field rather than a hover state. The letters are real glyphs in Fredoka, given thickness by a stacked edge, a glossy top highlight and a soft drop shadow. The door is powder-coated sage with a freezer seam, a side handle and a shopping-list slip held up by a round magnet.\n\nWith drift on, the magnet wanders across the door on its own when no pointer is present, so the piece stays alive in thumbnails and on touch screens. Pointer events cover mouse, pen and touch.",
  controls,
  generate(values) {
    const text = str(values, "text", "Back by six").trim() || "Back by six";
    const door = color(values, "door", "#d3e2d6");
    const paletteRaw = str(values, "palette", "primary");
    const paletteKey = MT_PALETTES[paletteRaw] ? paletteRaw : "primary";
    const palette = MT_PALETTES[paletteKey];
    const strength = num(values, "strength", 0.6);
    const radius = num(values, "radius", 240);
    const springRaw = str(values, "spring", "wobbly");
    const springKey = MT_SPRINGS[springRaw] ? springRaw : "wobbly";
    const spring = MT_SPRINGS[springKey];
    const idle = bool(values, "idle", true);
    const fit = mtFit(text);
    const paletteLit = `[${palette.map(lit).join(", ")}]`;
    const springLit = `{ k: ${spring.k}, c: ${spring.c} }`;

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * Magnetic text: an original DesignLike piece.
 * Fonts: Fredoka 600 loads once from Google Fonts. With next/font, load Fredoka, pass its name via --mt-font and delete FONT_HREF.
 */
const FONT_HREF = ${lit(MT_FONT_HREF)};

const CSS = ${lit(MT_CSS)};

const MAGNET_SVG = ${lit(MT_MAGNET_SVG)};

${MT_OPTIONS_TYPE}

${toTs(MT_ENGINE)}

export interface MagneticTextProps {
  text?: string;
  door?: string;
  palette?: string[];
  strength?: number;
  /** Field radius in px at a 900px-wide door. */
  radius?: number;
  spring?: { k: number; c: number };
  idle?: boolean;
  className?: string;
  style?: CSSProperties;
}

function fit(text: string): number {
  const longest = Math.max(1, ...text.split(/\\s+/).map((w) => Array.from(w).length));
  const total = Array.from(text).length || 1;
  return Number(Math.min(19, 80 / (longest * 0.62 + 0.6), 150 / (total * 0.6 + 1)).toFixed(2));
}

export function MagneticText({
  text = ${lit(text)},
  door = "${door}",
  palette = ${paletteLit},
  strength = ${n(strength)},
  radius = ${n(radius)},
  spring = ${springLit},
  idle = ${idle},
  className,
  style,
}: MagneticTextProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const paletteKey = palette.join(",");

  useEffect(() => {
    if (document.querySelector('link[href="' + FONT_HREF + '"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const line = lineRef.current;
    if (!root || !line) return;
    return mountMagnets(root, line, { text, palette: paletteKey.split(","), strength, radius, spring: { k: spring.k, c: spring.c }, idle, magnetSvg: MAGNET_SVG });
  }, [text, paletteKey, strength, radius, spring.k, spring.c, idle]);

  const vars = { minHeight: 320, "--door": door, "--fit": fit(text), "--mt-font": ${lit(MT_FONT)}, ...style } as CSSProperties;

  return (
    <div ref={rootRef} className={"mt-root " + (className ?? "")} style={vars}>
      <style>{CSS}</style>
      <div className="mt-slip" aria-hidden="true" />
      <div className="mt-handle" aria-hidden="true" />
      <span className="mt-sr">{text}</span>
      <div ref={lineRef} className="mt-line" aria-hidden="true" />
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Magnetic text</title>
<!-- Fredoka 600 from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(MT_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; }
  body > .mt-root { height: 100%; }
${MT_CSS}
</style>
</head>
<body>
<div class="mt-root" style="--door: ${door}; --fit: ${n(fit)}; --mt-font: ${html(MT_FONT)}">
  <div class="mt-slip" aria-hidden="true"></div>
  <div class="mt-handle" aria-hidden="true"></div>
  <span class="mt-sr">${html(text)}</span>
  <div class="mt-line" aria-hidden="true"></div>
</div>
<script>
(() => {
${toJs(MT_ENGINE)}
  const root = document.querySelector(".mt-root");
  mountMagnets(root, root.querySelector(".mt-line"), {
    text: ${lit(text)},
    palette: ${paletteLit},
    strength: ${n(strength)},
    radius: ${n(radius)},
    spring: ${springLit},
    idle: ${idle},
    magnetSvg: ${lit(MT_MAGNET_SVG)},
  });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy magnetic-text.tsx into your components folder.",
    "It loads Fredoka from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <MagneticText /> inside a container with a width and height.",
  ],
  usage: `<MagneticText className="h-[440px]" text="Back by six" door="#d3e2d6" />`,
  accessibility:
    "The note is read once from a visually hidden copy; the magnet letters, the magnet and the props are aria-hidden. The effect is decorative and needs no interaction to read. With prefers-reduced-motion the letters rest in place at their hand-placed tilts, no magnet appears and no loop runs. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "Pointer events, CSS container query units, color-mix() and background-clip: text. Current Chrome, Edge, Firefox and Safari 16+. Without the web font it falls back to Arial Rounded or the system rounded face.",
  tags: ["typography", "magnetic", "pointer", "spring", "playful", "enamel"],
  tier: "free",
  tone: "light",
};
