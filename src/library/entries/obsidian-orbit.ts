import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "accent", label: "Accent colour", type: "color", default: "#ff8a3d" },
  { name: "speed", label: "Orbit speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "density", label: "Particle density", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
  { name: "tilt", label: "Orbit tilt", type: "range", min: 30, max: 82, step: 1, default: 68, unit: "°" },
  { name: "satellites", label: "Satellites", type: "range", min: 1, max: 5, step: 1, default: 3 },
  { name: "headline", label: "Headline", type: "text", default: "Gravity, refined.", maxLength: 48 },
  { name: "subline", label: "Subline", type: "text", default: "A cinematic hero for products that pull attention.", maxLength: 90 },
];

/** Static styles. Colour-dependent layers are applied inline so the accent can change at runtime. */
export const OBSIDIAN_CSS = `.oo-root { position: relative; overflow: hidden; container-type: size; background-color: #070504; isolation: isolate; }
.oo-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.oo-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3; background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\"); opacity: .09; mix-blend-mode: overlay; }
.oo-fade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to top, rgba(7,5,4,.92), rgba(7,5,4,0) 52%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6)); }
.oo-copy { position: absolute; inset: auto 0 0 0; padding: 0 6cqw 8cqh; text-align: center; pointer-events: none; font-family: inherit; }
.oo-copy > .oo-actions { pointer-events: auto; }
.oo-title { margin: 0; font-weight: 600; letter-spacing: -0.035em; line-height: 1.04; font-size: clamp(22px, 7cqw, 84px); }
.oo-word { display: inline-block; padding-bottom: .08em; background: linear-gradient(180deg, #fffaf3 20%, rgba(255,226,196,.62)); -webkit-background-clip: text; background-clip: text; color: transparent; animation: oo-rise 1.2s cubic-bezier(.2,.8,.2,1) both; }
.oo-line { height: 1px; width: min(320px, 40cqw); margin: 2.4cqh auto; transform-origin: center; animation: oo-line 1.6s .5s cubic-bezier(.2,.8,.2,1) both; }
.oo-sub { margin: 0 auto; max-width: 46ch; font-size: clamp(11px, 1.8cqw, 19px); line-height: 1.5; color: rgba(246,232,214,.7); animation: oo-rise 1.2s .45s cubic-bezier(.2,.8,.2,1) both; }
@keyframes oo-rise { from { opacity: 0; transform: translateY(.45em); filter: blur(12px); } to { opacity: 1; transform: none; filter: blur(0); } }
@keyframes oo-line { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
@media (prefers-reduced-motion: reduce) { .oo-word, .oo-line, .oo-sub { animation: none; } }`;

