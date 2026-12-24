import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { toJs, toTs } from "./_canvas-kit";

export const CW_PALETTES: Record<string, string[]> = {
  seaside: ["#1f4a85", "#e2493a", "#f3ecdc", "#f0b02e"],
  garden: ["#e58c9e", "#7ea86a", "#f2d27a", "#f6efe2", "#df6c4c"],
  kraft: ["#c7a074", "#2b2a28", "#b4452f", "#e9dcc3"],
};

const controls: ControlDef[] = [
  { name: "text", label: "Bunting letters", type: "text", default: "Summer fair", maxLength: 18 },
  {
    name: "palette",
    label: "Cotton",
    type: "select",
    options: [
      { value: "seaside", label: "Seaside stripe" },
      { value: "garden", label: "Garden party" },
      { value: "kraft", label: "Kraft and ink" },
    ],
    default: "seaside",
  },
  { name: "wall", label: "Wall", type: "color", default: "#efe3cf" },
  { name: "amplitude", label: "Gust strength", type: "range", min: 0, max: 30, step: 1, default: 14, unit: "deg" },
  { name: "wavelength", label: "Wavelength", type: "range", min: 3, max: 20, step: 1, default: 8, unit: "flags" },
  { name: "speed", label: "Wind speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.55, unit: "Hz" },
];

export const CW_FONT_HREF = "https://fonts.googleapis.com/css2?family=Alfa+Slab+One&display=swap";
export const CW_FONT = `"Alfa Slab One", "Rockwell Extra Bold", "Rockwell", "Roboto Slab", Georgia, serif`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .22  0 0 0 0 .14  0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const PLASTER =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='4' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .22  0 0 0 .32 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

/** Vars on .cw-root: --wall, --cw-font. Flags carry --c (cotton) and --t (letter ink). */
export const CW_CSS = `.cw-root { position: relative; overflow: hidden; isolation: isolate; container-type: size; touch-action: pan-y;
  background-color: var(--wall);
  background-image: radial-gradient(55% 70% at 72% 26%, rgba(255, 244, 214, .75), transparent 66%), radial-gradient(90% 70% at 8% 100%, rgba(120, 84, 48, .2), transparent 60%), ${PLASTER};
  background-size: auto, auto, cover; }
.cw-root::after { content: ""; position: absolute; inset: 0; z-index: 6; pointer-events: none;
  background: radial-gradient(130% 100% at 55% 35%, transparent 58%, rgba(84, 56, 30, .24)), ${GRAIN}; background-size: auto, 200px 200px; mix-blend-mode: multiply; opacity: .85; }
.cw-rig { position: absolute; inset: 0; filter: drop-shadow(1.4cqw 3.4cqh .9cqw rgba(96, 64, 34, .26)); }
.cw-string { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.cw-string path { fill: none; stroke: #6b5a45; stroke-width: 1.6; stroke-linecap: round; }
.cw-flag { position: absolute; left: 0; top: 0; transform-origin: 50% 0; will-change: transform; }
.cw-cloth { position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 50% 100%); background-color: var(--c);
  background-image: linear-gradient(180deg, rgba(0,0,0,.2) 0 7%, rgba(255,255,255,.18) 7% 8.5%, transparent 8.5%), linear-gradient(100deg, rgba(255,255,255,.16), transparent 45%, rgba(0,0,0,.14)),
    repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 3px); }
.cw-cloth::after { content: ""; position: absolute; inset: 0; background-image: ${GRAIN}; background-size: 120px 120px; opacity: .5; mix-blend-mode: multiply; }
.cw-ch { position: absolute; left: 0; right: 0; top: 17%; text-align: center; text-transform: uppercase; font-family: var(--cw-font); font-weight: 400; line-height: 1; color: var(--t);
  text-shadow: 0 .03em 0 rgba(0,0,0,.12); }
.cw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }`;

export const CW_OPTIONS_TYPE = `interface BuntingOptions {
  text: string;
  palette: string[];
  /** Peak swing of each flag in the gust, in degrees. */
  amplitude: number;
  /** Length of one gust wave, in flags. */
  wavelength: number;
  /** Gusts per second. */
  speed: number;
}`;

/** Hangs one pennant per letter on a sagging string and swings each on its own spring as a gust travels along. */
export const CW_ENGINE = `function mountBunting(root/*: HTMLElement*/, rig/*: HTMLElement*/, o/*: BuntingOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "cw-string");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  svg.appendChild(path);
  rig.appendChild(svg);
  const chars = Array.from(o.text);
  const flags/*: { el: HTMLElement; slot: number; a: number; v: number; base: number; x: number; y: number }[]*/ = [];
  let k = 0;
  chars.forEach((ch, slot) => {
    if (ch.trim() === "") return;
    const el = document.createElement("div");
    el.className = "cw-flag";
    el.setAttribute("aria-hidden", "true");
    const c = o.palette[k % o.palette.length];
    const rgb = parseInt(c.slice(1), 16);
    const lum = (0.299 * ((rgb >> 16) & 255) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255)) / 255;
    el.style.setProperty("--c", c);
    el.style.setProperty("--t", lum > 0.62 ? "#2b2622" : "#f7f1e3");
    const cloth = document.createElement("div");
    cloth.className = "cw-cloth";
    const t = document.createElement("span");
    t.className = "cw-ch";
    t.textContent = ch;
    el.append(cloth, t);
    rig.appendChild(el);
    flags.push({ el, slot, a: 0, v: 0, base: 0, x: 0, y: 0 });
    k++;
  });
  const slots = Math.max(1, chars.length);
  let w = 1;
  let h = 1;
  let x0 = 0;
  let x1 = 1;
  let top = 0;
  let sag = 0;
  let fw = 10;
  const stringY = (x/*: number*/) => {
    const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2);
    return top + sag * (1 - u * u);
  };
  function layout() {
    w = Math.max(1, root.clientWidth);
    h = Math.max(1, root.clientHeight);
    x0 = -0.03 * w;
    x1 = 1.03 * w;
    top = 0.25 * h;
    sag = 0.19 * h;
    path.setAttribute("d", "M" + x0.toFixed(1) + " " + top.toFixed(1) + " Q" + (w / 2).toFixed(1) + " " + (top + 2 * sag).toFixed(1) + " " + x1.toFixed(1) + " " + top.toFixed(1));
    const span = w * 0.96;
    const pitch = span / slots;
    fw = Math.min(pitch * 0.97, h * 0.3);
    const fh = fw * 1.55;
    for (const f of flags) {
      f.x = w * 0.02 + pitch * (f.slot + 0.5);
      f.y = stringY(f.x);
      const slope = (stringY(f.x + 1) - stringY(f.x - 1)) / 2;
      // Pennants hang from a sloped string, so they start tilted with it.
      f.base = Math.atan(slope) * 57.3 * 0.55;
      f.el.style.width = fw.toFixed(1) + "px";
      f.el.style.height = fh.toFixed(1) + "px";
      f.el.style.fontSize = (fw * 0.46).toFixed(1) + "px";
    }
  }
  function paint() {
    for (const f of flags) {
      const twist = Math.max(-0.35, Math.min(0.35, f.v * 0.004));
      f.el.style.transform =
        "translate(" + (f.x - fw / 2).toFixed(1) + "px, " + (f.y - 1).toFixed(1) + "px) rotate(" + (f.base + f.a).toFixed(2) + "deg) scaleX(" + (1 - Math.abs(twist)).toFixed(3) + ") skewY(" + (twist * 12).toFixed(2) + "deg)";
    }
  }
  const kx = (Math.PI * 2) / Math.max(1, o.wavelength);
  const pointer = { x: 0, vx: 0, last: 0, active: false };
  function step(t/*: number*/, dt/*: number*/) {
    for (const f of flags) {
      // A gust travels along the string; its strength breathes so the bunting has calm moments too.
      const breath = 0.55 + 0.45 * Math.sin(t * o.speed * 0.9 + 1.3);
      const goal = o.amplitude * breath * Math.sin(f.slot * kx - t * o.speed * Math.PI * 2);
      f.v += (-36 * (f.a - goal) - 3.2 * f.v) * dt;
      if (pointer.active) {
        const d = Math.abs(f.x - pointer.x) / (fw * 1.6);
        if (d < 1) f.v += pointer.vx * 0.9 * (1 - d) * dt;
      }
      f.a += f.v * dt;
      f.a = Math.max(-70, Math.min(70, f.a));
    }
    pointer.vx *= Math.pow(0.02, dt);
    paint();
  }
  const onMove = (e/*: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    const x = e.clientX - r.left;
    const now = performance.now();
    if (pointer.active && now > pointer.last) pointer.vx = Math.max(-4000, Math.min(4000, ((x - pointer.x) / (now - pointer.last)) * 1000));
    pointer.x = x;
    pointer.last = now;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  const ro = new ResizeObserver(() => {
    layout();
    paint();
  });
  ro.observe(root);
  layout();
  const cleanupDom = () => {
    svg.remove();
    flags.forEach((f) => f.el.remove());
  };
  if (reduced || o.speed <= 0) {
    // A held moment of the gust: flags caught mid-swing.
    for (const f of flags) f.a = o.amplitude * 0.5 * Math.sin(f.slot * kx - 0.6);
    paint();
    return () => {
      ro.disconnect();
      cleanupDom();
    };
  }
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  let raf = 0;
  let last = 0;
  let time = 0.8;
  let onScreen = true;
  for (let i = 0; i < 120; i++) step(time - (120 - i) / 60, 1 / 60);
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt);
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
    root.removeEventListener("pointerleave", onLeave);
    cleanupDom();
  };
}`;

export const entry: LibraryEntry = {
  key: "character-wave",
  name: "Character wave",
  group: "typography",
  summary: "Cotton bunting spells your words along a sagging string, and gusts of wind roll through the pennants one letter at a time.",
  description:
    "Each letter is printed on its own cotton pennant, hung along a string that sags between two nails on a sunlit plaster wall. A gust travels down the line so the flags swing one after another, each on its own damped spring, so they overshoot, wobble and catch up with their neighbours instead of moving in lockstep. As a flag swings it also twists a little toward or away from the wall, and the whole rig casts a soft shadow on the plaster from the afternoon sun.\n\nThe wave is the classic character wave, set in a real place: wavelength is measured in flags, gust strength in degrees, and the wind breathes so the bunting has calm moments. Sweep the pointer along the string and your movement pushes the nearby pennants like a hand brushing past.\n\nThe pennants are cut with clip-path from woven cotton gradients with a folded hem, and the letters are set in Alfa Slab One with ink that switches automatically between cream and dark for contrast. One requestAnimationFrame loop drives every spring and pauses off screen and in hidden tabs.",
  controls,
  generate(values) {
    const text = str(values, "text", "Summer fair").trim() || "Summer fair";
    const paletteRaw = str(values, "palette", "seaside");
    const paletteKey = CW_PALETTES[paletteRaw] ? paletteRaw : "seaside";
    const palette = CW_PALETTES[paletteKey];
    const wall = color(values, "wall", "#efe3cf");
    const amplitude = num(values, "amplitude", 14);
    const wavelength = num(values, "wavelength", 8);
    const speed = num(values, "speed", 0.55);
    const paletteLit = `[${palette.map(lit).join(", ")}]`;

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * Character wave (bunting): an original DesignLike piece.
 * Fonts: Alfa Slab One loads once from Google Fonts. With next/font, load it, pass its name via --cw-font and delete FONT_HREF.
 */
const FONT_HREF = ${lit(CW_FONT_HREF)};

const CSS = ${lit(CW_CSS)};

${CW_OPTIONS_TYPE}

${toTs(CW_ENGINE)}

export interface CharacterWaveProps {
  text?: string;
  /** Cotton colours, cycled flag by flag. */
  palette?: string[];
  wall?: string;
  amplitude?: number;
  wavelength?: number;
  speed?: number;
  className?: string;
  style?: CSSProperties;
}

export function CharacterWave({
  text = ${lit(text)},
  palette = ${paletteLit},
  wall = "${wall}",
  amplitude = ${n(amplitude)},
  wavelength = ${n(wavelength)},
  speed = ${n(speed)},
  className,
  style,
}: CharacterWaveProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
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
    const rig = rigRef.current;
    if (!root || !rig) return;
    return mountBunting(root, rig, { text, palette: paletteKey.split(","), amplitude, wavelength, speed });
  }, [text, paletteKey, amplitude, wavelength, speed]);

  return (
    <div ref={rootRef} className={"cw-root " + (className ?? "")} style={{ minHeight: 320, "--wall": wall, "--cw-font": ${lit(CW_FONT)}, ...style } as CSSProperties}>
      <style>{CSS}</style>
      <span className="cw-sr">{text}</span>
      <div ref={rigRef} className="cw-rig" aria-hidden="true" />
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Character wave</title>
<!-- Alfa Slab One from Google Fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(CW_FONT_HREF)}" />
<style>
  html, body { margin: 0; height: 100%; }
  body > .cw-root { height: 100%; }
${CW_CSS}
</style>
</head>
<body>
<div class="cw-root" style="--wall: ${wall}; --cw-font: ${html(CW_FONT)}">
  <span class="cw-sr">${html(text)}</span>
  <div class="cw-rig" aria-hidden="true"></div>
</div>
<script>
(() => {
${toJs(CW_ENGINE)}
  const root = document.querySelector(".cw-root");
  mountBunting(root, root.querySelector(".cw-rig"), { text: ${lit(text)}, palette: ${paletteLit}, amplitude: ${n(amplitude)}, wavelength: ${n(wavelength)}, speed: ${n(speed)} });
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy character-wave.tsx into your components folder.",
    "It loads Alfa Slab One from Google Fonts on mount; swap in next/font if you self-host fonts.",
    "Render <CharacterWave /> inside a container with a width and height.",
  ],
  usage: `<CharacterWave className="h-[420px]" text="Summer fair" palette={["#1f4a85", "#e2493a", "#f3ecdc", "#f0b02e"]} />`,
  accessibility:
    "The words are read once from a visually hidden copy; the string and pennants are aria-hidden. The swing is gentle and never flashes. With prefers-reduced-motion, or wind speed at zero, the bunting hangs still, caught mid-gust. The loop pauses off screen and in hidden tabs.",
  browserNotes:
    "clip-path polygons, CSS filter drop-shadow, container query units and inline SVG. Current Chrome, Edge, Firefox and Safari 16+. Without the web font the letters fall back to Rockwell or Georgia.",
  tags: ["typography", "wave", "bunting", "spring", "playful", "fabric"],
  tier: "free",
  tone: "light",
};
