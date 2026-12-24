import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, lit, n, num, str } from "./_shared";

const ORDERS = ["random", "radial", "scan"];

const controls: ControlDef[] = [
  { name: "blockSize", label: "Block size", type: "range", min: 4, max: 40, step: 1, default: 14, unit: "px" },
  {
    name: "order",
    label: "Dissolve order",
    type: "select",
    options: [
      { value: "radial", label: "Radial from centre" },
      { value: "random", label: "Random noise" },
      { value: "scan", label: "Ragged scan" },
    ],
    default: "radial",
  },
  { name: "duration", label: "Dissolve time", type: "range", min: 0.4, max: 4, step: 0.1, default: 1.6, unit: "s" },
  { name: "colorA", label: "Scene one colour", type: "color", default: "#ff7a45" },
  { name: "colorB", label: "Scene two colour", type: "color", default: "#3f6f8f" },
  { name: "glow", label: "Glowing edge", type: "toggle", default: true },
];

function core(typed: boolean): string {
  const t = (s: string) => (typed ? s : "");
  const N = t(": number");
  const C = t(": CanvasRenderingContext2D");
  const S = t(": string");
  return `function mix(a${S}, b${S}, t${N})${S} {
  const ex = (h${S}) => {
    const s = h.length === 4 ? h.slice(1).replace(/./g, "$&$&") : h.slice(1);
    const v = parseInt(s, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const pa = ex(a), pb = ex(b);
  return "#" + pa.map((c, i) => Math.round(c + (pb[i] - c) * t).toString(16).padStart(2, "0")).join("");
}

function hash(x${N}, y${N})${N} {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function halo(c${C}, x${N}, y${N}, r${N}, col${S}, a${N}) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r));
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}

/** Scene one: a slatted sun setting behind layered ridges. */
function paintDusk(c${C}, w${N}, h${N}, accent${S}) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix(accent, "#12041f", 0.86));
  sky.addColorStop(0.45, mix(accent, "#3a0a3a", 0.35));
  sky.addColorStop(0.78, mix(accent, "#ffcf6e", 0.35));
  sky.addColorStop(1, mix(accent, "#fff1c4", 0.6));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const m = Math.min(w, h), sx = w * 0.5, sy = h * 0.6, r = Math.max(1, m * 0.27);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = "rgba(255,240,220," + (0.25 + 0.6 * hash(i, 3)).toFixed(2) + ")";
    c.fillRect(hash(i, 1) * w, hash(i, 2) * h * 0.4, 1.5, 1.5);
  }
  c.globalCompositeOperation = "lighter";
  halo(c, sx, sy, r * 2.6, mix(accent, "#ffd27a", 0.5), 0.55);
  c.globalCompositeOperation = "source-over";
  const sun = c.createLinearGradient(0, sy - r, 0, sy + r);
  sun.addColorStop(0, "#fff7d6");
  sun.addColorStop(0.55, mix(accent, "#ffd27a", 0.55));
  sun.addColorStop(1, mix(accent, "#ff3d6e", 0.25));
  c.fillStyle = sun;
  c.beginPath();
  c.arc(sx, sy, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = mix(accent, "#ffcf6e", 0.3);
  for (let i = 0; i < 5; i++) c.fillRect(sx - r, sy + r * (0.08 + i * 0.18), r * 2, r * (0.03 + i * 0.03));
  c.fillStyle = mix(accent, "#5a1250", 0.55);
  c.beginPath();
  c.moveTo(0, h * 0.74);
  c.lineTo(w * 0.18, h * 0.62);
  c.lineTo(w * 0.34, h * 0.7);
  c.lineTo(w * 0.58, h * 0.56);
  c.lineTo(w * 0.8, h * 0.68);
  c.lineTo(w, h * 0.6);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  c.fillStyle = mix(accent, "#2a0830", 0.75);
  c.beginPath();
  c.moveTo(0, h * 0.84);
  c.lineTo(w * 0.26, h * 0.72);
  c.lineTo(w * 0.46, h * 0.82);
  c.lineTo(w * 0.7, h * 0.7);
  c.lineTo(w, h * 0.8);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  c.fillStyle = mix(accent, "#0c0214", 0.9);
  c.beginPath();
  c.moveTo(0, h * 0.92);
  c.quadraticCurveTo(w * 0.3, h * 0.8, w * 0.55, h * 0.9);
  c.quadraticCurveTo(w * 0.8, h * 0.99, w, h * 0.86);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
}

/** Scene two: a moonlit sea of tide lines under a field of stars. */
function paintTide(c${C}, w${N}, h${N}, accent${S}) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix(accent, "#02030c", 0.88));
  sky.addColorStop(0.6, mix(accent, "#06102a", 0.55));
  sky.addColorStop(1, mix(accent, "#e9c7a6", 0.45));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const m = Math.min(w, h), step = Math.max(6, m * 0.05);
  for (let y = step; y < h * 0.62; y += step) {
    for (let x = step * 0.5; x < w; x += step) {
      const k = hash(x, y);
      c.fillStyle = "rgba(220,235,255," + (0.08 + 0.5 * k * k).toFixed(2) + ")";
      c.fillRect(x + k * step * 0.6, y, k > 0.9 ? 2 : 1.2, k > 0.9 ? 2 : 1.2);
    }
  }
  const mx = w * 0.72, my = h * 0.3, mr = Math.max(1, m * 0.13);
  c.globalCompositeOperation = "lighter";
  halo(c, mx, my, mr * 3.2, mix(accent, "#9fd8ff", 0.5), 0.5);
  c.globalCompositeOperation = "source-over";
  c.save();
  c.beginPath();
  c.arc(mx, my, mr, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = "#f2f7ff";
  c.beginPath();
  c.rect(0, 0, w, h);
  c.arc(mx + mr * 0.42, my - mr * 0.22, mr * 0.88, 0, Math.PI * 2);
  c.fill("evenodd");
  c.restore();
  const hz = h * 0.62;
  const sea = c.createLinearGradient(0, hz, 0, h);
  sea.addColorStop(0, mix(accent, "#0b1420", 0.35));
  sea.addColorStop(1, mix(accent, "#03060c", 0.82));
  c.fillStyle = sea;
  c.fillRect(0, hz, w, h - hz);
  c.fillStyle = mix(accent, "#03060c", 0.78);
  c.beginPath();
  c.moveTo(0, hz);
  c.bezierCurveTo(w * 0.12, hz - m * 0.16, w * 0.22, hz - m * 0.08, w * 0.34, hz);
  c.closePath();
  c.fill();
  for (let i = 0; i < 9; i++) {
    const y = hz + (h - hz) * ((i + 1) / 10) ** 1.4;
    c.fillStyle = "rgba(200,225,255," + (0.05 + i * 0.012).toFixed(3) + ")";
    c.fillRect(0, y, w, Math.max(1, m * 0.004 * (1 + i * 0.4)));
  }
  c.fillStyle = "rgba(230,245,255,0.85)";
  for (let i = 0; i < 7; i++) {
    const gw = mr * (1.4 - i * 0.16);
    c.fillRect(mx - gw / 2 + Math.sin(i * 1.7) * mr * 0.2, h * 0.66 + i * m * 0.035, gw, 1.6);
  }
}`;
}

