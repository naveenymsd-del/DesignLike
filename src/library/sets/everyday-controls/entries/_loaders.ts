/**
 * Loader artwork for the loader-kit entry (server-safe strings).
 *
 * Each loader is the body of `(c, t, P) => { ... }` drawn on a canvas whose
 * coordinate space is -100..100 on both axes, key light from the top left.
 * `t` is seconds (already multiplied by speed). `P` holds the palette as rgb
 * arrays: ink, acc (accent), surf (surface). Helpers come from PRELUDE.
 * Plain JS with TypeScript in /*@ ... *\/ markers. No backticks, no "${".
 */

export interface LoaderArt {
  id: string;
  name: string;
  /** Time (s) of the most beautiful frame, shown with reduced motion. */
  still: number;
  body: string;
}

export const PRELUDE = String.raw`/*@type LkRgb = number[];
type LkP = { ink: LkRgb; acc: LkRgb; surf: LkRgb };
type LkFn = (c: CanvasRenderingContext2D, t: number, P: LkP) => void;*/
const TAU = Math.PI * 2;
const LK_STEEL/*@: LkRgb*/ = [192, 197, 204];
const LK_WOOD/*@: LkRgb*/ = [178, 122, 74];
const LK_PAPER/*@: LkRgb*/ = [247, 242, 232];
/** Colour from rgb, mixed toward white (k > 0) or black (k < 0). */
function lkC(rgb/*@: LkRgb*/, k/*@: number*/, a/*@?: number*/)/*@: string*/ {
  const m = (x/*@: number*/) => Math.round(k >= 0 ? x + (255 - x) * k : x * (1 + k));
  return "rgba(" + m(rgb[0]) + "," + m(rgb[1]) + "," + m(rgb[2]) + "," + (a === undefined ? 1 : a) + ")";
}
function lkMix(a/*@: LkRgb*/, b/*@: LkRgb*/, t/*@: number*/)/*@: LkRgb*/ {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function lkClamp(x/*@: number*/)/*@: number*/ {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
/** 0..1 with a physical overshoot and settle. */
function lkSpring(p/*@: number*/)/*@: number*/ {
  return p <= 0 ? 0 : 1 - Math.exp(-7 * p) * Math.cos(11 * p);
}
function lkOut(p/*@: number*/)/*@: number*/ {
  const q = lkClamp(p);
  return 1 - (1 - q) * (1 - q) * (1 - q);
}
function lkIn(p/*@: number*/)/*@: number*/ {
  const q = lkClamp(p);
  return q * q;
}
function lkSmooth(p/*@: number*/)/*@: number*/ {
  const q = lkClamp(p);
  return q * q * (3 - 2 * q);
}
function lkHash(n/*@: number*/)/*@: number*/ {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
/** A lit sphere: key light top left, rim light bottom right, specular. */
function lkBall(c/*@: CanvasRenderingContext2D*/, x/*@: number*/, y/*@: number*/, r/*@: number*/, rgb/*@: LkRgb*/)/*@: void*/ {
  const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.06, x, y, r);
  g.addColorStop(0, lkC(rgb, 0.78));
  g.addColorStop(0.32, lkC(rgb, 0.12));
  g.addColorStop(0.82, lkC(rgb, -0.4));
  g.addColorStop(1, lkC(rgb, -0.22));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
  c.strokeStyle = lkC(rgb, 0.55, 0.45);
  c.lineWidth = r * 0.1;
  c.beginPath();
  c.arc(x, y, r * 0.9, 0.15 * Math.PI, 0.6 * Math.PI);
  c.stroke();
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.beginPath();
  c.ellipse(x - r * 0.4, y - r * 0.46, r * 0.2, r * 0.13, -0.6, 0, TAU);
  c.fill();
}
/** Soft contact shadow on the floor. */
function lkShadow(c/*@: CanvasRenderingContext2D*/, x/*@: number*/, y/*@: number*/, rx/*@: number*/, a/*@: number*/)/*@: void*/ {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.26);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, "rgba(28,20,12," + a + ")");
  g.addColorStop(1, "rgba(28,20,12,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, rx, 0, TAU);
  c.fill();
  c.restore();
}
/** Vertical linear gradient from a colour: lit top, shaded bottom. */
function lkV(c/*@: CanvasRenderingContext2D*/, y0/*@: number*/, y1/*@: number*/, rgb/*@: LkRgb*/, hi/*@: number*/, lo/*@: number*/)/*@: CanvasGradient*/ {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, lkC(rgb, hi));
  g.addColorStop(1, lkC(rgb, lo));
  return g;
}
/** Horizontal gradient: a lit cylinder (left highlight, right shade). */
function lkH(c/*@: CanvasRenderingContext2D*/, x0/*@: number*/, x1/*@: number*/, rgb/*@: LkRgb*/)/*@: CanvasGradient*/ {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, lkC(rgb, -0.15));
  g.addColorStop(0.28, lkC(rgb, 0.45));
  g.addColorStop(0.55, lkC(rgb, 0));
  g.addColorStop(1, lkC(rgb, -0.42));
  return g;
}
function lkRR(c/*@: CanvasRenderingContext2D*/, x/*@: number*/, y/*@: number*/, w/*@: number*/, h/*@: number*/, r/*@: number | number[]*/)/*@: void*/ {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
/** A cut gear with teeth, spokes and a lit metal face. */
function lkGear(c/*@: CanvasRenderingContext2D*/, x/*@: number*/, y/*@: number*/, r/*@: number*/, teeth/*@: number*/, a/*@: number*/, rgb/*@: LkRgb*/)/*@: void*/ {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const d = Math.min(7, r * 0.22);
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * TAU;
    const s = TAU / teeth;
    c.lineTo(Math.cos(a0) * (r - d), Math.sin(a0) * (r - d));
    c.lineTo(Math.cos(a0 + s * 0.18) * r, Math.sin(a0 + s * 0.18) * r);
    c.lineTo(Math.cos(a0 + s * 0.48) * r, Math.sin(a0 + s * 0.48) * r);
    c.lineTo(Math.cos(a0 + s * 0.66) * (r - d), Math.sin(a0 + s * 0.66) * (r - d));
  }
  c.closePath();
  for (let k = 0; k < 4; k++) {
    const ka = (k / 4) * TAU + 0.4;
    c.moveTo(Math.cos(ka) * r * 0.62, Math.sin(ka) * r * 0.62);
    c.arc(0, 0, r * 0.62, ka, ka + TAU / 4 - 0.5, false);
    c.arc(0, 0, r * 0.32, ka + TAU / 4 - 0.5, ka, true);
    c.closePath();
  }
  c.rotate(-a);
  const g = c.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, lkC(rgb, 0.55));
  g.addColorStop(0.45, lkC(rgb, 0));
  g.addColorStop(1, lkC(rgb, -0.45));
  c.fillStyle = g;
  c.fill("evenodd");
  c.strokeStyle = lkC(rgb, -0.55, 0.6);
  c.lineWidth = 0.8;
  c.stroke();
  lkBall(c, 0, 0, r * 0.16, rgb);
  c.restore();
}`;

const L = (id: string, name: string, still: number, body: string): LoaderArt => ({ id, name, still, body });

