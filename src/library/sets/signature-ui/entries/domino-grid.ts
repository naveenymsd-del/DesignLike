import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { mix } from "../shared/color";

const controls: ControlDef[] = [
  {
    name: "set",
    label: "Domino set",
    type: "select",
    options: [
      { value: "ivory", label: "Ivory with ebony pips" },
      { value: "ebony", label: "Ebony with bone pips" },
      { value: "bakelite", label: "Butterscotch Bakelite" },
    ],
    default: "ivory",
  },
  { name: "felt", label: "Table baize", type: "color", default: "#1f5a43" },
  { name: "chain", label: "Chain reaction length", type: "range", min: 0, max: 12, step: 1, default: 4 },
  { name: "reach", label: "Pointer reach", type: "range", min: 20, max: 120, step: 5, default: 46, unit: "px" },
  { name: "gravity", label: "Gravity", type: "range", min: 10, max: 60, step: 1, default: 30 },
  { name: "rest", label: "Stand back up after", type: "range", min: 0.6, max: 6, step: 0.1, default: 1.8, unit: "s" },
  { name: "size", label: "Domino size", type: "range", min: 0.6, max: 1.5, step: 0.05, default: 1 },
];

const ENGINE = String.raw`function mountDominoGrid(root/*@: HTMLElement*/, o/*@: DominoGridOptions*/)/*@: () => void*/ {
  /*@type Tile = { i: number; j: number; x: number; y: number; th: number; w: number; ux: number; uy: number; state: number; gen: number; at: number; down: number; told: boolean; a: number; b: number; jit: number };*/
  const reduced = sigReduced();
  const SETS/*@: Record<string, number[][]>*/ = {
    ivory: [[244, 236, 218], [28, 24, 22], [176, 140, 76]],
    ebony: [[38, 34, 33], [236, 228, 210], [196, 160, 92]],
    bakelite: [[226, 160, 64], [58, 30, 16], [250, 230, 190]],
  };
  const pal = SETS[o.set] || SETS.ivory;
  const [fr, fg, fb] = sigRgb(o.felt);
  const KY = 0.5;
  const KZ = 0.88;
  const PERSP = 1500;
  const L = [-0.55, -0.42, 0.72];
  const ll = Math.hypot(L[0], L[1], L[2]);
  L[0] /= ll;
  L[1] /= ll;
  L[2] /= ll;
  const VD = [0, KZ, -KY];

  let W = 0;
  let H = 0;
  let cx = 0;
  let baseY = 0;
  let s = 1;
  let dw = 26;
  let dd = 8;
  let dh = 46;
  let gapX = 40;
  let gapY = 48;
  let cols = 0;
  let rows = 0;
  let tiles/*@: Tile[]*/ = [];
  let now = 0;
  let px = -1e4;
  let py = -1e4;
  let pointerIn = false;
  let touched = false;
  let demoPrev = 0;

  const bg = sigCanvas(root, "sig-dm__felt", o.maxDpr, () => {
    layout();
    paintFelt();
    loop.kick();
  });
  const fx = sigCanvas(root, "sig-dm__tiles", o.maxDpr, () => loop.kick());
  const shadow = document.createElement("canvas");
  const sctx = shadow.getContext("2d")/*@ as CanvasRenderingContext2D*/;

  function proj(x/*@: number*/, y/*@: number*/, z/*@: number*/)/*@: [number, number]*/ {
    const f = 1 / (1 + y / PERSP);
    return [cx + (x - cx) * f, baseY - (y * KY + z * KZ) * f];
  }
  function unproj(sx/*@: number*/, sy/*@: number*/)/*@: [number, number]*/ {
    const u = baseY - sy;
    const y = u / (KY - u / PERSP);
    const f = 1 / (1 + y / PERSP);
    return [cx + (sx - cx) / f, y];
  }

  function layout() {
    W = fx.w;
    H = fx.h;
    s = Math.max(0.5, Math.min(1.25, Math.min(W / 760, H / 470))) * o.size;
    dw = 26 * s;
    dd = 8 * s;
    dh = 46 * s;
    gapX = 42 * s;
    gapY = 50 * s;
    cx = W / 2;
    baseY = H - 34 * s;
    const usable = (H - 34 * s - dh * KZ - 24 * s) / KY;
    rows = Math.max(2, Math.floor(usable / gapY));
    const r = sigRand(17);
    const next/*@: Tile[]*/ = [];
    for (let j = 0; j < rows; j++) {
      const y = 18 * s + j * gapY;
      const f = 1 / (1 + y / PERSP);
      const span = (W - 60 * s) / f;
      cols = Math.max(2, Math.floor(span / gapX));
      const x0 = cx - ((cols - 1) * gapX) / 2;
      for (let i = 0; i < cols; i++) {
        next.push({ i, j, x: x0 + i * gapX + ((j % 2) * gapX) / 2 - gapX / 4, y, th: 0, w: 0, ux: 0, uy: 1, state: 0, gen: 0, at: 0, down: 0, told: false, a: Math.floor(r() * 7), b: Math.floor(r() * 7), jit: r() });
      }
    }
    tiles = next;
    shadow.width = fx.canvas.width;
    shadow.height = fx.canvas.height;
  }

  function paintFelt() {
    const { ctx, w, h, dpr } = bg;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgb(" + Math.min(255, fr * 1.35) + "," + Math.min(255, fg * 1.3) + "," + Math.min(255, fb * 1.25) + ")");
    g.addColorStop(0.55, "rgb(" + fr + "," + fg + "," + fb + ")");
    g.addColorStop(1, "rgb(" + fr * 0.55 + "," + fg * 0.55 + "," + fb * 0.55 + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Lamp pool from the upper left.
    const lamp = ctx.createRadialGradient(w * 0.28, h * 0.1, 0, w * 0.28, h * 0.1, Math.max(w, h) * 0.9);
    lamp.addColorStop(0, "rgba(255,236,190,0.22)");
    lamp.addColorStop(1, "rgba(255,236,190,0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
    // Baize nap: short fibres in two tones.
    const r = sigRand(5);
    for (let k = 0; k < w * h * 0.06; k++) {
      const x = r() * w;
      const y = r() * h;
      ctx.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(x, y, 1 + r() * 1.5, 0.6);
    }
  }

  function trigger(t/*@: Tile*/, ux/*@: number*/, uy/*@: number*/, gen/*@: number*/, at/*@: number*/) {
    if (t.state === 1 || t.state === 2 || (t.state === 3 && t.th > 0.25)) return;
    const l = Math.hypot(ux, uy) || 1;
    t.ux = ux / l;
    t.uy = uy / l;
    t.gen = gen;
    t.at = at;
    t.told = false;
    t.state = 4;
    if (reduced) {
      t.state = 2;
      t.th = 1.05;
      t.down = now;
    }
    loop.kick();
  }

  function chainFrom(t/*@: Tile*/) {
    if (t.gen >= o.chain) return;
    for (const n of tiles) {
      if (n === t || Math.abs(n.j - t.j) > 1) continue;
      const dx = n.x - t.x;
      const dy = n.y - t.y;
      const d = Math.hypot(dx, dy);
      if (d > Math.max(gapX, gapY) * 1.35) continue;
      if ((dx * t.ux + dy * t.uy) / d < 0.5) continue;
      trigger(n, dx / d + t.ux, dy / d + t.uy, t.gen + 1, now + 0.02);
    }
  }

  function ring(x/*@: number*/, y/*@: number*/) {
    for (const t of tiles) {
      const dx = t.x - x;
      const dy = t.y - y;
      const d = Math.hypot(dx, dy) || 1;
      trigger(t, dx / d, dy / d, 99, now + d / (420 * s));
    }
  }

  // Box corners in world space for a tile at its current tilt.
  const C = new Float32Array(24);
  function corners(t/*@: Tile*/) {
    const ext = Math.abs(t.ux) * dw * 0.5 + Math.abs(t.uy) * dd * 0.5;
    const ct = Math.cos(t.th);
    const st = Math.sin(t.th);
    for (let k = 0; k < 8; k++) {
      const lx = (k & 1 ? 0.5 : -0.5) * dw;
      const ly = (k & 2 ? 0.5 : -0.5) * dd;
      const lz = k & 4 ? dh : 0;
      // Relative to the pivot edge on the fall side.
      const rx = lx - t.ux * ext;
      const ry = ly - t.uy * ext;
      const a = rx * t.ux + ry * t.uy;
      const px2 = rx - a * t.ux;
      const py2 = ry - a * t.uy;
      const a2 = a * ct + lz * st;
      const z2 = -a * st + lz * ct;
      C[k * 3] = t.x + t.ux * ext + px2 + a2 * t.ux;
      C[k * 3 + 1] = t.y + t.uy * ext + py2 + a2 * t.uy;
      C[k * 3 + 2] = Math.max(0, z2);
    }
  }

  const FACES = [
    [0, 1, 5, 4, 0, -1, 0],
    [3, 2, 6, 7, 0, 1, 0],
    [2, 0, 4, 6, -1, 0, 0],
    [1, 3, 7, 5, 1, 0, 0],
    [4, 5, 7, 6, 0, 0, 1],
  ];
  const PIPS = [[], [[0.5, 0.5]], [[0.27, 0.25], [0.73, 0.75]], [[0.27, 0.25], [0.5, 0.5], [0.73, 0.75]], [[0.27, 0.25], [0.73, 0.25], [0.27, 0.75], [0.73, 0.75]], [[0.27, 0.25], [0.73, 0.25], [0.5, 0.5], [0.27, 0.75], [0.73, 0.75]], [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]]];

  function tone(rgb/*@: number[]*/, k/*@: number*/) {
    return "rgb(" + Math.round(Math.min(255, rgb[0] * k)) + "," + Math.round(Math.min(255, rgb[1] * k)) + "," + Math.round(Math.min(255, rgb[2] * k)) + ")";
  }

  function rotN(t/*@: Tile*/, nx/*@: number*/, ny/*@: number*/, nz/*@: number*/)/*@: [number, number, number]*/ {
    const a = nx * t.ux + ny * t.uy;
    const pxn = nx - a * t.ux;
    const pyn = ny - a * t.uy;
    const ct = Math.cos(t.th);
    const st = Math.sin(t.th);
    const a2 = a * ct + nz * st;
    return [pxn + a2 * t.ux, pyn + a2 * t.uy, -a * st + nz * ct];
  }

  function drawTile(ctx/*@: CanvasRenderingContext2D*/, t/*@: Tile*/, dpr/*@: number*/) {
    corners(t);
    const P/*@: [number, number][]*/ = [];
    for (let k = 0; k < 8; k++) P.push(proj(C[k * 3], C[k * 3 + 1], C[k * 3 + 2]));
    for (const f of FACES) {
      const n = rotN(t, f[4], f[5], f[6]);
      if (n[0] * VD[0] + n[1] * VD[1] + n[2] * VD[2] >= -0.001) continue;
      const lit = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      const k = 0.42 + 0.72 * lit;
      ctx.beginPath();
      ctx.moveTo(P[f[0]][0], P[f[0]][1]);
      for (let q = 1; q < 4; q++) ctx.lineTo(P[f[q]][0], P[f[q]][1]);
      ctx.closePath();
      ctx.fillStyle = tone(pal[0], k);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
      if (f[5] === -1) {
        // Front face: map the unit square onto the face and print the pips.
        const o2 = P[0];
        const ax = P[1][0] - o2[0];
        const ay = P[1][1] - o2[1];
        const bx = P[4][0] - o2[0];
        const by = P[4][1] - o2[1];
        ctx.save();
        ctx.setTransform(dpr * ax, dpr * ay, dpr * bx, dpr * by, dpr * o2[0], dpr * o2[1]);
        ctx.fillStyle = tone(pal[1], 0.6 + 0.5 * lit);
        ctx.fillRect(0.12, 0.494, 0.76, 0.012);
        const rx = (2.3 * s) / dw;
        const ry = (2.3 * s) / dh;
        const half = (v/*@: number*/, v0/*@: number*/) => {
          for (const p of PIPS[v]) {
            ctx.beginPath();
            ctx.ellipse(p[0], v0 + p[1] * 0.4 + 0.05, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        };
        half(t.a, 0);
        half(t.b, 0.5);
        // Brass spinner at the centre.
        ctx.fillStyle = tone(pal[2], 0.8 + 0.5 * lit);
        ctx.beginPath();
        ctx.ellipse(0.5, 0.5, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (f[6] === 1) {
        // Top edge catches the lamp.
        ctx.strokeStyle = "rgba(255,250,235," + (0.25 + 0.3 * lit).toFixed(3) + ")";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(P[4][0], P[4][1]);
        ctx.lineTo(P[5][0], P[5][1]);
        ctx.stroke();
      }
    }
  }

  function shadowOf(t/*@: Tile*/) {
    corners(t);
    const pts/*@: [number, number][]*/ = [];
    for (let k = 0; k < 8; k++) {
      const z = C[k * 3 + 2];
      pts.push(proj(C[k * 3] - (L[0] / L[2]) * z, C[k * 3 + 1] - (L[1] / L[2]) * z, 0));
    }
    // Convex hull (gift wrap) of the projected box.
    let start = 0;
    for (let k = 1; k < 8; k++) if (pts[k][0] < pts[start][0]) start = k;
    let p = start;
    sctx.beginPath();
    sctx.moveTo(pts[p][0], pts[p][1]);
    for (let guard = 0; guard < 9; guard++) {
      let q = (p + 1) % 8;
      for (let r = 0; r < 8; r++) {
        const cr = (pts[q][0] - pts[p][0]) * (pts[r][1] - pts[p][1]) - (pts[q][1] - pts[p][1]) * (pts[r][0] - pts[p][0]);
        if (cr < 0) q = r;
      }
      p = q;
      if (p === start) break;
      sctx.lineTo(pts[p][0], pts[p][1]);
    }
    sctx.closePath();
    sctx.fill();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (!tiles.length) layout();
    if (o.autoplay && !touched && !reduced) {
      const c = t % 8;
      if (c < demoPrev) demoPrev = 0;
      if (demoPrev < 0.6 && c >= 0.6) {
        const [wx, wy] = unproj(W * 0.3, baseY - (rows * gapY * KY) * 0.55);
        ring(wx, wy);
      }
      demoPrev = c;
    }
    if (pointerIn && !reduced) {
      for (const tl of tiles) {
        if (tl.state !== 0) continue;
        const dx = tl.x - px;
        const dy = tl.y - py;
        const d = Math.hypot(dx, dy);
        if (d < o.reach * s * 1.2) trigger(tl, dx, dy, 0, now);
      }
    }
    let busy = false;
    for (const tl of tiles) {
      if (tl.state === 4 && now >= tl.at) {
        tl.state = 1;
        tl.w = 0.6;
      }
      if (tl.state === 1) {
        // Angular gravity: a domino tips slowly, then rushes.
        tl.w += o.gravity * (Math.sin(tl.th) + 0.06) * dt;
        tl.th += tl.w * dt;
        if (!tl.told && tl.th > 0.5) {
          tl.told = true;
          chainFrom(tl);
        }
        if (tl.th >= 1.05) {
          tl.th = 1.05;
          if (tl.w > 1.2) tl.w = -tl.w * 0.28;
          else {
            tl.w = 0;
            tl.state = 2;
            tl.down = now;
          }
        }
      } else if (tl.state === 2) {
        const near = pointerIn && Math.hypot(tl.x - px, tl.y - py) < o.reach * s * 1.6;
        if (!near && now - tl.down > o.rest + tl.jit * 0.5 + tl.j * 0.04) tl.state = 3;
      } else if (tl.state === 3) {
        // Stand up on an under-damped spring, with a little wobble at the top.
        tl.w += (-70 * tl.th - 7 * tl.w) * dt;
        tl.th += tl.w * dt;
        if (tl.th < -0.04) {
          tl.th = -0.04;
          tl.w = -tl.w * 0.3;
        }
        if (Math.abs(tl.th) < 0.003 && Math.abs(tl.w) < 0.05) {
          tl.th = 0;
          tl.w = 0;
          tl.state = 0;
        }
      }
      if (tl.state !== 0) busy = true;
    }
    if (reduced) {
      for (const tl of tiles) if (tl.state === 2 && !pointerIn) {
        tl.state = 0;
        tl.th = 0;
      }
    }

    const { ctx, dpr } = fx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Shadows: all into one layer so overlaps never double up, then blurred once.
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, W, H);
    sctx.fillStyle = "#000";
    for (const tl of tiles) shadowOf(tl);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.42;
    ctx.filter = "blur(" + Math.round(2.5 * dpr * s) + "px)";
    ctx.drawImage(shadow, 0, 0);
    ctx.restore();
    // Painter's order: far to near along the view direction.
    const order = tiles.slice().sort((a, b) => {
      const da = (a.y + a.uy * Math.sin(a.th) * dh * 0.5) * KZ - Math.cos(a.th) * dh * 0.5 * -KY;
      const db = (b.y + b.uy * Math.sin(b.th) * dh * 0.5) * KZ - Math.cos(b.th) * dh * 0.5 * -KY;
      return db - da;
    });
    for (const tl of order) drawTile(ctx, tl, dpr);

    if (reduced) return false;
    return busy || pointerIn || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    const w = unproj(e.clientX - r.left, e.clientY - r.top);
    px = w[0];
    py = w[1];
    pointerIn = true;
    loop.kick();
  };
  const leave = () => {
    pointerIn = false;
    loop.kick();
  };
  const click = (e/*@: MouseEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    const w = unproj(e.clientX - r.left, e.clientY - r.top);
    ring(w[0], w[1]);
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("click", click);
  return () => {
    loop.stop();
    bg.destroy();
    fx.destroy();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("click", click);
  };
}`;