function engine(typed: boolean): string {
  const t = (s: string) => (typed ? s : "");
  const N = t(": number");
  return `const sceneA = document.createElement("canvas");
    const sceneB = document.createElement("canvas");
    const hold = 1.2;
    let w = 1, h = 1, cols = 1, rows = 1, raf = 0, last = 0, onScreen = true;
    let time = reduced ? duration * 0.5 : 0;
    let ths = new Float32Array(1);

    const build = (dpr${N}) => {
      const scenes${t(": [HTMLCanvasElement, typeof paintDusk, string][]")} = [[sceneA, paintDusk, colorA], [sceneB, paintTide, colorB]];
      for (const [scene, paint, accent] of scenes) {
        scene.width = Math.round(w * dpr);
        scene.height = Math.round(h * dpr);
        const sc = scene.getContext("2d");
        if (!sc) continue;
        sc.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint(sc, w, h, accent);
      }
      cols = Math.ceil(w / blockSize);
      rows = Math.ceil(h / blockSize);
      ths = new Float32Array(cols * rows);
      const maxD = Math.hypot(cols / 2, rows / 2);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const rnd = hash(x, y);
          let th = rnd;
          if (order === "radial") th = (Math.hypot(x + 0.5 - cols / 2, y + 0.5 - rows / 2) / maxD) * 0.85 + rnd * 0.15;
          else if (order === "scan") th = (y / rows) * 0.8 + rnd * 0.2;
          ths[y * cols + x] = th;
        }
      }
    };

    const draw = (t${N}) => {
      const L = duration + hold;
      const seg = Math.floor(t / L) % 2;
      const raw = Math.min(1, (t % L) / duration);
      const p = raw * raw * (3 - 2 * raw) * 1.08;
      const from = seg === 0 ? sceneA : sceneB;
      const to = seg === 0 ? sceneB : sceneA;
      ctx.drawImage(from, 0, 0, w, h);
      if (raw <= 0) return;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < ths.length; i++) {
        if (ths[i] < p) ctx.rect((i % cols) * blockSize, Math.floor(i / cols) * blockSize, blockSize, blockSize);
      }
      ctx.clip();
      ctx.drawImage(to, 0, 0, w, h);
      ctx.restore();
      if (glow && raw < 1) {
        const hot = mix(seg === 0 ? colorB : colorA, "#ffffff", 0.55);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hot;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        for (let i = 0; i < ths.length; i++) {
          const d = p - ths[i];
          if (d > 0 && d < 0.14) ctx.rect((i % cols) * blockSize - 2, Math.floor(i / cols) * blockSize - 2, blockSize + 3, blockSize + 3);
        }
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        for (let i = 0; i < ths.length; i++) {
          const d = p - ths[i];
          if (d > 0 && d < 0.05) ctx.rect((i % cols) * blockSize, Math.floor(i / cols) * blockSize, blockSize - 1, blockSize - 1);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const tick = (now${N}) => {
      time += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      draw(time);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (reduced || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(dpr);
      draw(time);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    play();`;
}

