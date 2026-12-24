import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, n, num } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "lineColor", label: "Grout colour", type: "color", default: "#b7a283" },
  { name: "glowColor", label: "Sunlight colour", type: "color", default: "#ffd596" },
  { name: "speed", label: "Light drift", type: "range", min: 0, max: 3, step: 0.05, default: 0.6 },
  { name: "cellSize", label: "Tile size", type: "range", min: 40, max: 200, step: 5, default: 90 },
  { name: "horizon", label: "Horizon height", type: "range", min: 0.25, max: 0.65, step: 0.01, default: 0.4 },
  { name: "lineWidth", label: "Grout weight", type: "range", min: 0.5, max: 3, step: 0.25, default: 1.25, unit: "px" },
];

const BG = "#efe8dc";

/**
 * A terrazzo atrium floor receding into daylight haze. The floor (tiles, chips,
 * grout, haze) is rendered once per size; each frame only adds the sunlight that
 * falls through three tall windows, its angle sprung toward the pointer.
 */
export const ENGINE = `${RGB_HELPER}

${engineOpen("mountInfiniteGrid", "GridOptions")}
  const G = hexRgb(o.lineColor);
  const SUN = hexRgb(o.glowColor);
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + Math.max(0, a) + ")";
  const TILE = [233, 224, 207];
  const TILE2 = [218, 206, 186];
  const HAZE = [247, 242, 233];
  const CHIPS = [[201, 183, 156], [160, 147, 128], [214, 140, 108], [140, 154, 142], [246, 240, 230], [120, 110, 100]];
  const room = document.createElement("canvas");
  let dpr = 1;
  let hy = 1;
  let f = 1;
  // Sun angle on a spring: value and velocity.
  let sun = 0;
  let sunV = 0;
  let lift = 0;
  let liftV = 0;

  const tile = document.createElement("canvas");
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext("2d");
  if (tctx) {
    const g = tctx.createImageData(128, 128);
    for (let i = 0; i < g.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      g.data[i] = v;
      g.data[i + 1] = v;
      g.data[i + 2] = v;
      g.data[i + 3] = Math.random() * 16;
    }
    tctx.putImageData(g, 0, 0);
  }
  const grain = ctx.createPattern(tile, "repeat");

  // World floor (X sideways, Z depth) to screen.
  function px(X/*: number*/, Z/*: number*/) {
    return w / 2 + (X * f) / Z;
  }
  function py(Z/*: number*/) {
    return hy + f / Z;
  }

  function setup() {
    dpr = canvas.width / Math.max(1, w);
    hy = h * o.horizon;
    f = (h - hy) * 0.9;
    room.width = Math.max(1, Math.round(w * dpr));
    room.height = Math.max(1, Math.round(h * dpr));
    const s = room.getContext("2d");
    if (!s) return;
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Back: luminous haze, brighter toward the horizon.
    const sky = s.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, "#e6dfd2");
    sky.addColorStop(1, tint(HAZE, 1));
    s.fillStyle = sky;
    s.fillRect(0, 0, w, hy + 1);
    s.fillStyle = tint(TILE, 1);
    s.fillRect(0, hy, w, h - hy);
    const cs = o.cellSize / 100;
    const far = 26;
    // Tiles in two close tones, row by row.
    for (let z = 0.35; z < far; z += cs) {
      const y0 = py(z + cs);
      const y1 = Math.min(h, py(z));
      if (y1 - y0 < 0.6) break;
      const span = Math.ceil(((w / 2) * (z + cs)) / f / cs) + 1;
      for (let j = -span; j <= span; j++) {
        const row = Math.round(z / cs);
        if ((row + j) % 2 === 0) continue;
        s.fillStyle = tint(TILE2, 1);
        s.beginPath();
        s.moveTo(px(j * cs, z), y1);
        s.lineTo(px((j + 1) * cs, z), y1);
        s.lineTo(px((j + 1) * cs, z + cs), y0);
        s.lineTo(px(j * cs, z + cs), y0);
        s.closePath();
        s.fill();
      }
    }
    // Terrazzo chips, flattened by perspective.
    const count = Math.round((w * (h - hy)) / 120);
    for (let i = 0; i < count; i++) {
      const y = hy + 2 + Math.random() * (h - hy);
      const x = Math.random() * w;
      const Z = f / (y - hy);
      const r = ((0.004 + Math.random() * 0.009) * f) / Z;
      if (r < 0.35) continue;
      const c = CHIPS[Math.floor(Math.random() * CHIPS.length)];
      s.fillStyle = tint(c, 0.7);
      s.beginPath();
      s.ellipse(x, y, Math.max(0, r), Math.max(0, r * Math.min(1, (y - hy) / (f * 0.8)) * 0.9), Math.random() * 0.4 - 0.2, 0, Math.PI * 2);
      s.fill();
    }
    // Grout: cross lines and converging rails, thinner with distance.
    s.strokeStyle = tint(G, 0.9);
    for (let z = 0.35; z < far; z += cs) {
      const y = py(z);
      if (y > h + 2) continue;
      s.lineWidth = Math.max(0.3, o.lineWidth * Math.min(1.4, 1.6 / z));
      s.globalAlpha = Math.min(1, 2.4 / z);
      s.beginPath();
      s.moveTo(0, y);
      s.lineTo(w, y);
      s.stroke();
    }
    s.globalAlpha = 1;
    const rails = s.createLinearGradient(0, hy, 0, h);
    rails.addColorStop(0, tint(G, 0));
    rails.addColorStop(0.25, tint(G, 0.45));
    rails.addColorStop(1, tint(G, 0.95));
    s.strokeStyle = rails;
    s.lineWidth = o.lineWidth;
    const span = Math.min(200, Math.ceil(((w / 2) * far) / f / cs));
    s.beginPath();
    for (let j = -span; j <= span; j++) {
      s.moveTo(px(j * cs, 0.3), py(0.3));
      s.lineTo(px(j * cs, far), py(far));
    }
    s.stroke();
    // The room sits in soft cool shade so the sunlight can glow against it.
    s.globalCompositeOperation = "multiply";
    const shade = s.createLinearGradient(0, hy, 0, h);
    shade.addColorStop(0, "rgb(230,227,222)");
    shade.addColorStop(1, "rgb(176,177,182)");
    s.fillStyle = shade;
    s.fillRect(0, hy, w, h - hy);
    s.globalCompositeOperation = "source-over";
    // Daylight haze swallowing the far floor.
    const haze = s.createLinearGradient(0, hy - h * 0.04, 0, hy + (h - hy) * 0.45);
    haze.addColorStop(0, tint(HAZE, 1));
    haze.addColorStop(0.25, tint(HAZE, 0.85));
    haze.addColorStop(1, tint(HAZE, 0));
    s.fillStyle = haze;
    s.fillRect(0, hy - h * 0.04, w, (h - hy) * 0.5 + h * 0.04);
  }

  function step(t/*: number*/, dt/*: number*/) {
    let target = 0.25 * Math.sin(t * 0.22 * o.speed);
    let liftT = 0;
    if (o.demo) {
      target = 0.75 * Math.sin(t * 0.35 * Math.max(0.3, o.speed));
      liftT = 0.5 + 0.5 * Math.sin(t * 0.23);
    }
    if (pointer.active && !reduced) {
      target = (pointer.x / w - 0.5) * 1.8;
      liftT = 1 - pointer.y / h;
    }
    if (dt === 0) {
      sun = target;
      lift = liftT;
      return;
    }
    // Under-damped spring: the light swings past the pointer and settles.
    sunV += (target - sun) * 38 * dt;
    sunV *= Math.exp(-5.5 * dt);
    sun += sunV * dt;
    liftV += (liftT - lift) * 30 * dt;
    liftV *= Math.exp(-6 * dt);
    lift += liftV * dt;
  }

  // One window's light on the floor: 2 x 3 panes split by mullions.
  function patch(x0/*: number*/, z0/*: number*/, wd/*: number*/, dp/*: number*/, skew/*: number*/, grow/*: number*/, a/*: number*/) {
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 3; r++) {
        const m = 0.05;
        const X0 = x0 + (c * wd) / 2 + m - grow;
        const X1 = x0 + ((c + 1) * wd) / 2 - m + grow;
        const Z0 = z0 + (r * dp) / 3 + m - grow;
        const Z1 = z0 + ((r + 1) * dp) / 3 - m + grow;
        if (Z0 <= 0.2) continue;
        ctx.fillStyle = tint(SUN, a);
        ctx.beginPath();
        ctx.moveTo(px(X0 + skew * Z0, Z0), py(Z0));
        ctx.lineTo(px(X1 + skew * Z0, Z0), py(Z0));
        ctx.lineTo(px(X1 + skew * Z1, Z1), py(Z1));
        ctx.lineTo(px(X0 + skew * Z1, Z1), py(Z1));
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function draw(t/*: number*/) {
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(room, 0, 0, w, h);
    const skew = 0.55 + sun * 0.6;
    const depth = 1.1 + lift * 0.8;
    // Volumetric shafts from the windows above-left, faint and warm.
    ctx.globalCompositeOperation = "screen";
    for (let k = 0; k < 3; k++) {
      const z = 1.2 + k * 2;
      const tx = px(-1.05 + skew * (z + depth / 2), z + depth / 2);
      const ty = py(z + depth / 2);
      const g = ctx.createLinearGradient(tx - w * 0.5, -h * 0.2, tx, ty);
      g.addColorStop(0, tint(SUN, 0));
      g.addColorStop(1, tint(SUN, 0.16));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(tx - w * 0.55 - (f / z) * 0.5, -h * 0.2);
      ctx.lineTo(tx - w * 0.55 + (f / z) * 0.5, -h * 0.2);
      ctx.lineTo(tx + (f / z) * 0.55, ty);
      ctx.lineTo(tx - (f / z) * 0.55, ty);
      ctx.closePath();
      ctx.fill();
    }
    // Sunlit patches with a soft penumbra (wider, fainter copies first).
    for (let k = 0; k < 3; k++) {
      const z0 = 0.8 + k * 2;
      for (let p = 3; p >= 0; p--) patch(-1.7, z0, 1.3, depth, skew, p * 0.03, p === 0 ? 0.85 : 0.16);
    }
    ctx.globalCompositeOperation = "source-over";
    // Warm vignette and grain.
    const v = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.45, Math.max(w, h) * 0.8);
    v.addColorStop(0, "rgba(90,70,50,0)");
    v.addColorStop(1, "rgba(90,70,50,0.22)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    if (grain) {
      const ox = Math.floor((Math.sin(t * 91.7) * 0.5 + 0.5) * 128);
      const oy = Math.floor((Math.cos(t * 57.3) * 0.5 + 0.5) * 128);
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = grain;
      ctx.fillRect(ox, oy, w, h);
      ctx.restore();
    }
  }

${engineTail(2, 1.5).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface GridOptions {
  lineColor: string;
  glowColor: string;
  speed: number;
  cellSize: number;
  horizon: number;
  lineWidth: number;
  /** Play the light sweep on a loop without a pointer (thumbnails, autoplay). */
  demo: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "infinite-grid",
  name: "Infinite grid",
  group: "background",
  summary: "A sunlit terrazzo atrium floor that recedes into daylight haze while window light swings across it.",
  description:
    "Infinite grid is a quiet architectural space: a terrazzo floor of limestone tiles, flecked with terracotta, sage and stone chips, ruled by grout lines that run to a vanishing point and dissolve into bright daylight haze. The floor is projected through a real pinhole camera, so tiles, chips and grout all compress correctly with distance.\n\nSunlight falls through three tall windows out of frame. Each window lands on the floor as six panes split by mullions, with a soft penumbra, and faint volumetric shafts hang in the air above them. Move the pointer and the sun swings on an under-damped spring, so the light overshoots a little and settles; move it up and down to stretch or shorten the patches.\n\nThe whole floor renders once per size, and each frame adds only the light, so it is very light on the CPU. Grain and a warm vignette finish the frame. Good for architecture, interiors, hospitality and calm editorial heroes.",
  controls,
  generate(values) {
    const lineColor = color(values, "lineColor", "#b7a283");
    const glowColor = color(values, "glowColor", "#ffd596");
    const speed = num(values, "speed", 0.6);
    const cellSize = num(values, "cellSize", 90);
    const horizon = num(values, "horizon", 0.4);
    const lineWidth = num(values, "lineWidth", 1.25);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface InfiniteGridProps {
  /** Grout line colour. */
  lineColor?: string;
  /** Colour of the sunlight. */
  glowColor?: string;
  /** Speed of the idle light drift. 0 holds the light still. */
  speed?: number;
  /** Tile size (40 – 200). */
  cellSize?: number;
  /** Horizon height as a fraction of the container. */
  horizon?: number;
  /** Grout weight in px. */
  lineWidth?: number;
  /** Sweep the light on a loop even without a pointer. */
  autoplay?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function InfiniteGrid({
  lineColor = "${lineColor}",
  glowColor = "${glowColor}",
  speed = ${n(speed)},
  cellSize = ${n(cellSize)},
  horizon = ${n(horizon)},
  lineWidth = ${n(lineWidth)},
  autoplay = false,
  className,
}: InfiniteGridProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountInfiniteGrid(canvas, { lineColor, glowColor, speed, cellSize, horizon, lineWidth, demo: autoplay, maxDpr: 2 });
  }, [lineColor, glowColor, speed, cellSize, horizon, lineWidth, autoplay]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${BG}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pan-y" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Infinite grid",
      BG,
      `  .infinite-grid { position: relative; height: 100%; overflow: hidden; background: ${BG}; }
  .infinite-grid canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }`,
      `<div class="infinite-grid"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountInfiniteGrid(document.querySelector(".infinite-grid canvas"), {
  lineColor: "${lineColor}", glowColor: "${glowColor}", speed: ${n(speed)}, cellSize: ${n(cellSize)}, horizon: ${n(horizon)}, lineWidth: ${n(lineWidth)}, demo: false, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy infinite-grid.tsx into your components folder.", "Render <InfiniteGrid /> inside a container with a height."],
  usage: `<InfiniteGrid className="h-[560px] w-full" cellSize={90} horizon={0.4} />`,
  accessibility:
    "The canvas is decorative (aria-hidden). With prefers-reduced-motion it renders one composed still frame and ignores the pointer. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D with multiply and screen compositing. Works in all evergreen browsers; DPR is capped at 2.",
  tags: ["grid", "perspective", "architecture", "daylight", "terrazzo", "canvas"],
  tier: "free",
  tone: "light",
};