const ENGINE = `${RGB_HELPER}

${engineOpen("mountObsidianOrbit", "OrbitOptions")}
  const acc = hexRgb(o.accent);
  // Ring tone: accent lifted 35% toward white.
  const ring = acc.map((c) => Math.round(c + (255 - c) * 0.35));
  const tint = (rgb/*: number[]*/, a/*: number*/) => "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")";
  const BAND = [0.5, 0.22, 0.38, 0.12, 0.3, 0.18, 0.1];
  const MOTE = 4; // x, y (0 – 1), depth, phase
  let motes = new Float32Array(0);
  let px = 0;
  let py = 0;
  let spin = 0;

  function setup() {
    const count = Math.round(o.density * o.particles);
    if (motes.length === count * MOTE) return;
    motes = new Float32Array(count * MOTE);
    for (let i = 0; i < count; i++) {
      motes[i * MOTE] = Math.random();
      motes[i * MOTE + 1] = Math.random();
      motes[i * MOTE + 2] = Math.random();
      motes[i * MOTE + 3] = Math.random() * Math.PI * 2;
    }
  }

  function step(t/*: number*/, dt/*: number*/) {
    const ease = Math.min(1, dt * 2.5);
    px += ((pointer.active && !reduced ? pointer.x / w - 0.5 : 0) - px) * ease;
    py += ((pointer.active && !reduced ? pointer.y / h - 0.5 : 0) - py) * ease;
    for (let i = 0; i < motes.length; i += MOTE) {
      motes[i + 1] -= dt * 0.012 * (0.4 + motes[i + 2]);
      motes[i] += Math.sin(t * 0.3 + motes[i + 3]) * dt * 0.004;
      if (motes[i + 1] < -0.02) motes[i + 1] += 1.04;
    }
  }

  function half(rx/*: number*/, ry/*: number*/, back/*: boolean*/) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
  }

  function rings(R/*: number*/, squash/*: number*/, back/*: boolean*/) {
    ctx.lineWidth = R * 0.034;
    for (let i = 0; i < BAND.length; i++) {
      const rr = R * (1.32 + i * 0.085);
      half(rr, rr * squash, back);
      ctx.strokeStyle = tint(ring, BAND[i] * (back ? 0.7 : 1));
      ctx.stroke();
    }
    ctx.setLineDash([1.5, 7]);
    ctx.lineDashOffset = -spin * R * 0.6;
    ctx.lineWidth = 1.2;
    half(R * 1.95, R * 1.95 * squash, back);
    ctx.strokeStyle = "rgba(255,255,255," + (back ? 0.22 : 0.42) + ")";
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function satellites(R/*: number*/, squash/*: number*/, back/*: boolean*/) {
    for (let i = 0; i < o.satellites; i++) {
      const rx = R * (2.25 + i * 0.42);
      const ry = rx * squash;
      const a = spin * (1.4 / (1 + i * 0.45)) + i * 2.1;
      ctx.save();
      ctx.rotate((i - (o.satellites - 1) / 2) * 0.16);
      half(rx, ry, back);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = tint(ring, back ? 0.08 : 0.16);
      ctx.stroke();
      for (let j = 0; j < 16; j++) {
        const a0 = a - 1 + j / 16;
        const a1 = a0 + 1 / 16;
        if (Math.sin((a0 + a1) / 2) < 0 !== back) continue;
        ctx.beginPath();
        ctx.moveTo(rx * Math.cos(a0), ry * Math.sin(a0));
        ctx.lineTo(rx * Math.cos(a1), ry * Math.sin(a1));
        ctx.strokeStyle = tint(ring, (j / 16) * 0.55);
        ctx.lineWidth = 1 + (j / 16) * 1.5;
        ctx.stroke();
      }
      const d = Math.sin(a);
      if (d < 0 === back) {
        const x = rx * Math.cos(a);
        const y = ry * Math.sin(a);
        const s = R * 0.06 * (1 + 0.3 * d) * (i % 2 ? 0.75 : 1);
        const lum = 0.55 + 0.225 * (d + 1);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, s * 5);
        halo.addColorStop(0, tint(acc, 0.5 * lum));
        halo.addColorStop(1, tint(acc, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, s * 5, 0, Math.PI * 2);
        ctx.fill();
        const core = ctx.createRadialGradient(x - s * 0.35, y - s * 0.35, 0, x, y, s);
        core.addColorStop(0, "rgba(255,255,255," + lum + ")");
        core.addColorStop(1, tint(ring, lum));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(x, y, s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function sphere(R/*: number*/) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();
    const body = ctx.createRadialGradient(-R * 0.35, -R * 0.4, 0, 0, 0, R * 1.05);
    body.addColorStop(0, "#3d3530");
    body.addColorStop(0.35, "#171310");
    body.addColorStop(0.75, "#080605");
    body.addColorStop(1, "#020204");
    ctx.fillStyle = body;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.lineWidth = 1;
    for (let m = 0; m < 6; m++) {
      const ph = (spin * 0.35 + (m * Math.PI) / 6) % Math.PI;
      const c = Math.cos(ph);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.abs(R * c), R, 0, -Math.PI / 2, Math.PI / 2, c < 0);
      ctx.strokeStyle = tint(ring, 0.07 * Math.sin(ph));
      ctx.stroke();
    }
    const shade = ctx.createLinearGradient(-R, -R, R, R);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(0.55, "rgba(0,0,0,0.15)");
    shade.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = shade;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.globalCompositeOperation = "lighter";
    const inner = ctx.createRadialGradient(R * 0.55, R * 0.65, 0, R * 0.55, R * 0.65, R * 0.9);
    inner.addColorStop(0, tint(acc, 0.35));
    inner.addColorStop(1, tint(acc, 0));
    ctx.fillStyle = inner;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.restore();
    const rim = ctx.createLinearGradient(-R, -R, R, R);
    rim.addColorStop(0, "rgba(255,255,255,0.2)");
    rim.addColorStop(0.35, "rgba(255,255,255,0)");
    rim.addColorStop(0.7, tint(acc, 0));
    rim.addColorStop(1, tint(ring, 0.95));
    ctx.lineWidth = Math.max(1.2, R * 0.02);
    ctx.strokeStyle = rim;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, R - 0.5), 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(-R * 0.38, -R * 0.46);
    ctx.rotate(-0.6);
    ctx.scale(1, 0.5);
    const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.26);
    spec.addColorStop(0, "rgba(255,255,255,0.22)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(t/*: number*/) {
    spin = t * o.speed;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < motes.length; i += MOTE) {
      const z = motes[i + 2];
      const x = motes[i] * w - px * z * 30;
      const y = motes[i + 1] * h - py * z * 20;
      ctx.globalAlpha = (0.15 + 0.55 * z) * (0.6 + 0.4 * Math.sin(t * 1.5 + motes[i + 3]));
      ctx.fillStyle = i % (MOTE * 5) === 0 ? tint(ring, 1) : "#ffe7cf";
      ctx.beginPath();
      ctx.arc(((x % w) + w) % w, y, 0.4 + z * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const R = Math.max(1, Math.min(w * 0.16, h * 0.2));
    const squash = Math.cos((o.tilt * Math.PI) / 180);
    const roll = -0.21;
    ctx.save();
    ctx.translate(w / 2 - px * 14, h * 0.4 - py * 10);
    const halo = ctx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 3.2);
    halo.addColorStop(0, tint(acc, 0.3));
    halo.addColorStop(1, tint(acc, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, R * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(roll);
    satellites(R, squash, true);
    rings(R, squash, true);
    ctx.rotate(-roll);
    sphere(R);
    ctx.rotate(roll);
    rings(R, squash, false);
    satellites(R, squash, false);
    ctx.restore();
  }

${engineTail(2, 2.5)}
}`;

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Background layers that depend on the accent colour. */
export function obsidianBackdrop(accent: string): string {
  const [r, g, b] = hexRgb(accent);
  return `radial-gradient(60% 50% at 50% 40%, rgba(${r},${g},${b},0.2), transparent 70%), radial-gradient(45% 40% at 12% 88%, rgba(48,66,84,0.32), transparent 70%), radial-gradient(40% 35% at 90% 8%, rgba(150,58,22,0.2), transparent 70%)`;
}