/** The cool plaster wall, oak frame and cream mount the dissolving picture hangs in. */
export const PD_CSS = `.pd-wall { container-type: size; display: grid; place-items: center; overflow: hidden; background: radial-gradient(75% 65% at 16% 8%, #f1f2f0, transparent 62%), linear-gradient(170deg, #d5d8d8, #b6bbbd); }
.pd-wall::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(130% 100% at 50% 45%, transparent 52%, rgba(30,36,40,.3)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .25 0 0 0 0 .27 0 0 0 0 .3 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
.pd-frame { position: relative; z-index: 1; box-sizing: border-box; width: min(84cqw, 125cqh); aspect-ratio: 16 / 10; padding: 2.6%; background: #f3efe6; border: clamp(4px, 1.4cqmin, 9px) solid #2b2520; border-radius: 3px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08), inset 0 0 18px rgba(80,60,40,.12), 0 1px 2px rgba(20,24,28,.35), 16px 22px 30px -14px rgba(20,24,28,.45), 34px 44px 70px -36px rgba(20,24,28,.4); }
.pd-art { position: relative; width: 100%; height: 100%; overflow: hidden; background: linear-gradient(180deg, #2b2440, #f08a5d); box-shadow: 0 0 0 1px rgba(0,0,0,.25); }
.pd-art canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.pd-art::after { content: ""; position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 3px 8px rgba(0,0,0,.35); background: linear-gradient(118deg, rgba(255,255,255,.16), transparent 32%, transparent 78%, rgba(255,255,255,.06)); }`;