export const LOADERS: LoaderArt[] = [
  L("cradle", "Newton's cradle", 0.3, String.raw`
    const top = -58, len = 74, r = 11, sp = 22.4;
    const s = Math.sin(t * 2.7);
    const ang = [s < 0 ? s * 0.6 : 0, 0, 0, 0, s > 0 ? s * 0.6 : 0];
    // a tiny transfer shiver through the middle balls
    const shiver = Math.exp(-Math.abs(s) * 30) * 0.6;
    for (let i = 0; i < 5; i++) {
      const x0 = (i - 2) * sp + (i > 0 && i < 4 ? Math.sin(t * 60) * shiver : 0);
      const bx = x0 + Math.sin(ang[i]) * len, by = top + Math.cos(ang[i]) * len;
      lkShadow(c, bx, top + len + r + 16, r * 1.5, 0.32 - Math.abs(ang[i]) * 0.2);
    }
    c.fillStyle = lkV(c, top - 12, top - 3, P.acc, 0.45, -0.35);
    lkRR(c, -70, top - 12, 140, 8, 4);
    c.fill();
    for (let i = 0; i < 5; i++) {
      const x0 = (i - 2) * sp;
      const bx = x0 + Math.sin(ang[i]) * len, by = top + Math.cos(ang[i]) * len;
      c.strokeStyle = lkC(P.ink, 0.25, 0.55);
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x0 - 7, top - 4);
      c.lineTo(bx, by - r);
      c.lineTo(x0 + 7, top - 4);
      c.stroke();
      lkBall(c, bx, by, r, LK_STEEL);
      c.fillStyle = lkC(P.acc, 0, 0.18);
      c.beginPath();
      c.ellipse(bx, by + r * 0.55, r * 0.6, r * 0.22, 0, 0, TAU);
      c.fill();
    }`),

  L("ink", "Ink drop", 1.6, String.raw`
    const T = 3.4, p = (t % T) / T;
    const wy = -38;
    c.save();
    lkRR(c, -58, -72, 116, 148, 14);
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.fill();
    c.clip();
    c.fillStyle = lkV(c, wy, 76, lkMix(P.surf, [170, 205, 225], 0.35), 0.2, -0.08);
    c.fillRect(-60, wy, 120, 120);
    if (p < 0.22) {
      const y = -86 + lkIn(p / 0.22) * (wy + 86);
      c.fillStyle = lkC(P.ink, 0);
      c.beginPath();
      c.moveTo(0, y - 9);
      c.quadraticCurveTo(5, y, 0, y + 4);
      c.quadraticCurveTo(-5, y, 0, y - 9);
      c.fill();
    } else {
      const q = (p - 0.22) / 0.78;
      const fade = Math.pow(1 - q, 1.1);
      for (let k = 0; k < 9; k++) {
        const dir = (lkHash(k) - 0.5) * 2;
        for (let s = 0; s < 7; s++) {
          const u = (s / 6) * q;
          const x = dir * u * 46 + Math.sin(u * 5 + k) * 10 * u;
          const y = wy + 4 + u * (52 + lkHash(k + 9) * 40) - Math.sin(u * 3.4) * 10;
          const r = 3 + u * (16 + lkHash(k + 3) * 10);
          c.fillStyle = lkC(P.ink, u * 0.25, 0.34 * fade * (1 - s / 9));
          c.beginPath();
          c.arc(x, y, r, 0, TAU);
          c.fill();
        }
      }
      const rr = q * 90;
      c.strokeStyle = "rgba(255,255,255," + 0.6 * fade + ")";
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(0, wy, rr, rr * 0.12, 0, 0, TAU);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineWidth = 1.6;
    lkRR(c, -58, -72, 116, 148, 14);
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.35)";
    lkRR(c, -50, -64, 7, 128, 4);
    c.fill();
    c.strokeStyle = lkC(P.surf, 0.6, 0.9);
    c.beginPath();
    c.moveTo(-58, wy);
    c.lineTo(58, wy);
    c.stroke();`),

  L("orbit", "Orbiting moons", 1.2, String.raw`
    const moons = [[46, 2.1, 5, P.acc], [64, 1.3, 7, LK_PAPER], [84, 0.8, 4.5, LK_STEEL]];
    const halo = c.createRadialGradient(0, 0, 10, 0, 0, 60);
    halo.addColorStop(0, lkC(P.acc, 0.3, 0.35));
    halo.addColorStop(1, lkC(P.acc, 0.3, 0));
    c.fillStyle = halo;
    c.fillRect(-100, -100, 200, 200);
    c.rotate(-0.28);
    const pos = moons.map((m, i) => {
      const a = t * (m[1]/*@ as number*/) + i * 2.1;
      return { x: Math.cos(a) * (m[0]/*@ as number*/), y: Math.sin(a) * (m[0]/*@ as number*/) * 0.3, z: Math.sin(a), r: m[2]/*@ as number*/, col: m[3]/*@ as LkRgb*/, R: m[0]/*@ as number*/ };
    });
    c.lineWidth = 0.8;
    for (const m of pos) {
      c.strokeStyle = lkC(P.ink, 0.2, 0.22);
      c.beginPath();
      c.ellipse(0, 0, m.R, m.R * 0.3, 0, 0, TAU);
      c.stroke();
    }
    const draw = (m/*@: { x: number; y: number; z: number; r: number; col: LkRgb }*/) => lkBall(c, m.x, m.y, m.r * (1 + 0.18 * m.z), m.col);
    pos.filter((m) => m.z < 0).forEach(draw);
    c.rotate(0.28);
    lkBall(c, 0, 0, 25, P.ink);
    c.rotate(-0.28);
    pos.filter((m) => m.z >= 0).forEach(draw);`),

  L("fold", "Folding paper", 0.75, String.raw`
    const T = 3.6, u = (t % T) / T * 4;
    const front = lkMix(P.acc, LK_PAPER, 0.15), back = LK_PAPER;
    const a1 = u < 1 ? lkSpring(u) : u < 3 ? 1 : 1 - lkSmooth((u - 3) * 2);
    const a2 = u < 1 ? 0 : u < 2 ? lkSpring(u - 1) : u < 3 ? 1 - lkSmooth((u - 2) * 2) : 0;
    lkShadow(c, -10, 62, 70 - a1 * 20, 0.35);
    const S = 46;
    const face = (x/*@: number*/, y/*@: number*/, w/*@: number*/, h/*@: number*/, rgb/*@: LkRgb*/, k/*@: number*/) => {
      c.fillStyle = lkC(rgb, k);
      c.fillRect(x, y, w, h);
    };
    // left half (with its lower quarter when the top folds down)
    const topH = S * Math.cos(Math.min(1, a2) * Math.PI);
    face(-S, 0, S, S, front, 0);
    if (a2 === 0) face(-S, -S, S, S, front, 0.05);
    // right half flipping over the left
    const w = S * Math.cos(Math.min(1.08, a1) * Math.PI);
    if (a2 === 0) {
      face(Math.min(0, w), -S, Math.abs(w), 2 * S, w >= 0 ? front : back, w >= 0 ? 0.08 - (1 - w / S) * 0.2 : -0.1 + Math.abs(w / S) * 0.12);
    } else {
      // folded strip: top half hinges about y = 0
      face(-S, Math.min(0, -topH), S, Math.abs(topH), topH >= 0 ? back : front, topH >= 0 ? -0.05 : 0.04 - Math.abs(topH / S) * 0.1);
    }
    c.strokeStyle = lkC(P.ink, 0.1, 0.25);
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0, -S);
    c.lineTo(0, S);
    c.moveTo(-S, 0);
    c.lineTo(S, 0);
    c.stroke();`),

  L("gears", "Meshing gears", 0.3, String.raw`
    const step = Math.floor(t * 1.6), f = t * 1.6 - step;
    const a = ((step + lkSpring(f * 1.4)) * TAU) / 16;
    c.save();
    c.translate(5, 7);
    c.globalAlpha = 0.18;
    c.filter = "blur(4px)";
    c.fillStyle = "#1c140c";
    c.beginPath();
    c.arc(-22, 14, 44, 0, TAU);
    c.arc(42, -28, 28, 0, TAU);
    c.fill();
    c.restore();
    lkGear(c, -22, 14, 44, 16, a, P.acc);
    lkGear(c, 42, -28, 29, 10, -a * 1.6 + 0.16, LK_STEEL);`),

  L("hourglass", "Hourglass", 1.5, String.raw`
    const T = 4.2, n = Math.floor(t / T), p = (t % T) / T;
    const run = lkClamp(p / 0.82), flip = lkSpring((p - 0.82) / 0.18 * 1.1);
    c.save();
    c.rotate((n + (p > 0.82 ? Math.min(1, flip) : 0)) * Math.PI);
    const bulb = (s/*@: number*/) => {
      c.moveTo(-34, -60 * s);
      c.bezierCurveTo(-34, -24 * s, -4, -10 * s, -4, 0);
      c.lineTo(4, 0);
      c.bezierCurveTo(4, -10 * s, 34, -24 * s, 34, -60 * s);
    };
    c.beginPath();
    bulb(1);
    bulb(-1);
    c.closePath();
    c.save();
    c.beginPath();
    c.moveTo(-34, -60);
    c.bezierCurveTo(-34, -24, -4, -10, -4, 0);
    c.bezierCurveTo(-4, 10, -34, 24, -34, 60);
    c.lineTo(34, 60);
    c.bezierCurveTo(34, 24, 4, 10, 4, 0);
    c.bezierCurveTo(4, -10, 34, -24, 34, -60);
    c.closePath();
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.fill();
    c.clip();
    const sand = lkMix(P.acc, [236, 200, 140], 0.45);
    c.fillStyle = lkV(c, -60, 60, sand, 0.2, -0.25);
    const topY = -6 - (1 - run) * 44;
    c.fillRect(-40, topY, 80, -topY);
    const pile = run * 46;
    c.beginPath();
    c.moveTo(-40, 60);
    c.lineTo(-40, 60 - pile * 0.35);
    c.quadraticCurveTo(0, 60 - pile * 1.25, 40, 60 - pile * 0.35);
    c.lineTo(40, 60);
    c.fill();
    if (run > 0 && run < 1) c.fillRect(-1, 0, 2, 60 - pile * 0.8);
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 1.4;
    c.stroke();
    for (const y of [-68, 60]) {
      c.fillStyle = lkV(c, y, y + 9, LK_WOOD, 0.3, -0.35);
      lkRR(c, -44, y, 88, 9, 3);
      c.fill();
    }
    c.restore();`),

  L("bounce", "Rubber ball", 0.95, String.raw`
    const floor = 66, u = (t * 1.15) % 1;
    const h = 4 * u * (1 - u);
    const y = floor - 22 - h * 100;
    c.fillStyle = lkC(P.ink, 0.2, 0.18);
    c.fillRect(-70, floor, 140, 1.2);
    const near = Math.max(0, 1 - Math.min(u, 1 - u) / 0.07);
    const vel = Math.abs(1 - 2 * u);
    const sx = 1 + near * 0.32 - (1 - near) * vel * 0.12, sy = 1 - near * 0.3 + (1 - near) * vel * 0.16;
    lkShadow(c, 0, floor + 3, 34 - h * 14, 0.45 - h * 0.28);
    c.save();
    c.translate(0, y + 22 * (1 - sy));
    c.scale(sx, sy);
    lkBall(c, 0, 0, 22, P.acc);
    c.strokeStyle = lkC(P.ink, 0, 0.55);
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(0, 0, 21.4, t * 4, t * 4 + 1.8);
    c.stroke();
    c.restore();`),

  L("metronome", "Metronome", 0.2, String.raw`
    lkShadow(c, 0, 76, 62, 0.4);
    c.fillStyle = lkH(c, -44, 44, LK_WOOD);
    c.beginPath();
    c.moveTo(-44, 72);
    c.lineTo(-16, -74);
    c.lineTo(16, -74);
    c.lineTo(44, 72);
    c.closePath();
    c.fill();
    c.fillStyle = lkC(LK_PAPER, -0.04);
    c.beginPath();
    c.moveTo(-24, 40);
    c.lineTo(-10, -56);
    c.lineTo(10, -56);
    c.lineTo(24, 40);
    c.closePath();
    c.fill();
    c.strokeStyle = lkC(P.ink, 0.2, 0.5);
    c.lineWidth = 0.8;
    for (let i = 0; i < 9; i++) {
      const y = -48 + i * 10;
      c.beginPath();
      c.moveTo(-3, y);
      c.lineTo(3, y);
      c.stroke();
    }
    const a = 0.42 * Math.sin(t * Math.PI * 1.4);
    c.save();
    c.translate(0, 46);
    c.rotate(a);
    c.fillStyle = lkH(c, -1.5, 1.5, LK_STEEL);
    c.fillRect(-1.4, -112, 2.8, 112);
    c.fillStyle = lkH(c, -8, 8, P.acc);
    lkRR(c, -8, -86, 16, 13, 3);
    c.fill();
    c.restore();
    lkBall(c, 0, 46, 5, LK_STEEL);
    c.fillStyle = lkV(c, 58, 72, LK_WOOD, 0.1, -0.4);
    c.fillRect(-42, 60, 84, 12);`),

  L("drip", "Dripping tap", 0.55, String.raw`
    const T = 1.8, p = (t % T) / T;
    c.fillStyle = lkV(c, -80, -66, LK_STEEL, 0.5, -0.35);
    lkRR(c, -90, -80, 92, 14, 7);
    c.fill();
    c.fillStyle = lkH(c, -8, 8, LK_STEEL);
    lkRR(c, -8, -74, 16, 22, 3);
    c.fill();
    lkBall(c, -46, -86, 7, P.acc);
    const water = lkMix(P.ink, [190, 220, 240], 0.55);
    const sy = 64;
    c.fillStyle = lkV(c, sy - 6, sy + 16, water, 0.4, -0.1);
    c.beginPath();
    c.ellipse(0, sy, 70, 13, 0, 0, TAU);
    c.fill();
    const drop = (x/*@: number*/, y/*@: number*/, r/*@: number*/, st/*@: number*/) => {
      c.fillStyle = lkC(water, 0.1, 0.9);
      c.beginPath();
      c.moveTo(x, y - r * st);
      c.bezierCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r, x, y + r);
      c.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * 0.2, x, y - r * st);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.beginPath();
      c.arc(x - r * 0.35, y, r * 0.22, 0, TAU);
      c.fill();
    };
    if (p < 0.55) {
      const g = lkOut(p / 0.55);
      drop(0, -50 + g * 5, 2 + g * 4, 1 + g * 1.6);
    } else if (p < 0.78) {
      const q = (p - 0.55) / 0.23;
      drop(0, -45 + q * q * (sy - 40), 6, 2.2);
    } else {
      const q = (p - 0.78) / 0.22;
      for (let k = 0; k < 2; k++) {
        const rr = (q - k * 0.25) * 60;
        if (rr <= 0) continue;
        c.strokeStyle = "rgba(255,255,255," + (0.8 * (1 - q)) + ")";
        c.lineWidth = 1.3;
        c.beginPath();
        c.ellipse(0, sy, rr, rr * 0.18, 0, 0, TAU);
        c.stroke();
      }
      for (const s of [-1, 1]) {
        drop(s * q * 16, sy - 6 - Math.sin(q * Math.PI) * 18, 2.2 * (1 - q), 1.5);
      }
    }`),

  L("typewriter", "Typewriter", 1.1, String.raw`
    const per = 0.16, n = 10, T = n * per + 0.7;
    const line = Math.floor(t / T), u = t % T;
    const typed = Math.min(n, Math.floor(u / per));
    const ret = u > n * per ? lkSpring((u - n * per) / 0.7 * 1.2) : 0;
    const cx = 40 - (typed + (u < n * per ? lkOut((u % per) / per * 3) : 0)) * 8 * (1 - ret) - ret * 0;
    const off = u > n * per ? 40 - n * 8 + (n * 8) * ret : cx;
    lkShadow(c, 0, 74, 80, 0.35);
    c.save();
    c.translate(off - 40, 0);
    c.fillStyle = lkC(LK_PAPER, 0.3);
    c.fillRect(-46, -84, 92, 88);
    c.strokeStyle = "rgba(0,0,0,0.06)";
    c.strokeRect(-46, -84, 92, 88);
    for (let row = 0; row < 4; row++) {
      const count = row === 0 ? typed : n;
      const ry = -14 - row * 12 - (ret > 0.5 ? 12 * Math.min(1, ret) : 0);
      for (let i = 0; i < count; i++) {
        const w = 3 + lkHash(i + (line - row) * 17) * 4;
        if (lkHash(i * 3 + (line - row)) < 0.14) continue;
        c.fillStyle = lkC(P.ink, 0, 0.85 - row * 0.15);
        c.fillRect(-40 + i * 8, ry, w, 4);
      }
    }
    c.fillStyle = lkH(c, -60, 60, [40, 38, 36]);
    c.fillStyle = lkV(c, 0, 18, [52, 48, 46], 0.2, -0.5);
    lkRR(c, -58, 0, 116, 18, 9);
    c.fill();
    lkBall(c, -62, 9, 9, LK_STEEL);
    lkBall(c, 62, 9, 9, LK_STEEL);
    c.restore();
    const strike = u < n * per ? Math.max(0, 1 - ((u % per) / per) * 4) : 0;
    c.strokeStyle = lkC(LK_STEEL, -0.2);
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-2, 70);
    c.lineTo(-2 + 0, 40 - strike * 30);
    c.stroke();
    c.fillStyle = lkV(c, 30, 80, P.acc, 0.2, -0.4);
    lkRR(c, -70, 34, 140, 40, 10);
    c.fill();`),

  L("reel", "Film reel", 0.4, String.raw`
    const a = t * 2.2 + Math.sin(t * 2.2) * 0.15;
    c.save();
    c.translate(4, 6);
    lkShadow(c, -18, 62, 58, 0.35);
    c.restore();
    const fx = 30, fy = 52;
    c.fillStyle = lkC(P.ink, -0.2);
    c.beginPath();
    c.moveTo(-18 + 30, 30);
    c.lineTo(100, fy - 10);
    c.lineTo(100, fy + 8);
    c.lineTo(-18 + 20, 42);
    c.fill();
    c.fillStyle = lkC(LK_PAPER, 0, 0.8);
    for (let i = 0; i < 10; i++) {
      const s = ((i * 10 + t * 40) % 100) / 100;
      const x = -18 + 25 + s * 75, y = 32 + s * (fy - 33);
      c.fillRect(x, y - 1, 2.5, 2);
      c.fillRect(x, y + 9 - s * 2, 2.5, 2);
    }
    void fx;
    c.save();
    c.translate(-18, -10);
    c.rotate(a);
    c.fillStyle = lkC(P.ink, 0.05);
    c.beginPath();
    c.arc(0, 0, 44, 0, TAU);
    c.fill();
    const g = c.createLinearGradient(-60, -60, 60, 60);
    g.addColorStop(0, lkC(LK_STEEL, 0.5));
    g.addColorStop(1, lkC(LK_STEEL, -0.4));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 60, 0, TAU);
    for (let k = 0; k < 5; k++) {
      const ka = (k / 5) * TAU;
      c.moveTo(Math.cos(ka) * 33 + 13, Math.sin(ka) * 33);
      c.arc(Math.cos(ka) * 33, Math.sin(ka) * 33, 13, 0, TAU, true);
    }
    c.fill("evenodd");
    c.strokeStyle = lkC(LK_STEEL, -0.5, 0.6);
    c.lineWidth = 1;
    c.stroke();
    c.restore();
    lkBall(c, -18, -10, 8, P.acc);`),

  L("top", "Spinning top", 0.5, String.raw`
    const tilt = 0.16 + Math.sin(t * 0.9) * 0.05, ph = t * 2.4;
    const tx = Math.cos(ph) * 10, tipY = 64;
    lkShadow(c, tx, tipY + 4, 34, 0.38);
    c.save();
    c.translate(tx, tipY);
    c.rotate(Math.sin(ph) * tilt);
    c.save();
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-8, -6, -48, -30, -46, -52);
    c.bezierCurveTo(-44, -66, 44, -66, 46, -52);
    c.bezierCurveTo(48, -30, 8, -6, 0, 0);
    c.clip();
    const spin = (t * 260) % 24;
    for (let x = -72; x < 72; x += 24) {
      c.fillStyle = lkC(P.acc, 0);
      c.fillRect(x + spin, -80, 12, 90);
      c.fillStyle = lkC(LK_PAPER, -0.02);
      c.fillRect(x + spin + 12, -80, 12, 90);
    }
    const sh = c.createLinearGradient(-48, 0, 48, 0);
    sh.addColorStop(0, "rgba(0,0,0,0.25)");
    sh.addColorStop(0.3, "rgba(255,255,255,0.35)");
    sh.addColorStop(0.6, "rgba(0,0,0,0)");
    sh.addColorStop(1, "rgba(0,0,0,0.4)");
    c.fillStyle = sh;
    c.fillRect(-50, -80, 100, 90);
    c.restore();
    c.fillStyle = lkV(c, -66, -52, P.ink, 0.35, -0.2);
    c.beginPath();
    c.ellipse(0, -55, 46, 9, 0, 0, TAU);
    c.fill();
    c.fillStyle = lkH(c, -4, 4, LK_WOOD);
    lkRR(c, -3.5, -84, 7, 30, 3);
    c.fill();
    c.restore();`),

  L("kettle", "Kettle steam", 1.4, String.raw`
    lkShadow(c, 0, 72, 64, 0.4);
    c.fillStyle = lkH(c, -50, 50, P.acc);
    c.beginPath();
    c.moveTo(-44, 68);
    c.bezierCurveTo(-58, 20, -40, -18, 0, -20);
    c.bezierCurveTo(40, -18, 58, 20, 44, 68);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(40, 20);
    c.quadraticCurveTo(66, 10, 74, -14);
    c.lineTo(80, -12);
    c.quadraticCurveTo(76, 18, 46, 44);
    c.fill();
    c.strokeStyle = lkC(P.ink, 0, 0.9);
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-28, -12);
    c.quadraticCurveTo(0, -56, 28, -12);
    c.stroke();
    lkBall(c, 0, -22, 6, P.ink);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.ellipse(-26, 18, 6, 20, 0.25, 0, TAU);
    c.fill();
    for (let k = 0; k < 4; k++) {
      const p = ((t * 0.55 + k / 4) % 1);
      c.strokeStyle = "rgba(255,255,255," + (0.55 * Math.sin(p * Math.PI)) + ")";
      c.lineWidth = 5 + p * 12;
      c.beginPath();
      for (let s = 0; s <= 10; s++) {
        const q = s / 10 * 0.5 + p * 0.5;
        const x = 78 - q * 30 + Math.sin(q * 9 + t * 2 + k) * 10 * q;
        const y = -18 - q * 92;
        if (s === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }`),

  L("candle", "Candle flame", 0.7, String.raw`
    const fl = Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.3 + Math.sin(t * 3.1) * 0.6;
    const glow = c.createRadialGradient(0, -40, 4, 0, -40, 90);
    glow.addColorStop(0, lkC(P.acc, 0.4, 0.42 + fl * 0.03));
    glow.addColorStop(1, lkC(P.acc, 0.4, 0));
    c.fillStyle = glow;
    c.fillRect(-100, -100, 200, 200);
    lkShadow(c, 0, 76, 44, 0.4);
    const wax = lkMix(LK_PAPER, P.acc, 0.08);
    c.fillStyle = lkH(c, -26, 26, wax);
    c.fillRect(-26, -14, 52, 88);
    c.fillStyle = lkC(wax, 0.25);
    c.beginPath();
    c.ellipse(0, -14, 26, 6, 0, 0, TAU);
    c.fill();
    c.fillStyle = lkH(c, -26, 26, wax);
    lkRR(c, 12, -16, 7, 30, 4);
    c.fill();
    c.strokeStyle = "#2b2420";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -14);
    c.quadraticCurveTo(1, -20, 0, -24);
    c.stroke();
    c.save();
    c.translate(0, -24);
    c.rotate(fl * 0.05);
    const h = 34 + fl * 3;
    const g = c.createRadialGradient(0, -8, 1, 0, -10, h * 0.7);
    g.addColorStop(0, "rgba(255,252,235,1)");
    g.addColorStop(0.35, lkC(P.acc, 0.55, 0.95));
    g.addColorStop(0.8, lkC(P.acc, 0, 0.55));
    g.addColorStop(1, lkC(P.acc, -0.2, 0));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -h);
    c.bezierCurveTo(10, -h * 0.5, 9, 0, 0, 2);
    c.bezierCurveTo(-9, 0, -10, -h * 0.5, 0, -h);
    c.fill();
    c.fillStyle = "rgba(70,110,220,0.45)";
    c.beginPath();
    c.ellipse(0, -2, 3.2, 4.5, 0, 0, TAU);
    c.fill();
    c.restore();`),

  L("bubbles", "Soda glass", 1, String.raw`
    lkShadow(c, 0, 78, 50, 0.38);
    const soda = lkMix(P.acc, [240, 200, 120], 0.3);
    c.save();
    c.beginPath();
    c.moveTo(-42, -66);
    c.lineTo(42, -66);
    c.lineTo(34, 74);
    c.lineTo(-34, 74);
    c.closePath();
    c.fillStyle = "rgba(255,255,255,0.25)";
    c.fill();
    c.clip();
    c.fillStyle = lkV(c, -40, 74, soda, 0.15, -0.25);
    c.fillRect(-50, -40, 100, 120);
    for (let i = 0; i < 18; i++) {
      const v = 0.3 + lkHash(i) * 0.4;
      const q = (t * v + lkHash(i + 40)) % 1;
      const y = 70 - q * 110;
      const x = (lkHash(i + 7) - 0.5) * 56 + Math.sin(q * 12 + i) * 2.5;
      const r = 1.2 + q * 2.6;
      c.strokeStyle = "rgba(255,255,255,0.75)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.stroke();
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fillRect(x - r * 0.4, y - r * 0.5, 0.9, 0.9);
    }
    c.fillStyle = "rgba(255,250,235,0.85)";
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.arc(-40 + i * 6.2, -40 + Math.sin(i * 2 + t * 3) * 1.2, 3.5, 0, TAU);
      c.fill();
    }
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-42, -66);
    c.lineTo(-34, 74);
    c.lineTo(34, 74);
    c.lineTo(42, -66);
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.4)";
    c.beginPath();
    c.moveTo(-34, -60);
    c.lineTo(-28, -60);
    c.lineTo(-24, 64);
    c.lineTo(-28, 64);
    c.fill();`),

  L("yoyo", "Yo-yo", 0.6, String.raw`
    const T = 1.9, p = (t % T) / T;
    const d = p < 0.5 ? lkIn(p * 2) : 1 - lkOut((p - 0.5) * 2);
    const y = -50 + d * 112;
    c.fillStyle = lkV(c, -92, -78, LK_WOOD, 0.3, -0.3);
    lkRR(c, -24, -92, 48, 10, 5);
    c.fill();
    c.strokeStyle = lkC(LK_PAPER, -0.25);
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(0, -82);
    c.lineTo(0, y);
    c.stroke();
    lkShadow(c, 0, 82, 24 + d * 6, 0.18 + d * 0.22);
    const rot = d * 18;
    c.save();
    c.translate(0, y);
    lkBall(c, 0, 0, 22, P.acc);
    c.rotate(rot);
    c.strokeStyle = lkC(P.acc, -0.45, 0.6);
    c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.arc(0, 0, 14, k * 2.1, k * 2.1 + 0.9);
      c.stroke();
    }
    c.restore();
    lkBall(c, 0, y, 5, LK_STEEL);`),

  L("slinky", "Slinky", 0.3, String.raw`
    const T = 2.4, p = (t % T) / T;
    const L0 = 34, ext = 70 * (1 - Math.exp(-p * 5) * Math.cos(p * 18)) * (1 - lkSmooth((p - 0.75) * 4));
    const len = L0 + Math.max(0, ext);
    c.fillStyle = lkV(c, -86, -76, P.ink, 0.25, -0.3);
    lkRR(c, -44, -86, 88, 10, 5);
    c.fill();
    lkShadow(c, 0, 84, 40, 0.15 + (len / 120) * 0.2);
    const n = 22;
    for (let i = 0; i < n; i++) {
      const y = -70 + (i / (n - 1)) * len + Math.sin(t * 6 + i * 0.4) * (ext / 70) * 1.5;
      const g = c.createLinearGradient(-38, 0, 38, 0);
      g.addColorStop(0, lkC(LK_STEEL, -0.3));
      g.addColorStop(0.3, lkC(LK_STEEL, 0.6));
      g.addColorStop(1, lkC(LK_STEEL, -0.45));
      c.strokeStyle = g;
      c.lineWidth = 2.2;
      c.beginPath();
      c.ellipse(0, y, 36, 7, 0, 0, Math.PI);
      c.stroke();
      c.strokeStyle = lkC(P.acc, -0.2, 0.55);
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(0, y, 36, 7, 0, Math.PI, TAU);
      c.stroke();
    }`),

  L("domino", "Domino run", 1.3, String.raw`
    const T = 3.6, u = t % T, n = 6, floor = 52;
    c.scale(1.25, 1.25);
    c.translate(4, -12);
    const back = u > 2.6 ? lkSpring((u - 2.6) / 1) : 0;
    lkShadow(c, 0, floor + 2, 100, 0.25);
    c.fillStyle = lkC(P.ink, 0.1, 0.25);
    c.fillRect(-90, floor, 180, 1.2);
    for (let i = 0; i < n; i++) {
      const fall = lkIn((u - i * 0.2) / 0.32);
      const max = i === n - 1 ? 1.5 : 1.05;
      const a = Math.min(1, fall) * max * (1 - Math.min(1, back));
      const x = -66 + i * 22;
      c.save();
      c.translate(x + 7, floor);
      c.rotate(a);
      c.fillStyle = lkH(c, -14, 0, LK_PAPER);
      lkRR(c, -14, -44, 14, 44, 2.5);
      c.fill();
      c.strokeStyle = "rgba(0,0,0,0.12)";
      c.stroke();
      c.fillStyle = lkC(P.ink, 0);
      c.fillRect(-12, -22.5, 10, 1);
      for (const [dx, dy] of [[-7, -34], [-10, -12], [-4, -8]]) {
        c.beginPath();
        c.arc(dx, dy, 1.8, 0, TAU);
        c.fill();
      }
      c.restore();
    }`),

  L("abacus", "Abacus", 0.4, String.raw`
    const step = Math.floor(t * 2.4), f = (t * 2.4) % 1;
    c.fillStyle = lkV(c, -76, 76, LK_WOOD, 0.2, -0.35);
    lkRR(c, -86, -70, 172, 140, 8);
    c.fill();
    c.fillStyle = lkC(LK_PAPER, -0.06);
    lkRR(c, -76, -60, 152, 120, 4);
    c.fill();
    for (let r = 0; r < 4; r++) {
      const y = -42 + r * 28;
      c.fillStyle = lkH(c, -76, 76, LK_STEEL);
      c.fillStyle = lkV(c, y - 1.5, y + 1.5, LK_STEEL, 0.5, -0.4);
      c.fillRect(-76, y - 1.5, 152, 3);
      const base = Math.pow(4, r);
      const now = Math.floor(step / base) % 6, prev = Math.floor((step - 1) / base) % 6;
      const changing = now !== prev;
      const e = changing ? lkSpring(f * 1.3) : 1;
      for (let i = 0; i < 5; i++) {
        const leftNow = i < now, leftPrev = i < prev;
        const xl = -66 + i * 15, xr = 66 - (4 - i) * 15;
        const x0 = leftPrev ? xl : xr, x1 = leftNow ? xl : xr;
        const x = changing ? x0 + (x1 - x0) * e : x1;
        const col = r % 2 ? P.acc : P.ink;
        c.fillStyle = lkV(c, y - 9, y + 9, col, 0.35, -0.35);
        c.beginPath();
        c.ellipse(x, y, 7.2, 9.5, 0, 0, TAU);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.beginPath();
        c.ellipse(x - 2.5, y - 4, 2, 2.6, 0, 0, TAU);
        c.fill();
      }
    }`),

  L("stitch", "Sewing stitch", 0.2, String.raw`
    const linen = lkMix(P.surf, LK_PAPER, 0.4);
    const fy = 20, scroll = (t * 26) % 14;
    c.save();
    c.beginPath();
    c.moveTo(-96, fy - 30);
    c.lineTo(96, fy - 30);
    c.lineTo(96, fy + 40);
    c.lineTo(-96, fy + 40);
    c.closePath();
    c.fillStyle = lkV(c, fy - 30, fy + 40, linen, 0.1, -0.12);
    c.fill();
    c.clip();
    c.strokeStyle = lkC(linen, -0.22, 0.8);
    c.lineWidth = 0.6;
    for (let x = -100; x < 100; x += 3.2) {
      c.beginPath();
      c.moveTo(x - scroll * 0, fy - 30);
      c.lineTo(x, fy + 40);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = lkC(P.acc, -0.15);
    c.lineWidth = 3.6;
    c.lineCap = "round";
    for (let x = -96 - scroll; x < 0; x += 14) {
      c.beginPath();
      c.moveTo(x, fy);
      c.lineTo(Math.min(-2, x + 8), fy);
      c.stroke();
    }
    const ny = fy - 34 + (Math.sin(t * 26 / 14 * TAU) * 0.5 + 0.5) * 40;
    c.strokeStyle = lkC(P.acc, 0);
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(1, Math.min(ny - 30, fy));
    c.quadraticCurveTo(30, -80, 60, -100);
    c.stroke();
    c.save();
    c.beginPath();
    c.rect(-20, -100, 40, fy + 100);
    c.clip();
    c.fillStyle = lkH(c, -2, 2, LK_STEEL);
    lkRR(c, -2.4, ny - 64, 4.8, 64, 2.4);
    c.fill();
    c.fillStyle = lkC(linen, -0.04);
    c.fillRect(-0.6, ny - 56, 1.2, 6);
    c.restore();
    c.fillStyle = lkV(c, -100, -54, LK_STEEL, 0.4, -0.4);
    lkRR(c, -14, -104, 28, 40, 4);
    c.fill();`),

  L("jar", "Wave in a jar", 0.8, String.raw`
    const tilt = 0.2 * Math.sin(t * 1.6);
    lkShadow(c, 0, 80, 50, 0.38);
    c.save();
    c.translate(0, 76);
    c.rotate(tilt * 0.5);
    c.translate(0, -76);
    c.save();
    lkRR(c, -44, -52, 88, 128, 18);
    c.fillStyle = "rgba(255,255,255,0.25)";
    c.fill();
    c.clip();
    const lag = -tilt * 1.4;
    c.beginPath();
    c.moveTo(-50, 90);
    for (let x = -50; x <= 50; x += 4) {
      const y = 6 + Math.tan(lag) * x + Math.sin(x * 0.09 + t * 4) * 3 + Math.sin(x * 0.17 - t * 6) * 1.5;
      c.lineTo(x, y);
    }
    c.lineTo(50, 90);
    c.closePath();
    c.fillStyle = lkV(c, -10, 80, P.ink, 0.25, -0.35);
    c.fill();
    c.strokeStyle = lkC(P.ink, 0.6, 0.8);
    c.lineWidth = 1.4;
    c.stroke();
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 1.6;
    lkRR(c, -44, -52, 88, 128, 18);
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.4)";
    lkRR(c, -36, -40, 6, 100, 3);
    c.fill();
    c.fillStyle = lkV(c, -66, -50, P.acc, 0.35, -0.35);
    lkRR(c, -40, -66, 80, 16, 4);
    c.fill();
    c.restore();`),

  L("planetary", "Planetary gears", 0.25, String.raw`
    const car = t * 0.45;
    const sun = car * (1 + 60 / 20);
    c.lineWidth = 12;
    const rg = c.createLinearGradient(-90, -90, 90, 90);
    rg.addColorStop(0, lkC(LK_STEEL, 0.4));
    rg.addColorStop(1, lkC(LK_STEEL, -0.45));
    c.strokeStyle = rg;
    c.beginPath();
    c.arc(0, 0, 82, 0, TAU);
    c.stroke();
    c.strokeStyle = lkC(LK_STEEL, -0.25);
    c.lineWidth = 4;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      c.beginPath();
      c.moveTo(Math.cos(a) * 76, Math.sin(a) * 76);
      c.lineTo(Math.cos(a) * 72, Math.sin(a) * 72);
      c.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const a = car + (k / 3) * TAU;
      lkGear(c, Math.cos(a) * 46, Math.sin(a) * 46, 25, 10, -car * 2.2 + k, P.ink);
    }
    lkGear(c, 0, 0, 22, 9, sun, P.acc);`),

  L("clock", "Clock hands", 0.7, String.raw`
    const sec = Math.floor(t * 2) + lkSpring(((t * 2) % 1) * 1.5);
    lkShadow(c, 4, 84, 70, 0.32);
    const rim = c.createLinearGradient(-80, -80, 80, 80);
    rim.addColorStop(0, lkC(P.acc, 0.5));
    rim.addColorStop(1, lkC(P.acc, -0.45));
    c.fillStyle = rim;
    c.beginPath();
    c.arc(0, 0, 80, 0, TAU);
    c.fill();
    c.fillStyle = lkV(c, -70, 70, LK_PAPER, 0.4, -0.08);
    c.beginPath();
    c.arc(0, 0, 70, 0, TAU);
    c.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU, big = i % 5 === 0;
      c.strokeStyle = lkC(P.ink, 0, big ? 0.9 : 0.4);
      c.lineWidth = big ? 2.4 : 0.8;
      c.beginPath();
      c.moveTo(Math.cos(a) * 64, Math.sin(a) * 64);
      c.lineTo(Math.cos(a) * (big ? 54 : 60), Math.sin(a) * (big ? 54 : 60));
      c.stroke();
    }
    const hand = (a/*@: number*/, l/*@: number*/, w/*@: number*/, col/*@: string*/) => {
      c.save();
      c.rotate(a);
      c.fillStyle = col;
      c.shadowColor = "rgba(0,0,0,0.25)";
      c.shadowBlur = 3;
      c.shadowOffsetX = 1.5;
      c.shadowOffsetY = 2;
      lkRR(c, -w / 2, -l, w, l + 10, w / 2);
      c.fill();
      c.restore();
    };
    hand(t * 0.05 * TAU / 12 + 1.2, 34, 5, lkC(P.ink, 0));
    hand(t * 0.05 * TAU + 3.6, 52, 3.4, lkC(P.ink, 0));
    hand((sec / 60) * TAU, 58, 1.4, lkC(P.acc, -0.1));
    lkBall(c, 0, 0, 4.5, P.acc);`),

  L("compass", "Compass needle", 0.5, String.raw`
    const T = 2.6, n = Math.floor(t / T), u = (t % T);
    const head = (k/*@: number*/) => (lkHash(k) - 0.5) * 2.4;
    const a0 = head(n - 1), a1 = head(n);
    const a = a1 + (a0 - a1) * Math.exp(-2.4 * u) * Math.cos(u * 7);
    lkShadow(c, 3, 86, 70, 0.32);
    const rim = c.createLinearGradient(-84, -84, 84, 84);
    rim.addColorStop(0, lkC(P.acc, 0.55));
    rim.addColorStop(0.5, lkC(P.acc, -0.05));
    rim.addColorStop(1, lkC(P.acc, -0.5));
    c.fillStyle = rim;
    c.beginPath();
    c.arc(0, 0, 84, 0, TAU);
    c.fill();
    c.fillStyle = lkV(c, -74, 74, LK_PAPER, 0.3, -0.12);
    c.beginPath();
    c.arc(0, 0, 74, 0, TAU);
    c.fill();
    c.strokeStyle = lkC(P.ink, 0, 0.5);
    for (let i = 0; i < 72; i++) {
      const b = (i / 72) * TAU, big = i % 18 === 0;
      c.lineWidth = big ? 2 : 0.7;
      c.beginPath();
      c.moveTo(Math.cos(b) * 70, Math.sin(b) * 70);
      c.lineTo(Math.cos(b) * (big ? 58 : 65), Math.sin(b) * (big ? 58 : 65));
      c.stroke();
    }
    c.fillStyle = lkC(P.ink, 0);
    c.font = "700 13px system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("N", 0, -46);
    c.save();
    c.rotate(a);
    c.shadowColor = "rgba(0,0,0,0.3)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 4;
    c.fillStyle = "#c8432f";
    c.beginPath();
    c.moveTo(0, -58);
    c.lineTo(7, 0);
    c.lineTo(-7, 0);
    c.fill();
    c.fillStyle = lkC(LK_STEEL, -0.1);
    c.beginPath();
    c.moveTo(0, 58);
    c.lineTo(7, 0);
    c.lineTo(-7, 0);
    c.fill();
    c.restore();
    lkBall(c, 0, 0, 5, P.acc);
    c.fillStyle = "rgba(255,255,255,0.18)";
    c.beginPath();
    c.ellipse(-24, -30, 40, 22, -0.6, 0, TAU);
    c.fill();`),

  L("cassette", "Cassette spools", 0.5, String.raw`
    const T = 8, p = (t % T) / T;
    const rl = 14 + 18 * (1 - p), rr = 14 + 18 * p;
    lkShadow(c, 0, 66, 96, 0.35);
    c.fillStyle = lkV(c, -58, 58, P.ink, 0.15, -0.3);
    lkRR(c, -92, -58, 184, 116, 8);
    c.fill();
    c.fillStyle = lkC(LK_PAPER, 0);
    lkRR(c, -80, -48, 160, 62, 4);
    c.fill();
    c.fillStyle = lkC(P.acc, 0);
    c.fillRect(-80, -48, 160, 12);
    c.strokeStyle = lkC(P.ink, 0.4, 0.4);
    c.lineWidth = 0.7;
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.moveTo(-70, -26 + i * 8);
      c.lineTo(70, -26 + i * 8);
      c.stroke();
    }
    c.fillStyle = lkC(P.ink, -0.45);
    lkRR(c, -54, -18, 108, 34, 16);
    c.fill();
    const spool = (x/*@: number*/, r/*@: number*/) => {
      c.fillStyle = lkC([90, 58, 40], -0.2);
      c.beginPath();
      c.arc(x, 0, r, 0, TAU);
      c.fill();
      c.save();
      c.translate(x, 0);
      c.rotate(t * 60 / r);
      c.fillStyle = lkC(LK_PAPER, 0);
      c.beginPath();
      c.arc(0, 0, 10, 0, TAU);
      c.fill();
      c.fillStyle = lkC(P.ink, -0.3);
      for (let k = 0; k < 6; k++) {
        c.rotate(TAU / 6);
        c.fillRect(-1.5, -10, 3, 4);
      }
      c.restore();
    };
    c.save();
    lkRR(c, -54, -18, 108, 34, 16);
    c.clip();
    spool(-30, rl);
    spool(30, rr);
    c.restore();
    c.fillStyle = "rgba(255,255,255,0.18)";
    lkRR(c, -54, -18, 108, 8, 4);
    c.fill();
    c.fillStyle = lkV(c, 30, 58, P.ink, 0.05, -0.35);
    c.beginPath();
    c.moveTo(-60, 58);
    c.lineTo(-50, 32);
    c.lineTo(50, 32);
    c.lineTo(60, 58);
    c.fill();`),

  L("dune", "Drifting dune", 1, String.raw`
    const sand = lkMix(P.acc, [232, 196, 140], 0.5);
    const sun = c.createRadialGradient(40, -40, 2, 40, -40, 40);
    sun.addColorStop(0, lkC(LK_PAPER, 0.4, 0.95));
    sun.addColorStop(1, lkC(LK_PAPER, 0.4, 0));
    c.fillStyle = sun;
    c.fillRect(-100, -100, 200, 200);
    lkBall(c, 40, -40, 14, lkMix(P.acc, LK_PAPER, 0.6));
    const shift = Math.sin(t * 0.4) * 10;
    const ridge = (y0/*@: number*/, amp/*@: number*/, k/*@: number*/, col/*@: LkRgb*/, lift/*@: number*/) => {
      c.beginPath();
      c.moveTo(-100, 100);
      for (let x = -100; x <= 100; x += 4) c.lineTo(x, y0 - Math.exp(-Math.pow((x - shift * k) / 40, 2)) * amp + Math.sin(x * 0.03 + k) * 4);
      c.lineTo(100, 100);
      c.fillStyle = lkV(c, y0 - amp, 100, col, lift, -0.3);
      c.fill();
    };
    ridge(40, 30, -1, lkMix(sand, P.ink, 0.15), 0.05);
    ridge(70, 52, 1, sand, 0.15);
    for (let i = 0; i < 40; i++) {
      const q = (t * (0.35 + lkHash(i) * 0.3) + lkHash(i + 50)) % 1;
      const x = shift - 10 + q * 120;
      const y = 18 - lkHash(i + 3) * 14 + q * 18 + Math.sin(q * 9 + i) * 3;
      c.fillStyle = lkC(sand, -0.2, 0.7 * (1 - q));
      c.fillRect(x, y, 1.6, 1.2);
    }`),

  L("pour", "Coffee pour", 1.6, String.raw`
    const T = 3.6, p = (t % T) / T;
    const fill = lkSmooth(p / 0.75), fade = p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1;
    const coffee/*@: LkRgb*/ = [96, 58, 36];
    lkShadow(c, 0, 80, 58, 0.4);
    if (p < 0.75) {
      c.fillStyle = lkH(c, -3, 3, coffee);
      const w = 3 + Math.sin(t * 20) * 0.5;
      c.fillRect(-w / 2, -100, w, 110 - fill * 40);
    }
    c.save();
    c.globalAlpha = fade;
    const level = 66 - fill * 66;
    c.fillStyle = lkH(c, -46, 46, LK_PAPER);
    c.beginPath();
    c.moveTo(-46, 0);
    c.lineTo(46, 0);
    c.quadraticCurveTo(44, 72, 0, 76);
    c.quadraticCurveTo(-44, 72, -46, 0);
    c.fill();
    c.strokeStyle = lkH(c, 40, 72, LK_PAPER);
    c.lineWidth = 7;
    c.beginPath();
    c.arc(52, 24, 13, -1.2, 1.4);
    c.stroke();
    c.fillStyle = lkC(LK_PAPER, -0.18);
    c.beginPath();
    c.ellipse(0, 0, 46, 9, 0, 0, TAU);
    c.fill();
    if (fill > 0.02) {
      const ry = 9 * (1 - fill * 0.15), rx = 46 - (1 - fill) * 20;
      const g = c.createRadialGradient(-8, level - 2, 2, 0, level, rx);
      g.addColorStop(0, lkC(coffee, 0.55));
      g.addColorStop(0.5, lkC(coffee, 0.1));
      g.addColorStop(1, lkC(coffee, -0.4));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, Math.max(0, level * 0.15), rx, ry, 0, 0, TAU);
      c.fill();
    }
    c.strokeStyle = lkC(P.ink, 0, 0.9);
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 0, 46, 9, 0, 0, TAU);
    c.stroke();
    c.restore();`),

  L("morse", "Signal lamp", 0.9, String.raw`
    const code = "1011100010111010001110111011100011101010";
    const unit = 0.14, n = code.length;
    const i = Math.floor(t / unit) % n;
    const on = code[i] === "1" ? 1 : 0;
    const glow = c.createRadialGradient(0, -24, 8, 0, -24, 90);
    glow.addColorStop(0, lkC(P.acc, 0.5, 0.5 * on));
    glow.addColorStop(1, lkC(P.acc, 0.5, 0));
    c.fillStyle = glow;
    c.fillRect(-100, -100, 200, 200);
    lkShadow(c, 0, 40, 54, 0.32);
    c.fillStyle = lkH(c, -46, 46, P.ink);
    lkRR(c, -46, -70, 92, 92, 14);
    c.fill();
    c.fillStyle = lkC(P.ink, -0.5);
    c.beginPath();
    c.arc(0, -24, 32, 0, TAU);
    c.fill();
    const lens = c.createRadialGradient(-8, -32, 2, 0, -24, 30);
    lens.addColorStop(0, on ? "rgba(255,252,235,1)" : lkC(P.acc, 0.3, 0.5));
    lens.addColorStop(0.5, on ? lkC(P.acc, 0.35) : lkC(P.acc, -0.3, 0.6));
    lens.addColorStop(1, lkC(P.acc, -0.55));
    c.fillStyle = lens;
    c.beginPath();
    c.arc(0, -24, 28, 0, TAU);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.25)";
    c.lineWidth = 1;
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(-28, -24 + k * 9);
      c.lineTo(28, -24 + k * 9);
      c.stroke();
    }
    c.fillStyle = lkC(LK_PAPER, 0.2);
    lkRR(c, -90, 52, 180, 22, 3);
    c.fill();
    c.fillStyle = lkC(P.ink, 0);
    for (let k = 0; k < 40; k++) {
      const j = (i - k + n * 4) % n;
      if (code[j] === "1") c.fillRect(80 - k * 4.4, 61, 4.4, 4);
    }`),

  L("knitting", "Knitting needles", 0.4, String.raw`
    const rows = 5, sc = (t * 6) % 9;
    const yarn = P.acc;
    for (let r = 0; r < rows; r++) {
      for (let i = -5; i <= 5; i++) {
        const x = i * 12, y = -6 + r * 13 + sc;
        if (y > 70) continue;
        c.strokeStyle = lkC(yarn, ((r + i) % 2) * 0.08 - 0.1);
        c.lineWidth = 5.5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x - 5, y - 4);
        c.lineTo(x, y + 5);
        c.lineTo(x + 5, y - 4);
        c.stroke();
        c.strokeStyle = lkC(yarn, 0.35, 0.6);
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x - 4, y - 3);
        c.lineTo(x - 0.5, y + 3);
        c.stroke();
      }
    }
    const a = Math.sin(t * 3) * 0.12;
    const needle = (s/*@: number*/) => {
      c.save();
      c.translate(s * 60, -26);
      c.rotate(s * (0.55 + a) + Math.PI / 2 * 0);
      c.fillStyle = lkV(c, -3, 3, LK_WOOD, 0.4, -0.3);
      lkRR(c, -s * 90 - 4, -3, 98, 6, 3);
      c.fill();
      lkBall(c, -s * 90 - (s > 0 ? 2 : -2), 0, 5.5, P.ink);
      c.restore();
    };
    needle(-1);
    needle(1);
    lkBall(c, 70, 64, 20, yarn);
    c.strokeStyle = lkC(yarn, -0.35, 0.6);
    c.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.ellipse(70, 64, 18, 7 + k * 2, k * 0.6 + t * 0.4, 0, Math.PI);
      c.stroke();
    }`),

  L("plane", "Paper plane loop", 0.9, String.raw`
    const path = (s/*@: number*/) => [Math.sin(s) * 70, Math.sin(2 * s) * 34 - 6];
    const s = t * 1.3;
    c.setLineDash([3, 5]);
    c.lineWidth = 1.4;
    for (let k = 1; k < 26; k++) {
      const a = path(s - k * 0.07), b = path(s - (k - 1) * 0.07);
      c.strokeStyle = lkC(P.ink, 0, 0.7 * (1 - k / 26));
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    c.setLineDash([]);
    const p0 = path(s), p1 = path(s + 0.01);
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    lkShadow(c, p0[0], 76, 22, 0.25);
    c.save();
    c.translate(p0[0], p0[1]);
    c.rotate(ang);
    c.scale(1.9, 1.9);
    const bank = Math.cos(2 * s) * 0.5;
    c.shadowColor = "rgba(30,20,10,0.25)";
    c.shadowBlur = 4;
    c.shadowOffsetY = 3;
    c.fillStyle = lkC(LK_PAPER, 0.5);
    c.beginPath();
    c.moveTo(18, 0);
    c.lineTo(-14, -12 + bank * 4);
    c.lineTo(-8, 0);
    c.fill();
    c.fillStyle = lkC(LK_PAPER, -0.18);
    c.beginPath();
    c.moveTo(18, 0);
    c.lineTo(-14, 10 - bank * 4);
    c.lineTo(-8, 0);
    c.fill();
    c.strokeStyle = lkC(P.acc, 0, 0.9);
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(18, 0);
    c.lineTo(-10, 0);
    c.stroke();
    c.restore();`),

  L("crane", "Origami crane", 0.3, String.raw`
    const f = Math.sin(t * 4.2), bob = -f * 4;
    lkShadow(c, 0, 76, 50 + f * 4, 0.3);
    c.save();
    c.translate(-6, bob + 6);
    c.scale(1.35, 1.35);
    const paper = lkMix(P.acc, LK_PAPER, 0.1);
    const poly = (pts/*@: number[]*/, k/*@: number*/) => {
      c.fillStyle = lkC(paper, k);
      c.beginPath();
      c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      c.closePath();
      c.fill();
    };
    const wy = -50 * f;
    poly([-6, 8, 4, 8, -40, wy - 6], -0.2 + f * 0.1);
    poly([-6, 8, 30, -2, 0, 24], -0.05);
    poly([-6, 8, -54, -30, -18, 14], 0.1);
    poly([30, -2, 52, -44, 38, -6], 0.15);
    poly([52, -44, 60, -42, 46, -38], -0.15);
    poly([0, 24, -18, 14, 4, 18], -0.3);
    poly([-6, 8, 6, 8, 18, wy], 0.25 - f * 0.15);
    c.restore();`),

  L("eggtimer", "Egg timer", 1.2, String.raw`
    const T = 4, p = (t % T) / T;
    const wind = p > 0.8 ? lkSpring((p - 0.8) / 0.2) : 0;
    const a = (p <= 0.8 ? -(1 - p / 0.8) : -wind) * TAU * 0.4;
    lkShadow(c, 0, 72, 66, 0.4);
    c.fillStyle = lkV(c, -10, 70, P.acc, 0.25, -0.35);
    c.beginPath();
    c.ellipse(0, 50, 66, 22, 0, 0, TAU);
    c.fill();
    c.save();
    c.translate(0, 10);
    c.rotate(a);
    c.fillStyle = lkV(c, -60, 40, LK_PAPER, 0.3, -0.1);
    c.beginPath();
    c.ellipse(0, 0, 60, 40, 0, 0, TAU);
    c.fill();
    c.restore();
    c.save();
    c.translate(0, 10);
    for (let i = 0; i < 24; i++) {
      const b = (i / 24) * TAU + a;
      if (Math.sin(b) > 0.2) continue;
      c.strokeStyle = lkC(P.ink, 0, i % 4 === 0 ? 0.85 : 0.4);
      c.lineWidth = i % 4 === 0 ? 2 : 1;
      c.beginPath();
      c.moveTo(Math.cos(b) * 50, Math.sin(b) * 33);
      c.lineTo(Math.cos(b) * 58, Math.sin(b) * 38.5);
      c.stroke();
    }
    c.restore();
    c.fillStyle = lkV(c, -60, -10, P.acc, 0.45, -0.15);
    c.beginPath();
    c.ellipse(0, -8, 46, 50, 0, Math.PI, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.beginPath();
    c.ellipse(-20, -36, 9, 14, -0.5, 0, TAU);
    c.fill();
    c.fillStyle = lkC(P.ink, 0);
    c.beginPath();
    c.moveTo(0, -28);
    c.lineTo(6, -14);
    c.lineTo(-6, -14);
    c.fill();`),

  L("ferris", "Ferris wheel", 0.6, String.raw`
    const a = t * 0.5;
    lkShadow(c, 0, 92, 70, 0.3);
    c.strokeStyle = lkH(c, -60, 60, LK_STEEL);
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-46, 90);
    c.lineTo(0, -6);
    c.lineTo(46, 90);
    c.stroke();
    c.strokeStyle = lkC(P.ink, 0.1, 0.8);
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(0, -6, 64, 0, TAU);
    c.stroke();
    c.lineWidth = 0.8;
    for (let i = 0; i < 16; i++) {
      const b = a + (i / 16) * TAU;
      c.beginPath();
      c.moveTo(0, -6);
      c.lineTo(Math.cos(b) * 64, -6 + Math.sin(b) * 64);
      c.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const b = a + (i / 8) * TAU;
      const x = Math.cos(b) * 64, y = -6 + Math.sin(b) * 64;
      const sw = Math.sin(t * 2 + i) * 0.12;
      c.save();
      c.translate(x, y);
      c.rotate(sw);
      c.strokeStyle = lkC(P.ink, 0.2);
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 7);
      c.stroke();
      c.fillStyle = lkV(c, 6, 18, i % 2 ? P.acc : lkMix(P.acc, LK_PAPER, 0.6), 0.3, -0.3);
      lkRR(c, -8, 6, 16, 12, [2, 2, 6, 6]);
      c.fill();
      c.restore();
    }
    lkBall(c, 0, -6, 6, P.acc);`),

  L("windmill", "Windmill", 0.5, String.raw`
    const a = 1.4 * t - (0.9 / 0.6) * Math.cos(0.6 * t);
    lkShadow(c, 0, 86, 70, 0.3);
    c.fillStyle = lkH(c, -34, 34, LK_PAPER);
    c.beginPath();
    c.moveTo(-34, 84);
    c.lineTo(-20, -30);
    c.lineTo(20, -30);
    c.lineTo(34, 84);
    c.fill();
    c.fillStyle = lkV(c, -56, -28, P.ink, 0.25, -0.2);
    c.beginPath();
    c.moveTo(-26, -28);
    c.quadraticCurveTo(0, -62, 26, -28);
    c.fill();
    c.fillStyle = lkC(P.ink, -0.1);
    lkRR(c, -7, 56, 14, 28, [7, 7, 0, 0]);
    c.fill();
    c.save();
    c.translate(0, -34);
    c.rotate(a);
    for (let k = 0; k < 4; k++) {
      c.rotate(TAU / 4);
      c.fillStyle = lkC(LK_WOOD, -0.25);
      c.fillRect(-1.5, 0, 3, 70);
      c.fillStyle = lkC(P.acc, 0.25, 0.92);
      c.fillRect(2, 14, 13, 54);
      c.strokeStyle = lkC(LK_WOOD, -0.3, 0.8);
      c.lineWidth = 0.7;
      for (let y = 14; y <= 68; y += 9) {
        c.beginPath();
        c.moveTo(2, y);
        c.lineTo(15, y);
        c.stroke();
      }
    }
    c.restore();
    lkBall(c, 0, -34, 5, LK_STEEL);`),

  L("lighthouse", "Lighthouse beam", 0.4, String.raw`
    const a = t * 1.4;
    const face = Math.cos(a), side = Math.sin(a);
    c.save();
    c.translate(0, -52);
    const len = 140 * Math.abs(side) + 20;
    const dir = side >= 0 ? 1 : -1;
    const bg = c.createLinearGradient(0, 0, dir * len, 0);
    bg.addColorStop(0, lkC(P.acc, 0.6, 0.55 + Math.max(0, face) * 0.3));
    bg.addColorStop(1, lkC(P.acc, 0.6, 0));
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(0, -3);
    c.lineTo(dir * len, -16 - Math.max(0, face) * 10);
    c.lineTo(dir * len, 16 + Math.max(0, face) * 10);
    c.lineTo(0, 3);
    c.fill();
    c.restore();
    const sea = lkMix(P.ink, [120, 160, 190], 0.3);
    c.fillStyle = lkV(c, 60, 100, sea, 0.1, -0.3);
    c.fillRect(-100, 64, 200, 40);
    c.fillStyle = lkH(c, -24, 24, LK_PAPER);
    c.beginPath();
    c.moveTo(-24, 70);
    c.lineTo(-15, -40);
    c.lineTo(15, -40);
    c.lineTo(24, 70);
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = lkH(c, -24, 24, P.acc);
    for (let y = -24; y < 70; y += 34) c.fillRect(-30, y, 60, 16);
    c.restore();
    c.fillStyle = lkC(P.ink, -0.1);
    c.fillRect(-18, -44, 36, 5);
    const lamp = c.createRadialGradient(0, -52, 1, 0, -52, 12);
    lamp.addColorStop(0, "rgba(255,252,230,1)");
    lamp.addColorStop(1, lkC(P.acc, 0.3, 0.9));
    c.fillStyle = lamp;
    c.fillRect(-11, -62, 22, 18);
    c.fillStyle = lkC(P.ink, -0.1);
    c.beginPath();
    c.moveTo(-15, -62);
    c.lineTo(0, -76);
    c.lineTo(15, -62);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.6)";
    c.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let x = -100; x <= 100; x += 5) c.lineTo(x, 72 + k * 9 + Math.sin(x * 0.08 + t * 2 + k) * 1.6);
      c.stroke();
    }`),

  L("ecg", "Heartbeat monitor", 0.55, String.raw`
    const fn = (x/*@: number*/) => {
      const u = ((x % 1) + 1) % 1;
      const g = (m/*@: number*/, w/*@: number*/, a/*@: number*/) => a * Math.exp(-Math.pow((u - m) / w, 2));
      return g(0.2, 0.03, -6) + g(0.38, 0.012, 10) + g(0.4, 0.012, -46) + g(0.42, 0.012, 16) + g(0.62, 0.05, -9);
    };
    lkShadow(c, 0, 80, 92, 0.35);
    c.fillStyle = lkV(c, -68, 68, P.ink, -0.25, -0.6);
    lkRR(c, -92, -64, 184, 136, 14);
    c.fill();
    c.strokeStyle = lkC(P.acc, 0.2, 0.09);
    c.lineWidth = 0.6;
    for (let x = -88; x <= 88; x += 12) {
      c.beginPath();
      c.moveTo(x, -60);
      c.lineTo(x, 68);
      c.stroke();
    }
    for (let y = -56; y <= 68; y += 12) {
      c.beginPath();
      c.moveTo(-90, y);
      c.lineTo(90, y);
      c.stroke();
    }
    const head = ((t * 0.55) % 1) * 170 - 85;
    c.lineCap = "round";
    c.lineWidth = 2;
    for (let k = 0; k < 120; k++) {
      const x0 = head - k * 1.4, x1 = head - (k + 1) * 1.4;
      const xa = ((x0 + 85) % 170 + 170) % 170 - 85, xb = ((x1 + 85) % 170 + 170) % 170 - 85;
      if (xb > xa) continue;
      c.strokeStyle = lkC(P.acc, 0.35, 1 - k / 120);
      c.beginPath();
      c.moveTo(xa, 4 + fn(x0 / 85));
      c.lineTo(xb, 4 + fn(x1 / 85));
      c.stroke();
    }
    const hy = 4 + fn(head / 85);
    const g = c.createRadialGradient(head, hy, 0, head, hy, 12);
    g.addColorStop(0, lkC(P.acc, 0.7, 0.9));
    g.addColorStop(1, lkC(P.acc, 0.5, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(head, hy, 12, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.06)";
    lkRR(c, -88, -60, 176, 30, 10);
    c.fill();`),

  L("helix", "Double helix", 0.5, String.raw`
    const n = 15, items = [];
    for (let i = 0; i < n; i++) {
      const y = -84 + i * 12, ph = t * 1.8 + i * 0.45;
      const x = Math.cos(ph) * 32, z = Math.sin(ph);
      c.strokeStyle = lkC(P.ink, 0.5, 0.25 + 0.15 * Math.abs(z));
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(-x, y);
      c.stroke();
      items.push({ x, y, z, col: P.ink }, { x: -x, y, z: -z, col: P.acc });
    }
    items.sort((a, b) => a.z - b.z);
    for (const it of items) lkBall(c, it.x, it.y, 4.6 + it.z * 1.6, lkMix(it.col, LK_PAPER, 0.25 - it.z * 0.25));`),

  L("rain", "Puddle rain", 1.1, String.raw`
    const pud = lkMix(P.ink, P.surf, 0.35);
    c.fillStyle = lkV(c, -10, 60, pud, 0.15, -0.25);
    c.beginPath();
    c.ellipse(0, 26, 92, 44, 0, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.beginPath();
    c.ellipse(-24, 10, 44, 12, -0.1, 0, TAU);
    c.fill();
    for (let i = 0; i < 7; i++) {
      const per = 1.5 + lkHash(i) * 0.7, u = (t + lkHash(i + 9) * per) % per / per;
      const cyc = Math.floor((t + lkHash(i + 9) * per) / per);
      const x = (lkHash(i * 7 + cyc) - 0.5) * 120, y = 26 + (lkHash(i * 3 + cyc) - 0.5) * 50;
      if (u < 0.15) {
        c.strokeStyle = "rgba(255,255,255,0.7)";
        c.lineWidth = 1.2;
        const fy = y - 70 * (1 - u / 0.15);
        c.beginPath();
        c.moveTo(x, fy - 8);
        c.lineTo(x, fy);
        c.stroke();
        continue;
      }
      const q = (u - 0.15) / 0.85;
      for (let k = 0; k < 3; k++) {
        const r = (q - k * 0.15) * 34;
        if (r <= 0) continue;
        c.strokeStyle = "rgba(255,255,255," + (0.75 * (1 - q)) + ")";
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(x, y, r, r * 0.32, 0, 0, TAU);
        c.stroke();
      }
    }`),

  L("leaf", "Falling leaf", 1.2, String.raw`
    const T = 3.8, u = (t % T) / T;
    const x = Math.sin(u * Math.PI * 2.4) * 42, y = -84 + u * 150;
    const rot = Math.cos(u * Math.PI * 2.4) * 0.9;
    const alpha = Math.min(1, u * 8, (1 - u) * 6);
    lkShadow(c, x * 0.6, 82, 14 + u * 14, 0.3 * u * alpha);
    c.fillStyle = lkC(P.ink, 0.2, 0.2);
    c.fillRect(-90, 82, 180, 1);
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(rot);
    c.scale(1.7, 1.7 * (0.7 + 0.3 * Math.abs(Math.cos(u * 12))));
    const leaf = lkMix(P.acc, [200, 110, 40], 0.2);
    const g = c.createLinearGradient(-20, -20, 20, 20);
    g.addColorStop(0, lkC(leaf, 0.3));
    g.addColorStop(1, lkC(leaf, -0.3));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-24, 0);
    c.bezierCurveTo(-12, -18, 14, -16, 24, 0);
    c.bezierCurveTo(14, 16, -12, 18, -24, 0);
    c.fill();
    c.strokeStyle = lkC(leaf, -0.4, 0.8);
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-30, 0);
    c.lineTo(22, 0);
    for (let k = -2; k <= 2; k++) {
      if (k === 0) continue;
      c.moveTo(k * 7, 0);
      c.lineTo(k * 7 + 6, k > 0 ? -8 : 8);
      c.moveTo(k * 7, 0);
      c.lineTo(k * 7 + 6, k > 0 ? 8 : -8);
    }
    c.stroke();
    c.restore();`),

  L("lava", "Lava lamp", 2, String.raw`
    lkShadow(c, 0, 90, 40, 0.38);
    const lamp = () => {
      c.beginPath();
      c.moveTo(-16, -70);
      c.lineTo(16, -70);
      c.lineTo(32, 50);
      c.lineTo(-32, 50);
      c.closePath();
    };
    c.save();
    lamp();
    c.fillStyle = lkV(c, -70, 50, lkMix(P.ink, P.surf, 0.2), 0.05, -0.3);
    c.fill();
    c.clip();
    for (let i = 0; i < 6; i++) {
      const y = 10 - (Math.sin(t * (0.35 + lkHash(i) * 0.25) + i * 2) * 0.5 + 0.5) * 70;
      const x = (lkHash(i + 3) - 0.5) * 24 + Math.sin(t * 0.7 + i) * 4;
      const r = 8 + lkHash(i + 5) * 9;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.3);
      g.addColorStop(0, lkC(P.acc, 0.55));
      g.addColorStop(0.6, lkC(P.acc, 0));
      g.addColorStop(1, lkC(P.acc, -0.2, 0));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, r, r * (1.1 + Math.sin(t + i) * 0.15), 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = lkC(P.acc, 0);
    c.beginPath();
    c.ellipse(0, 52, 34, 14, 0, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.2)";
    c.fillRect(-12, -70, 5, 120);
    c.restore();
    c.fillStyle = lkH(c, -34, 34, LK_STEEL);
    c.beginPath();
    c.moveTo(-32, 50);
    c.lineTo(32, 50);
    c.lineTo(22, 88);
    c.lineTo(-22, 88);
    c.fill();
    c.beginPath();
    c.moveTo(-16, -70);
    c.lineTo(16, -70);
    c.lineTo(10, -90);
    c.lineTo(-10, -90);
    c.fill();`),

  L("pendwave", "Pendulum wave", 3, String.raw`
    const n = 12;
    c.fillStyle = lkV(c, -84, -76, LK_WOOD, 0.3, -0.35);
    lkRR(c, -92, -84, 184, 8, 4);
    c.fill();
    for (let i = 0; i < n; i++) {
      const x0 = -77 + i * 14;
      const len = 60 + i * 5;
      const a = 0.38 * Math.cos(t * TAU * (18 + i) / 24);
      const bx = x0 + Math.sin(a) * len * 0.35, by = -76 + Math.cos(a) * len;
      c.strokeStyle = lkC(P.ink, 0.3, 0.5);
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x0, -76);
      c.lineTo(bx, by);
      c.stroke();
      lkBall(c, bx, by, 5.5, lkMix(P.ink, P.acc, i / (n - 1)));
    }`),

  L("tally", "Tally marks", 3.4, String.raw`
    const T = 5.2, u = t % T;
    const strokes = 10, per = 0.38;
    const fade = u > 4.4 ? 1 - (u - 4.4) / 0.8 : 1;
    c.fillStyle = lkC(LK_PAPER, 0.2);
    c.save();
    c.rotate(-0.04);
    lkRR(c, -84, -56, 168, 112, 4);
    c.fill();
    c.strokeStyle = lkC(P.acc, 0, 0.35);
    c.lineWidth = 0.7;
    for (let y = -36; y < 56; y += 14) {
      c.beginPath();
      c.moveTo(-84, y);
      c.lineTo(84, y);
      c.stroke();
    }
    c.lineCap = "round";
    c.strokeStyle = lkC(P.ink, 0, 0.9 * fade);
    c.lineWidth = 3.2;
    for (let s = 0; s < strokes; s++) {
      const p = lkOut((u - s * per) / (per * 0.7));
      if (p <= 0) break;
      const g = Math.floor(s / 5), k = s % 5, gx = -60 + g * 70;
      let x0, y0, x1, y1;
      if (k < 4) {
        x0 = gx + k * 11 + lkHash(s) * 2; y0 = -26 + lkHash(s + 1) * 3; x1 = x0 + 2 - lkHash(s + 2) * 3; y1 = 30;
      } else {
        x0 = gx - 8; y0 = 20; x1 = gx + 42; y1 = -16;
      }
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p);
      c.stroke();
    }
    c.restore();`),

  L("beadmaze", "Bead maze", 0.9, String.raw`
    lkShadow(c, 0, 76, 90, 0.35);
    c.fillStyle = lkV(c, 60, 78, LK_WOOD, 0.25, -0.35);
    lkRR(c, -80, 60, 160, 18, 5);
    c.fill();
    const wires = [
      { col: P.acc, f: (s/*@: number*/) => [-60 + s * 120, 60 - Math.sin(s * Math.PI) * 110] },
      { col: P.ink, f: (s/*@: number*/) => [-60 + s * 120, 60 - Math.sin(s * Math.PI) * 70 + Math.sin(s * TAU * 2) * 12] },
    ];
    wires.forEach((w, wi) => {
      c.strokeStyle = lkC(w.col, -0.1);
      c.lineWidth = 3;
      c.beginPath();
      for (let k = 0; k <= 40; k++) {
        const p = w.f(k / 40);
        if (k === 0) c.moveTo(p[0], p[1]);
        else c.lineTo(p[0], p[1]);
      }
      c.stroke();
      for (let b = 0; b < 3; b++) {
        const u = (t * 0.32 + wi * 0.37 + b * 0.06) % 2;
        const tri = u < 1 ? u : 2 - u;
        const s = 0.05 + lkSmooth(tri) * 0.9 - b * 0.06 * (u < 1 ? 1 : -1);
        const p = w.f(lkClamp(s));
        lkBall(c, p[0], p[1], 7.5, [LK_WOOD, P.acc, lkMix(P.ink, LK_PAPER, 0.4)][b]);
      }
    });`),

  L("spiro", "Spirograph", 3.6, String.raw`
    const T = 6, u = (t % T) / T;
    const R = 62, r = 24, d = 30, total = TAU * 2;
    const draw = lkSmooth(u / 0.8) * total, fade = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1;
    const pt = (th/*@: number*/) => [(R - r) * Math.cos(th) + d * Math.cos(((R - r) / r) * th), (R - r) * Math.sin(th) - d * Math.sin(((R - r) / r) * th)];
    c.strokeStyle = lkC(P.ink, 0.3, 0.2);
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.stroke();
    c.strokeStyle = lkC(P.acc, 0, 0.9 * fade);
    c.lineWidth = 1.5;
    c.beginPath();
    for (let th = 0; th <= draw; th += 0.03) {
      const p = pt(th);
      if (th === 0) c.moveTo(p[0], p[1]);
      else c.lineTo(p[0], p[1]);
    }
    c.stroke();
    const cx = (R - r) * Math.cos(draw), cy = (R - r) * Math.sin(draw);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.strokeStyle = lkC(P.ink, 0.2, 0.5);
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.fill();
    c.stroke();
    const p = pt(draw);
    lkBall(c, p[0], p[1], 3.5, P.ink);`),

  L("braille", "Braille dots", 2.6, String.raw`
    const cells = [[2, 4, 5, 6], [1], [2, 4], [2, 3, 4, 5]];
    const T = 4.6, u = t % T;
    const fall = u > 3.8 ? 1 - lkSmooth((u - 3.8) / 0.6) : 1;
    c.fillStyle = lkV(c, -46, 46, LK_PAPER, 0.25, -0.08);
    lkRR(c, -90, -46, 180, 92, 8);
    c.fill();
    let n = 0;
    cells.forEach((dots, ci) => {
      for (let k = 1; k <= 6; k++) {
        const col = k <= 3 ? 0 : 1, row = (k - 1) % 3;
        const x = -68 + ci * 44 + col * 17, y = -22 + row * 22;
        c.fillStyle = lkC(LK_PAPER, -0.12);
        c.beginPath();
        c.arc(x, y, 1.2, 0, TAU);
        c.fill();
        if (dots.indexOf(k) < 0) continue;
        const h = lkSpring((u - n * 0.2) / 0.5) * fall;
        n++;
        if (h <= 0.01) continue;
        lkShadow(c, x + 2 * h, y + 5, 9 * h + 1, 0.4 * Math.min(1, h));
        lkBall(c, x, y - h * 1.5, 6.2 * Math.min(1.1, h), lkMix(LK_PAPER, P.acc, 0.3));
      }
    });`),

  L("knot", "Rope knot", 2, String.raw`
    const T = 4.4, u = (t % T) / T;
    const prog = u < 0.6 ? lkSmooth(u / 0.6) : u < 0.8 ? 1 : 1 - lkSmooth((u - 0.8) / 0.2);
    const tight = u > 0.6 && u < 0.8 ? lkSpring((u - 0.6) / 0.2) : u >= 0.8 ? 1 : 0;
    const sc = 18 - tight * 2;
    const pt = (s/*@: number*/) => [(Math.sin(s) + 2 * Math.sin(2 * s)) * sc, (Math.cos(s) - 2 * Math.cos(2 * s)) * sc + 4];
    const end = prog * TAU;
    const path = () => {
      c.beginPath();
      for (let s = 0; s <= end; s += 0.04) {
        const p = pt(s);
        if (s === 0) c.moveTo(p[0], p[1]);
        else c.lineTo(p[0], p[1]);
      }
    };
    lkShadow(c, 0, 82, 64, 0.3);
    c.lineCap = "round";
    c.lineJoin = "round";
    path();
    c.strokeStyle = lkC(P.acc, -0.45);
    c.lineWidth = 11;
    c.stroke();
    path();
    c.strokeStyle = lkC(P.acc, 0.05);
    c.lineWidth = 9;
    c.stroke();
    path();
    c.strokeStyle = lkC(P.acc, 0.45, 0.6);
    c.lineWidth = 7;
    c.setLineDash([2.5, 4.5]);
    c.lineDashOffset = -t * 6;
    c.stroke();
    c.setLineDash([]);
    if (prog > 0.01) {
      const p = pt(end);
      lkBall(c, p[0], p[1], 5.6, P.acc);
    }`),

  L("boxes", "Parcel line", 1.2, String.raw`
    const belt = 36, speed = 26, gap = 44;
    lkShadow(c, 0, belt + 24, 96, 0.3);
    c.fillStyle = lkV(c, belt, belt + 14, [40, 38, 36], 0.15, -0.4);
    lkRR(c, -80, belt, 160, 14, 7);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.12)";
    c.lineWidth = 1;
    const off = (t * speed) % 8;
    for (let x = -74 + off; x < 74; x += 8) {
      c.beginPath();
      c.moveTo(x, belt + 3);
      c.lineTo(x, belt + 11);
      c.stroke();
    }
    lkBall(c, -76, belt + 7, 6, LK_STEEL);
    lkBall(c, 76, belt + 7, 6, LK_STEEL);
    const kraft = lkMix(P.acc, [200, 150, 96], 0.5);
    for (let i = 0; i < 5; i++) {
      let x = -96 + ((t * speed + i * gap) % (gap * 5));
      let y = belt, rot = 0;
      if (x > 74) {
        const q = (x - 74) / speed;
        y = belt + 0.5 * 400 * q * q;
        rot = q * 2.4;
        x += q * 6;
      }
      if (y > 120) continue;
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = lkV(c, -24, 0, kraft, 0.15, -0.2);
      c.fillRect(-12, -24, 24, 24);
      c.fillStyle = lkC(kraft, 0.3);
      c.fillRect(-12, -24, 24, 4);
      c.fillStyle = lkC(P.ink, 0.1, 0.55);
      c.fillRect(-2, -24, 4, 24);
      c.restore();
    }`),

  L("moon", "Moon phases", 2.4, String.raw`
    const ph = (t * 0.18) % 1;
    c.fillStyle = lkV(c, -84, 84, P.ink, -0.25, -0.6);
    c.beginPath();
    c.arc(0, 0, 84, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 26; i++) {
      const a = lkHash(i) * TAU, r = 60 + lkHash(i + 4) * 22;
      c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
      c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 1.2, 1.2);
    }
    c.globalAlpha = 1;
    const R = 46;
    c.fillStyle = lkC(P.ink, -0.35);
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.clip();
    const lit = lkMix(LK_PAPER, P.acc, 0.12);
    const k = Math.cos(ph * TAU);
    c.fillStyle = lkC(lit, 0);
    c.beginPath();
    if (ph < 0.5) {
      c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
      c.ellipse(0, 0, R * Math.abs(k), R, 0, Math.PI / 2, -Math.PI / 2, k > 0);
    } else {
      c.arc(0, 0, R, Math.PI / 2, -Math.PI / 2);
      c.ellipse(0, 0, R * Math.abs(k), R, 0, -Math.PI / 2, Math.PI / 2, k > 0);
    }
    c.fill();
    c.fillStyle = "rgba(0,0,0,0.08)";
    for (const [x, y, r] of [[-14, -12, 9], [12, 14, 7], [18, -18, 5], [-8, 22, 4]]) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    c.restore();`),
];