export const entry: LibraryEntry = {
  key: "obsidian-orbit",
  name: "Obsidian orbit",
  group: "background",
  summary: "A cinematic dark hero: a glossy obsidian planet, tilted rings and orbiting satellites under an animated headline.",
  description:
    "Obsidian orbit is a complete hero section. At its centre sits a lacquered black sphere lit by a soft key light from above and a coloured rim light from behind. A banded ring and up to five satellites circle it on tilted elliptical orbits, and every element is depth-sorted, so rings and satellites pass behind the planet and back in front of it exactly as they should.\n\nAround it, layered radial gradients set the atmosphere, fine dust drifts upward, and the whole system leans gently toward the pointer with parallax. The headline arrives word by word out of a soft blur, followed by an accent rule and the subline.\n\nEverything is Canvas 2D, CSS and real text. There is no WebGL and no dependency, the copy stays selectable and indexable, and the component accepts children for your calls to action.",
  controls,
  generate(values) {
    const accent = color(values, "accent", "#ff8a3d");
    const speed = num(values, "speed", 0.6);
    const density = num(values, "density", 0.5);
    const tilt = num(values, "tilt", 68);
    const sats = Math.round(num(values, "satellites", 3));
    const headline = str(values, "headline", "Gravity, refined.");
    const subline = str(values, "subline", "A cinematic hero for products that pull attention.");
    const words = headline.split(/\s+/).filter(Boolean);

    const react = `"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";

export interface ObsidianOrbitProps {
  accent?: string;
  /** Orbit speed multiplier. 0 holds the system still. */
  speed?: number;
  /** 0 – 1: amount of drifting dust. */
  density?: number;
  /** Orbit tilt in degrees away from face-on. */
  tilt?: number;
  /** 1 – 5 */
  satellites?: number;
  headline?: string;
  subline?: string;
  /** Calls to action, rendered under the subline. */
  children?: ReactNode;
  className?: string;
}

interface OrbitOptions {
  accent: string;
  speed: number;
  density: number;
  tilt: number;
  satellites: number;
  /** Particle count at density 1. */
  particles: number;
}

const CSS = ${lit(OBSIDIAN_CSS)};

${toTs(ENGINE)}

function backdrop(accent: string): string {
  const [r, g, b] = hexRgb(accent);
  return (
    "radial-gradient(60% 50% at 50% 40%, rgba(" + r + "," + g + "," + b + ",0.2), transparent 70%), " +
    "radial-gradient(45% 40% at 12% 88%, rgba(48,66,84,0.32), transparent 70%), " +
    "radial-gradient(40% 35% at 90% 8%, rgba(150,58,22,0.2), transparent 70%)"
  );
}

export function ObsidianOrbit({
  accent = "${accent}",
  speed = ${n(speed)},
  density = ${n(density)},
  tilt = ${n(tilt)},
  satellites = ${sats},
  headline = ${lit(headline)},
  subline = ${lit(subline)},
  children,
  className,
}: ObsidianOrbitProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountObsidianOrbit(canvas, { accent, speed, density, tilt, satellites, particles: 180 });
  }, [accent, speed, density, tilt, satellites]);

  const words = headline.split(/\\s+/).filter(Boolean);

  return (
    <section className={"oo-root " + (className ?? "")} style={{ minHeight: 520, backgroundImage: backdrop(accent) }}>
      <style>{CSS}</style>
      <canvas ref={ref} className="oo-canvas" aria-hidden="true" />
      <div className="oo-fade" aria-hidden="true" />
      <div className="oo-copy">
        <h1 key={headline} className="oo-title">
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="oo-word" style={{ animationDelay: i * 90 + "ms" }}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>
        <div className="oo-line" aria-hidden="true" style={{ background: "linear-gradient(90deg, transparent, " + accent + ", transparent)" }} />
        {subline ? <p className="oo-sub">{subline}</p> : null}
        {children ? <div className="oo-actions">{children}</div> : null}
      </div>
    </section>
  );
}
`;

    const wordHtml = words.map((word, i) => `<span class="oo-word" style="animation-delay:${i * 90}ms">${html(word)}</span>`).join(" ");
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(headline || "Obsidian orbit")}</title>
<style>
  html, body { margin: 0; height: 100%; background: #070504; font-family: system-ui, sans-serif; }
  .oo-root { height: 100%; min-height: 520px; background-image: ${obsidianBackdrop(accent)}; }
${OBSIDIAN_CSS}
</style>
</head>
<body>
<section class="oo-root">
  <canvas class="oo-canvas" aria-hidden="true"></canvas>
  <div class="oo-fade" aria-hidden="true"></div>
  <div class="oo-copy">
    <h1 class="oo-title">${wordHtml}</h1>
    <div class="oo-line" aria-hidden="true" style="background: linear-gradient(90deg, transparent, ${accent}, transparent)"></div>
    ${subline ? `<p class="oo-sub">${html(subline)}</p>` : ""}
  </div>
</section>
<script>
(() => {
${toJs(ENGINE)}
mountObsidianOrbit(document.querySelector(".oo-canvas"), {
  accent: "${accent}", speed: ${n(speed)}, density: ${n(density)}, tilt: ${n(tilt)}, satellites: ${sats}, particles: 180,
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
    "Copy obsidian-orbit.tsx into your components folder.",
    "Render <ObsidianOrbit /> as the first section of the page and give it a height, for example h-[100svh].",
    "Pass your buttons as children; they render under the subline.",
  ],
  usage: `<ObsidianOrbit className="h-[100svh]" headline="Gravity, refined." accent="#ff8a3d">
  <a href="/start">Start building</a>
</ObsidianOrbit>`,
  accessibility:
    "The headline is a real <h1> and the subline a paragraph, so screen readers and search engines read the copy normally; the canvas, the fade and the accent rule are aria-hidden. With prefers-reduced-motion the orbit renders one composed still frame, parallax is off and the text appears without its blur-in animation. The animation loop pauses off screen and in hidden tabs.",
  browserNotes:
    "Canvas 2D, CSS container query units (cqw/cqh) for type that scales with the hero, and background-clip: text. Supported in current Chrome, Edge, Firefox and Safari 16+. The section needs an explicit height because it uses size containment.",
  tags: ["hero", "planet", "orbit", "canvas", "cinematic", "dark", "headline"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "dark",
  featured: true,
};