const CSS = String.raw`.sig-dm { position: relative; isolation: isolate; width: 100%; height: 100%; min-height: 300px; overflow: hidden; background: var(--dm-felt); border-radius: 0; touch-action: pan-y; }
.sig-dm__felt, .sig-dm__tiles { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sig-dm__rail { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 14px; background: linear-gradient(180deg, var(--dm-wood-hi), var(--dm-wood) 45%, var(--dm-wood-lo)); box-shadow: 0 -2px 6px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,235,200,.35); pointer-events: none; }
.sig-dm__plate { position: absolute; z-index: 3; left: 50%; bottom: 3px; transform: translateX(-50%); padding: 1px 10px; border-radius: 2px; font: 600 9px/1.4 "Iowan Old Style", Georgia, serif; letter-spacing: .08em; color: #3b2a12; background: linear-gradient(180deg, #f0d79a, #b8913f); box-shadow: 0 1px 1px rgba(0,0,0,.4); pointer-events: none; white-space: nowrap; }
.sig-dm-stage { display: grid; overflow: hidden; background: var(--dm-felt); }`;

export const spec: SigSpec = {
  key: "domino-grid",
  fn: "mountDominoGrid",
  component: "DominoGrid",
  title: "Domino grid",
  kind: "surface",
  hint: "Sweep across the dominoes, click to start a chain reaction",
  helpers: ["reduced", "loop", "canvas", "rgb", "rand"],
  engine: ENGINE,
  optionsType: "set: string; felt: string; chain: number; reach: number; gravity: number; rest: number; size: number;",
  css: CSS,
  rootClass: "sig-dm",
  stageClass: "sig-dm-stage",
  vars: (v) => {
    const felt = color(v, "felt", "#1f5a43");
    return {
      "--dm-felt": felt,
      "--dm-wood": "#6b3f22",
      "--dm-wood-hi": "#9a6337",
      "--dm-wood-lo": "#3c2112",
      "--dm-felt-lo": mix(felt, -0.4),
    };
  },
  options: (v) => ({
    set: str(v, "set", "ivory"),
    felt: color(v, "felt", "#1f5a43"),
    chain: num(v, "chain", 4),
    reach: num(v, "reach", 46),
    gravity: num(v, "gravity", 30),
    rest: num(v, "rest", 1.8),
    size: num(v, "size", 1),
  }),
  rootAttrs: () => 'role="img" aria-label="A table of standing dominoes that topple away from the pointer"',
  inner: () => `<span class="sig-dm__rail" aria-hidden="true"></span><span class="sig-dm__plate" aria-hidden="true">Double six</span>`,
};

