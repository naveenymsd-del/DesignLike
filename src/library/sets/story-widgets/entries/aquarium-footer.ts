import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, shade, widgetEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "brand", label: "Brand", type: "text", default: "Tidewater", maxLength: 24 },
  { name: "tagline", label: "Tagline", type: "text", default: "Field notes from the shallow end, posted every second Sunday.", maxLength: 90 },
  { name: "water", label: "Water", type: "color", default: "#0f5a63" },
  { name: "fish", label: "Fish", type: "color", default: "#f2a65a" },
  { name: "count", label: "School size", type: "range", min: 10, max: 80, step: 2, default: 38 },
  { name: "bubbles", label: "Bubbles", type: "toggle", default: true },
  { name: "current", label: "Current", type: "range", min: 0.3, max: 2, step: 0.1, default: 1 },
];

const COLUMNS: [string, string[]][] = [
  ["Reef", ["Studio", "Journal", "Field guides"]],
  ["Currents", ["Changelog", "Status", "Docs"]],
  ["Harbour", ["Contact", "Press kit", "Privacy"]],
];

export const piece: Piece = {
  key: "aquarium-footer",
  component: "AquariumFooter",
  root: "dl-aquarium",
  tag: "footer",
  hint: "Move the pointer: the school follows it",
  css: `
.dl-aquarium { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; min-height: var(--dl-fill, 620px); padding-top: clamp(200px, 34cqi, 300px); display: flex; flex-direction: column; justify-content: flex-end; container-type: inline-size; font-family: ${FONT.sans}; color: #eaf6f3;
  background: linear-gradient(180deg, var(--af-top) 0%, var(--af-water) 45%, var(--af-deep) 100%); }
${grainCss("dl-aquarium", 0.08, 0.38)}
.dl-aquarium *, .dl-aquarium *::before, .dl-aquarium *::after { box-sizing: border-box; }
.dl-aquarium .af-sea { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 0; }
.dl-aquarium .af-inner { position: relative; z-index: 2; margin: 0 clamp(16px, 4cqi, 48px) clamp(16px, 3cqi, 32px); padding: clamp(22px, 3.4cqi, 36px); border-radius: 22px; background: linear-gradient(180deg, rgba(4,30,36,.34), rgba(3,22,28,.6)); border: 1px solid rgba(190,240,235,.16); box-shadow: inset 0 1px 0 rgba(220,255,250,.14), 0 30px 60px -30px rgba(0,0,0,.6); backdrop-filter: blur(10px) saturate(1.2); -webkit-backdrop-filter: blur(10px) saturate(1.2); }
.dl-aquarium .af-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr)); gap: clamp(18px, 3cqi, 40px); }
.dl-aquarium .af-brand { margin: 0 0 10px; font: 750 clamp(26px, 3.4cqi, 34px)/1 ${FONT.display}; letter-spacing: -0.035em; color: #f4fbf9; }
.dl-aquarium .af-tag { margin: 0 0 18px; font-size: 15px; line-height: 1.55; color: #c4ddd8; max-width: 34ch; }
.dl-aquarium .af-surface { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; font: 600 14px ${FONT.sans}; color: #08262c; text-decoration: none; background: linear-gradient(180deg, var(--af-fish-hi), var(--af-fish)); box-shadow: inset 0 1px 0 rgba(255,255,255,.45), 0 10px 20px -10px rgba(0,0,0,.6); transition: transform .45s cubic-bezier(.3,1.7,.5,1); }
.dl-aquarium .af-surface:hover { transform: translateY(-2px); }
.dl-aquarium .af-surface svg { width: 16px; height: 16px; }
.dl-aquarium .af-col h3 { margin: 4px 0 12px; font: 650 14px ${FONT.sans}; color: #9fd3cb; }
.dl-aquarium .af-col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.dl-aquarium .af-col a { color: #eaf6f3; text-decoration: none; font-size: 15px; background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .35s cubic-bezier(.2,.8,.2,1); }
.dl-aquarium .af-col a:hover { background-size: 100% 1px; }
.dl-aquarium a:focus-visible { outline: 2px solid #f4fbf9; outline-offset: 3px; border-radius: 4px; }
.dl-aquarium .af-base { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: clamp(18px, 3cqi, 28px); padding-top: 16px; border-top: 1px solid rgba(190,240,235,.14); font-size: 13px; color: #a9c9c3; }
@container (max-width: 720px) {
  .dl-aquarium .af-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .dl-aquarium .af-lead { grid-column: 1 / -1; }
}
@container (max-width: 440px) { .dl-aquarium .af-grid { grid-template-columns: 1fr 1fr; } }`,
  vars: (v) => {
    const water = color(v, "water", "#0f5a63");
    const fish = color(v, "fish", "#f2a65a");
    return {
      "--af-water": water,
      "--af-top": shade(water, 0.28),
      "--af-deep": shade(water, -0.72),
      "--af-fish": fish,
      "--af-fish-hi": shade(fish, 0.3),
      "--af-glow": alpha(shade(water, 0.6), 0.2),
    };
  },
  markup: (v) => {
    const brand = str(v, "brand", "Tidewater") || "Brand";
    return [
      h("canvas", { class: "af-sea", "aria-hidden": "true" }),
      h(
        "div",
        { class: "af-inner" },
        h(
          "div",
          { class: "af-grid" },
          h(
            "div",
            { class: "af-lead" },
            h("p", { class: "af-brand" }, brand),
            h("p", { class: "af-tag" }, str(v, "tagline", "")),
            h(
              "a",
              { class: "af-surface", href: "#top" },
              h("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "aria-hidden": "true" }, h("path", { d: "M8 13V3M3.5 7.5 8 3l4.5 4.5" })),
              "Back to the surface",
            ),
          ),
          COLUMNS.map(([title, links]) =>
            h("nav", { class: "af-col", "aria-label": title }, h("h3", null, title), h("ul", null, links.map((l) => h("li", null, h("a", { href: "#" }, l))))),
          ),
        ),
        h("div", { class: "af-base" }, h("span", null, `© 2027 ${brand}. Sample footer content.`), h("span", null, "No fish were harmed: they are drawn live in your browser.")),
      ),
    ];
  },
  opts: (v) => ({
    fish: color(v, "fish", "#f2a65a"),
    water: color(v, "water", "#0f5a63"),
    count: Math.round(num(v, "count", 38)),
    bubbles: bool(v, "bubbles", true),
    current: num(v, "current", 1),
  }),
  optsType: "{ fish: string; water: string; count: number; bubbles: boolean; current: number; demo?: boolean }",
  helpers: ["loop", "fit", "rng"],
  script: `
  const cv = $«<HTMLCanvasElement>»(".af-sea");
  const ctx = cv.getContext("2d");
  if (!ctx) return () => cleanups.forEach((f) => f());
  const g = ctx;
  let W = 1, H = 1, K = 1;
  const rand = rng(20270514);
  «type Fish = { x: number; y: number; vx: number; vy: number; s: number; z: number; ph: number };
  type Kelp = { x: number; h: number; ph: number; w: number };
  type Bubble = { x: number; y: number; r: number; v: number; ph: number };»
  let fish«: Fish[]» = [], kelp«: Kelp[]» = [], bubbles«: Bubble[]» = [];
  const pointer = { x: 0, y: 0, on: false };
  const hex = (c«: string», a«: number») => {
    const s = c.length === 4 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1);
    const n = parseInt(s, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  };
  const spawn = () => {
    fish = [];
    for (let i = 0; i < o.count; i++) {
      const a = rand() * Math.PI * 2;
      fish.push({ x: W * (0.3 + rand() * 0.4), y: H * (0.1 + rand() * 0.3), vx: Math.cos(a) * 40, vy: Math.sin(a) * 20, s: 0.75 + rand() * 0.6, z: rand(), ph: rand() * 6.28 });
    }
    kelp = [];
    const nk = Math.max(5, Math.round(W / 120));
    for (let i = 0; i < nk; i++) kelp.push({ x: (i + 0.3 + rand() * 0.4) * (W / nk), h: H * (0.35 + rand() * 0.4), ph: rand() * 6.28, w: 7 + rand() * 6 });
    bubbles = [];
    for (let i = 0; i < 26; i++) bubbles.push({ x: rand() * W, y: rand() * H, r: 1.2 + rand() * 3.2, v: 18 + rand() * 30, ph: rand() * 6.28 });
  };
  let count = -1;
  let redraw = () => {};
  let still = () => {};
  fit(cv, (w, h, k) => { W = w; H = h; K = k; spawn(); count = o.count; if (reduce) still(); else redraw(); });
  on«<PointerEvent>»(root, "pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * W;
    pointer.y = ((e.clientY - r.top) / r.height) * H;
    pointer.on = true;
  });
  on(root, "pointerleave", () => { pointer.on = false; });

  const floorY = (x«: number») => H - 34 - Math.sin(x * 0.006 + 1) * 10 - Math.sin(x * 0.017) * 4;

  const drawWater = (t«: number») => {
    g.clearRect(0, 0, W, H);
    // Light shafts from the surface, swaying slowly; additive so they glow.
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const cx = W * (0.08 + i * 0.18) + Math.sin(t * 0.25 * o.current + i * 1.7) * 40;
      const spread = 70 + i * 13;
      const grd = g.createLinearGradient(0, 0, 0, H * 0.95);
      grd.addColorStop(0, "rgba(200,255,240,0.11)");
      grd.addColorStop(1, "rgba(200,255,240,0)");
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(cx - 24, 0);
      g.lineTo(cx + 24, 0);
      g.lineTo(cx + spread + 90, H);
      g.lineTo(cx - spread + 90, H);
      g.closePath();
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    // Sand floor with a tinted, rippled surface.
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, floorY(x));
    g.lineTo(W, H);
    g.closePath();
    const sand = g.createLinearGradient(0, H - 60, 0, H);
    sand.addColorStop(0, "rgba(190,175,128,0.55)");
    sand.addColorStop(1, "rgba(60,70,55,0.9)");
    g.fillStyle = sand;
    g.fill();
    g.strokeStyle = "rgba(230,255,240,0.12)";
    g.lineWidth = 1;
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y = floorY(x) + 8 + j * 8 + Math.sin(x * 0.05 + t * 0.8 + j) * 1.5;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
  };

  const drawKelp = (t«: number», back«: boolean») => {
    kelp.forEach((k, idx) => {
      if ((idx % 2 === 0) !== back) return;
      const segs = 14;
      let px = k.x, py = floorY(k.x) + 6;
      for (let i = 1; i <= segs; i++) {
        const f = i / segs;
        const sway = Math.sin(t * 0.9 * o.current + k.ph + f * 2.4) * 26 * f * f + Math.sin(t * 0.4 * o.current + k.ph) * 10 * f;
        const nx = k.x + sway, ny = floorY(k.x) + 6 - k.h * f;
        g.strokeStyle = back ? "rgba(36,86,62," + (0.55 + f * 0.2) + ")" : "rgba(58,118,72," + (0.85 - f * 0.2) + ")";
        g.lineWidth = k.w * (1 - f * 0.75) * (back ? 0.8 : 1);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(nx, ny);
        g.stroke();
        if (i % 3 === 0) {
          // Blades: small leaves alternating sides.
          const side = i % 2 ? 1 : -1;
          g.fillStyle = back ? "rgba(40,96,66,0.55)" : "rgba(84,146,84,0.8)";
          g.beginPath();
          g.ellipse(nx + side * 9, ny + 2, 11, 3.5, side * 0.7 + sway * 0.01, 0, Math.PI * 2);
          g.fill();
        }
        px = nx; py = ny;
      }
    });
  };

  const drawFish = (f«: Fish», t«: number») => {
    const a = Math.atan2(f.vy, f.vx);
    const speed = Math.hypot(f.vx, f.vy);
    const s = f.s * (0.95 + f.z * 0.75);
    const wag = Math.sin(t * (8 + speed * 0.04) + f.ph) * 0.35;
    g.save();
    g.translate(f.x, f.y);
    g.rotate(a);
    g.scale(s, s);
    g.globalAlpha = 0.55 + f.z * 0.45;
    // Tail
    g.fillStyle = hex(o.fish, 0.9);
    g.beginPath();
    g.moveTo(-8, 0);
    g.lineTo(-16, -5 + wag * 6);
    g.lineTo(-15, 5 + wag * 6);
    g.closePath();
    g.fill();
    // Body with a lit back and pale belly.
    const body = g.createLinearGradient(0, -5, 0, 5);
    body.addColorStop(0, hex(o.fish, 1));
    body.addColorStop(0.55, hex(o.fish, 0.95));
    body.addColorStop(1, "rgba(255,240,220,0.9)");
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(11, 0);
    g.quadraticCurveTo(4, -6, -9, -1);
    g.quadraticCurveTo(4, 6, 11, 0);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.5)";
    g.fillRect(-2, -3.2, 6, 0.9);
    g.fillStyle = "#0a1a1c";
    g.beginPath();
    g.arc(6.5, -1, 1.1, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.globalAlpha = 1;
  };

  let wx = 0, wy = 0;
  const steer = (t«: number», dt«: number») => {
    if (count !== o.count) { spawn(); count = o.count; }
    // Target: the pointer, or a slow wandering point (card demo and idle).
    let tx, ty;
    if (pointer.on && !o.demo) { tx = pointer.x; ty = Math.min(pointer.y, H * 0.48); }
    else { tx = W * (0.5 + Math.sin(t * 0.21) * 0.36); ty = H * (0.24 + Math.sin(t * 0.37 + 1) * 0.11); }
    wx = tx; wy = ty;
    const n = fish.length;
    for (let i = 0; i < n; i++) {
      const f = fish[i];
      let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, c = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const o2 = fish[j];
        const dx = o2.x - f.x, dy = o2.y - f.y, d2 = dx * dx + dy * dy;
        if (d2 < 3600) {
          cx += o2.x; cy += o2.y; ax += o2.vx; ay += o2.vy; c++;
          if (d2 < 700) { sx -= (dx / (d2 + 1)) * 70; sy -= (dy / (d2 + 1)) * 70; }
        }
      }
      let fx = 0, fy = 0;
      if (c) {
        fx += (cx / c - f.x) * 0.45 + (ax / c - f.vx) * 0.9;
        fy += (cy / c - f.y) * 0.45 + (ay / c - f.vy) * 0.9;
      }
      fx += sx * 30; fy += sy * 30;
      const dx = wx - f.x + Math.sin(f.ph + t) * 40, dy = wy - f.y + Math.cos(f.ph + t * 0.8) * 26;
      const dist = Math.hypot(dx, dy) || 1;
      fx += (dx / dist) * 90; fy += (dy / dist) * 90;
      // Keep above the sand and inside the tank.
      if (f.y > H * 0.5) fy -= 320;
      if (f.y < 20) fy += 200;
      if (f.x < 10) fx += 200;
      if (f.x > W - 10) fx -= 200;
      f.vx += fx * dt; f.vy += fy * dt;
      const sp = Math.hypot(f.vx, f.vy), max = 110 * o.current + 50, min = 34;
      if (sp > max) { f.vx *= max / sp; f.vy *= max / sp; }
      if (sp < min) { f.vx *= min / (sp || 1); f.vy *= min / (sp || 1); }
      f.vx += 6 * o.current * dt;
      f.x += f.vx * dt; f.y += f.vy * dt;
    }
  };

  const drawBubbles = (t«: number», dt«: number») => {
    if (!o.bubbles) return;
    g.lineWidth = 1;
    for (const b of bubbles) {
      b.y -= b.v * dt * (0.6 + o.current * 0.4);
      if (b.y < -10) { b.y = H - 30; b.x = kelp.length ? kelp[Math.floor(rand() * kelp.length)].x + (rand() - 0.5) * 30 : rand() * W; }
      const x = b.x + Math.sin(t * 2 + b.ph) * 3;
      g.strokeStyle = "rgba(220,255,250,0.55)";
      g.beginPath();
      g.arc(x, b.y, b.r, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.beginPath();
      g.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, Math.PI * 2);
      g.fill();
    }
  };

  const frame = (t«: number», dt«: number») => {
    g.setTransform(K, 0, 0, K, 0, 0);
    if (dt > 0 && !reduce) steer(t, dt);
    drawWater(t);
    drawKelp(t, true);
    const sorted = fish.slice().sort((a, b) => a.z - b.z);
    sorted.forEach((f) => drawFish(f, t));
    drawKelp(t, false);
    drawBubbles(t, reduce ? 0 : dt);
  };
  if (reduce) {
    // A composed still: the school gathered mid-water, all heading the same way.
    still = () => {
      fish.forEach((f, i) => { f.x = W * 0.38 + (i % 8) * 22 + Math.sin(i) * 8; f.y = H * 0.16 + Math.floor(i / 8) * 18 + Math.cos(i * 1.7) * 6; f.vx = 50; f.vy = Math.sin(i) * 6; });
      frame(4, 0);
    };
    still();
  } else {
    redraw = loop(frame).redraw;
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 880, height: 500 },
};

export const entry = widgetEntry(piece, {
  name: "Aquarium footer",
  group: "section",
  summary: "A site footer set underwater: a school of fish follows the cursor through swaying kelp, light shafts and rising bubbles, behind a frosted panel of real links.",
  description:
    "The bottom of the page becomes a tank. Light shafts fall from the surface and sway with the current, kelp ribbons bend in layered waves in front of and behind the fish, bubbles rise from the weeds, and a school of fish flocks as a true boids simulation (cohesion, alignment, separation), steering toward your pointer and wandering on its own when you leave.\n\nThe footer itself stays a footer: a frosted-glass panel holds the brand, a tagline, a 'Back to the surface' link and three columns of real, readable links in labelled nav landmarks, with AA contrast over the water. Water and fish colour, school size, bubbles and current speed are controls.",
  controls,
  accessibility:
    "Rendered as a <footer> landmark with three labelled <nav> groups of real links, plain text and visible focus rings; the canvas scene is aria-hidden and sits behind a dark frosted panel that keeps text above WCAG AA. The simulation pauses off screen and in hidden tabs. With prefers-reduced-motion it draws one composed still frame and never animates.",
  tags: ["footer", "underwater", "boids", "flocking", "canvas", "section", "fish", "aquarium"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "dark",
});