export const entry: LibraryEntry = {
  key: "pixel-dissolve",
  name: "Pixel dissolve",
  group: "effect",
  summary: "A framed mosaic on a plaster wall: dusk and a moonlit tide trade places tile by tile, with a warm glowing front where they meet.",
  description:
    "Pixel dissolve cross-fades between two scenes without any opacity at all. The frame is divided into square blocks, each with a threshold, and a block flips to the next scene the moment the progress passes its threshold. The order of thresholds is the whole design: radial grows from the centre, random reads as noise, and the ragged scan wipes down like a slow CRT.\n\nA thin band of blocks just behind the front can light up in the incoming scene's colour, which makes the transition feel energetic rather than broken. The two scenes, a slatted sunset and a moonlit tide, are painted procedurally into offscreen canvases, so there are no images to load.\n\nThe picture hangs in a dark oak frame with a cream mount on a cool plaster wall, lit from the left, so it reads as an object rather than a screen effect. To use your own artwork, replace paintDusk and paintTide with drawImage calls.",
  controls,
  generate(values) {
    const blockSize = Math.round(num(values, "blockSize", 14));
    const ord = str(values, "order", "radial");
    const order = ORDERS.includes(ord) ? ord : "radial";
    const duration = num(values, "duration", 1.6);
    const colorA = color(values, "colorA", "#ff7a45");
    const colorB = color(values, "colorB", "#3f6f8f");
    const glow = bool(values, "glow", true);

    const react = `"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const CSS = ${lit(PD_CSS)};

export interface PixelDissolveProps {
  blockSize?: number;
  order?: "radial" | "random" | "scan";
  /** Seconds per dissolve; each scene then holds for 1.2s. */
  duration?: number;
  colorA?: string;
  colorB?: string;
  glow?: boolean;
  className?: string;
}

const RM = "(prefers-reduced-motion: reduce)";
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

${core(true)}

export function PixelDissolve({
  blockSize = ${blockSize},
  order = "${order}",
  duration = ${n(duration)},
  colorA = "${colorA}",
  colorB = "${colorB}",
  glow = ${glow},
  className,
}: PixelDissolveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ${engine(true)}
    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [blockSize, order, duration, colorA, colorB, glow, reduced]);

  return (
    <div className={"pd-wall" + (className ? " " + className : "")} style={{ position: "relative" }}>
      <style>{CSS}</style>
      <div className="pd-frame">
        <div className="pd-art">
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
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
<title>Pixel dissolve</title>
<style>
  html, body { margin: 0; height: 100%; }
  .pd-wall { position: relative; height: 100%; }
${PD_CSS}
</style>
</head>
<body>
<div class="pd-wall"><div class="pd-frame"><div class="pd-art"><canvas aria-hidden="true"></canvas></div></div></div>
<script>
(() => {
  const blockSize = ${blockSize}, order = "${order}", duration = ${n(duration)}, colorA = "${colorA}", colorB = "${colorB}", glow = ${glow};
  const canvas = document.querySelector(".pd-art canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  ${core(false)}
  ${engine(false)}
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy pixel-dissolve.tsx into your components folder.", "Render <PixelDissolve /> inside a container with a height."],
  usage: `<PixelDissolve className="h-[480px] w-full" order="radial" blockSize={14} />`,
  accessibility:
    "The canvas is decorative (aria-hidden). With prefers-reduced-motion the component renders one still frame halfway through a dissolve, so both scenes and the block structure are visible without motion. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D with clipping paths and offscreen canvases. Works in all evergreen browsers; DPR is capped at 2.",
  tags: ["dissolve", "pixel", "transition", "canvas", "retro"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
};