export const entry: LibraryEntry = {
  key: "domino-grid",
  name: "Domino grid",
  group: "hover",
  summary: "Rows of real dominoes on green baize topple away from your pointer in a chain reaction, cast lamp shadows, and stand back up one by one.",
  description:
    "A games table under a warm lamp: rows of ivory dominoes with ebony pips and brass spinners stand on green baize. Sweep the pointer through them and the nearest ones tip away from you; as each one passes the point of no return it knocks over its neighbours, for as many generations as you allow. Click and a ring of falls travels out from the click like a stone dropped in water.\n\nEach domino is a real box in 3D: it rotates about the edge it falls over, accelerates under angular gravity, bounces once as it lands against the next tile, and casts a soft shadow from the lamp that stretches as it leans. A few seconds later they stand back up on an under-damped spring with a small wobble at the top.\n\nIt is one canvas for the felt, drawn once, and one for the tiles; the loop sleeps when every domino is standing.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy domino-grid.tsx into your components folder.", "Give <DominoGrid /> a sized parent (it fills 100% of it) and use it as a playful section backdrop or empty state."],
  usage: `<div style={{ height: 420 }}>
  <DominoGrid />
</div>`,
  accessibility:
    "Purely decorative motion: the surface has role=\"img\" with a short description, so it never traps focus. With prefers-reduced-motion the dominoes are drawn still; pointer contact lays nearby tiles flat without any animation and they reset when the pointer leaves.",
  browserNotes: "Canvas 2D. Shadow blur uses the canvas filter property (Chrome, Edge, Firefox); Safari draws crisper shadows.",
  tags: ["hover", "dominoes", "physics", "3d", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "dark",
};
