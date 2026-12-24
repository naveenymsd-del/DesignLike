/**
 * Stroke skeletons for Ovra, Tumla and Kestril. One definition per character;
 * the family mode in `Glyph` decides how strokes are finished (see geometry.ts).
 *
 * Coordinates: font units, y up, baseline 0. x positions are stroke centrelines,
 * so glyphs are spaced afterwards from their real outline bounds.
 */
import { Glyph, ellipsePoint, type Pt } from "./geometry";

/** Sidebearing class per side: S straight stem, O round, D diagonal, T open terminal, P punctuation, Z none. */
export type Side = "S" | "O" | "D" | "T" | "P" | "Z";

export interface GlyphDef {
  draw: (g: Glyph) => void;
  /** x of the edge used for the left sidebearing when a part (j hook) should hang outside it. */
  leftEdge?: (g: Glyph) => number;
  sides: [Side, Side];
  /** Digits share one advance (tabular). */
  tabular?: boolean;
  /** Advance for glyphs without outline (space). */
  advance?: (g: Glyph) => number;
}

const hh = (g: Glyph) => (g.round ? g.s : g.h);
/** Round mode: stems that end inside an arc run on by half a stroke so the cap is hidden in the join. */
const jn = (g: Glyph) => (g.round ? g.s / 2 : 0);

/** Angle on an ellipse (searched in [lo, hi]) where the tangent points at target. */
function tangentAngle(cx: number, cy: number, rx: number, ry: number, target: Pt, lo: number, hi: number): number {
  let best = lo;
  let bestErr = Infinity;
  for (let a = lo; a <= hi; a += 0.25) {
    const r = (a * Math.PI) / 180;
    const p = ellipsePoint(cx, cy, rx, ry, a);
    const tx = -rx * Math.sin(r);
    const ty = ry * Math.cos(r);
    const vx = target[0] - p[0];
    const vy = target[1] - p[1];
    const err = Math.abs(tx * vy - ty * vx) / (Math.hypot(tx, ty) * Math.hypot(vx, vy));
    if (err < bestErr) {
      bestErr = err;
      best = a;
    }
  }
  return best;
}

/** y of a pointed vertex whose miter tip lands on `tipY` (sans/stencil) or whose round cap touches it (round). */
function vertexY(g: Glyph, halfSpan: number, height: number, tipY: number, down: boolean, w = g.s) {
  if (g.round) return down ? tipY + w / 2 : tipY - w / 2;
  let vy = tipY;
  for (let i = 0; i < 4; i++) {
    const h = Math.abs(down ? height - vy : vy - (tipY - height));
    const ha = Math.atan2(halfSpan, Math.max(1, h));
    const tip = w / 2 / Math.sin(ha);
    vy = down ? tipY + tip : tipY - tip;
  }
  return vy;
}

/** Horizontal half-width of a stroke of weight w crossing a horizontal line at slope dy/dx. */
function hHalf(w: number, dx: number, dy: number) {
  return w / 2 / Math.sin(Math.atan2(Math.abs(dy), Math.abs(dx)));
}

/** n-style arch from x0 to x1 (stem centrelines) with its top on `top`. The side joining a stem is thinned (sans). */
function arch(g: Glyph, x0: number, x1: number, top: number, joinLeft = true) {
  const rx = (x1 - x0) / 2;
  const w = hh(g);
  const ry = Math.max(rx * 1.0, 10);
  const cy = top + g.m.over - w / 2 - ry;
  const thin = g.m.mode === "sans" ? { wv: g.s * 0.72 } : {};
  if (joinLeft) {
    g.A(x0 + rx, cy, rx, ry, 0, 90);
    g.A(x0 + rx, cy, rx, ry, 90, 180, thin);
  } else {
    g.A(x0 + rx, cy, rx, ry, 0, 90, thin);
    g.A(x0 + rx, cy, rx, ry, 90, 180);
  }
  if (g.stencil) g.vgap(x0 + rx - g.m.gap / 2, cy + ry - w * 1.5, cy + ry + w * 1.5);
  return cy;
}

/** Bowl of b d p q a g: full oval whose half touching the stem is thinned in sans. */
function bowl(g: Glyph, cx: number, rx: number, yb: number, yt: number, stemSide: "L" | "R") {
  const { cy, ry } = g.ov(yb, yt);
  const thin = g.m.mode === "sans" ? { wv: g.s * 0.72 } : {};
  if (stemSide === "L") {
    g.A(cx, cy, rx, ry, -90, 90);
    g.A(cx, cy, rx, ry, 90, 270, thin);
  } else {
    g.A(cx, cy, rx, ry, 90, 270);
    g.A(cx, cy, rx, ry, -90, 90, thin);
  }
  if (g.stencil) {
    const w = hh(g);
    g.vgap(cx - g.m.gap / 2, cy + ry - w * 0.75, cy + ry + w * 1.5);
    g.vgap(cx - g.m.gap / 2, cy - ry - w * 1.5, cy - ry + w * 0.75);
  }
  return { cy, ry };
}

/** Straight stroke leaving an arc at angle a, with a smoothed joint. */
function fromArc(g: Glyph, cx: number, cy: number, rx: number, ry: number, a: number, to: Pt, c1: "h" | "p" | "v", w = g.s) {
  const p = g.ringPoint(cx, cy, rx, ry, a);
  g.L(p[0], p[1], to[0], to[1], { c0: "j", c1, w });
  g.joint(p[0], p[1], w);
}

/** Unit tangent of an ellipse at angle a, in the counter-clockwise direction. */
function tangent(rx: number, ry: number, aDeg: number): Pt {
  const a = (aDeg * Math.PI) / 180;
  const tx = -rx * Math.sin(a);
  const ty = ry * Math.cos(a);
  const l = Math.hypot(tx, ty);
  return [tx / l, ty / l];
}

/** S: an upper and a lower arc joined by a smooth cubic spine. */
function esS(g: Glyph, top: number, wf: number) {
  const w = hh(g);
  const ytop = top + g.m.over - w / 2;
  const ybot = -g.m.over + w / 2;
  const yS = ybot + (ytop - ybot) * 0.53;
  const ryU = (ytop - yS) / 2;
  const ryL = (yS - ybot) / 2;
  const rxU = g.wd(ryU * 1.02 * wf);
  const rxL = g.wd(ryL * 1.08 * wf);
  const cx = rxL;
  const cyU = ytop - ryU;
  const cyL = ybot + ryL;
  if (g.stencil) {
    // Modular S: two squared bowls sharing one horizontal spine.
    g.A(cx, yS + ryU, rxU, ryU, 28, 270);
    g.A(cx, yS - ryL, rxL, ryL, -152, 90);
    return cx;
  }
  const aU = 196;
  const aL = 16;
  const ov = g.round ? 0 : 3;
  g.A(cx, cyU, rxU, ryU, 32, aU + ov);
  g.A(cx, cyL, rxL, ryL, -148, aL + ov);
  const p0 = ellipsePoint(cx, cyU, rxU, ryU, aU);
  const p3 = ellipsePoint(cx, cyL, rxL, ryL, aL);
  // Leave the upper bowl going clockwise (reverse of CCW tangent) and enter the lower one the same way.
  const t0 = tangent(rxU, ryU, aU);
  const t3 = tangent(rxL, ryL, aL);
  const d = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) * 0.36;
  const p1: Pt = [p0[0] + t0[0] * d, p0[1] + t0[1] * d];
  const p2: Pt = [p3[0] + t3[0] * d, p3[1] + t3[1] * d];
  g.C(p0, p1, p2, p3, g.round ? g.s : (g.s + w) / 2 * 1.04);
  return cx;
}

/** Diagonal between two horizontal bars whose outer edges meet the bar ends. */
function zDiag(g: Glyph, xL: number, xR: number, yLow: number, yHigh: number, w = g.s) {
  let k = w / 2;
  for (let i = 0; i < 4; i++) k = hHalf(w, xR - xL - 2 * k, yHigh - yLow);
  g.L(xR - k, yHigh, xL + k, yLow, { c0: "h", c1: "h", w });
}

const caps: Record<string, GlyphDef> = {
  A: {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(560) + g.s * 0.4;
      const vy = vertexY(g, W / 2, C, C + g.m.over, false);
      g.P([[0, 0], [W / 2, vy], [W, 0]], { c0: "h", c1: "h" });
      const yb = C * 0.27;
      const t = yb / vy;
      g.H((W / 2) * t, W - (W / 2) * t, yb);
      g.vgap(W / 2 - g.m.gap / 2, C * 0.5, C + 100);
    },
  },
  B: {
    sides: ["S", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ym = C * 0.535;
      const ryT = (C - w / 2 - ym) / 2;
      const ryB = (ym - w / 2) / 2;
      const xT = g.wd(170);
      const xB = g.wd(180);
      g.V(0, 0, C);
      g.H(-g.s / 2, xT, C - w / 2);
      g.H(-g.s / 2, Math.max(xT, xB), ym);
      g.H(-g.s / 2, xB, w / 2);
      g.A(xT, ym + ryT, g.wd(ryT * 1.02), ryT, -90, 90);
      g.A(xB, w / 2 + ryB, g.wd(ryB * 1.04), ryB, -90, 90);
      g.vgap(g.s / 2);
    },
  },
  C: {
    sides: ["O", "T"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(ry * 0.98);
      g.A(rx, cy, rx, ry, 44, 316);
      g.vgap(rx - g.m.gap / 2, cy + ry - g.h * 2, cy + ry + g.h * 2);
      g.vgap(rx - g.m.gap / 2, cy - ry - g.h * 2, cy - ry + g.h * 2);
    },
  },
  D: {
    sides: ["S", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const xd = g.wd(150);
      const ry = C / 2 - w / 2;
      g.V(0, 0, C);
      g.H(-g.s / 2, xd, C - w / 2);
      g.H(-g.s / 2, xd, w / 2);
      g.A(xd, C / 2, g.wd(275), ry, -90, 90);
      g.vgap(g.s / 2);
    },
  },
  E: {
    sides: ["S", "T"],
    draw: (g) => {
      const C = g.m.cap;
      g.V(0, 0, C);
      g.Htop(-g.s / 2, g.wd(385), C);
      g.H(-g.s / 2, g.wd(345), C * 0.51);
      g.Hbot(-g.s / 2, g.wd(395), 0);
      g.vgap(g.s / 2);
    },
  },
  F: {
    sides: ["S", "T"],
    draw: (g) => {
      const C = g.m.cap;
      g.V(0, 0, C);
      g.Htop(-g.s / 2, g.wd(380), C);
      g.H(-g.s / 2, g.wd(335), C * 0.48);
      g.vgap(g.s / 2);
    },
  },
  G: {
    sides: ["O", "S"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(ry * 1.0);
      const w = hh(g);
      g.A(rx, cy, rx, ry, 40, 360);
      g.H(rx + rx * 0.1, rx * 2 + g.s / 2, cy - w / 2);
      g.vgap(rx - g.m.gap / 2, cy + ry - w * 2, cy + ry + w * 2);
      g.vgap(rx - g.m.gap / 2, cy - ry - w * 2, cy - ry + w * 2);
    },
  },
  H: {
    sides: ["S", "S"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(450);
      g.V(0, 0, C);
      g.V(W, 0, C);
      g.H(0, W, C * 0.5);
      g.vgap(g.s / 2, C * 0.3, C * 0.7);
      g.vgap(W - g.s / 2 - g.m.gap, C * 0.3, C * 0.7);
    },
  },
  I: { sides: ["S", "S"], draw: (g) => void g.V(0, 0, g.m.cap) },
  J: {
    sides: ["T", "S"],
    draw: (g) => {
      const C = g.m.cap;
      const rx = g.wd(150);
      const ry = 165;
      const cy = -g.m.over + hh(g) / 2 + ry;
      const xs = g.wd(300);
      g.V(xs, cy - jn(g), C);
      g.A(xs - rx, cy, rx, ry, 200, 360, { caps: [true, false] });
      g.hgap(cy + 40, xs - g.s, xs + g.s);
    },
  },
  K: {
    sides: ["S", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(450) + g.s * 0.3;
      g.V(0, 0, C);
      const a0: Pt = [g.s * 0.2, C * 0.33];
      const a1: Pt = [W, C];
      g.L(a0[0], a0[1], a1[0], a1[1], { c0: "p", c1: "h" });
      const t = 0.36;
      g.L(a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t, W + g.wd(18), 0, { c0: "j", c1: "h" });
      g.vgap(g.s / 2);
    },
  },
  L: {
    sides: ["S", "T"],
    draw: (g) => {
      g.V(0, 0, g.m.cap);
      g.Hbot(-g.s / 2, g.wd(375), 0);
      g.vgap(g.s / 2, -100, hh(g) + 1);
    },
  },
  M: {
    sides: ["S", "S"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(620) + g.s * 0.4;
      const dw = g.s * 0.86;
      g.V(0, 0, C);
      g.V(W, 0, C);
      const k = g.round ? 0 : hHalf(dw, W / 2, C) - g.s / 2;
      const vy = vertexY(g, W / 2, C, -g.m.over * 0.5, true, dw);
      g.P([[k, C], [W / 2, vy], [W - k, C]], { c0: "h", c1: "h", w: dw });
      g.vgap(g.s / 2, C * 0.25, C + 100);
      g.vgap(W - g.s / 2 - g.m.gap, C * 0.25, C + 100);
    },
  },
  N: {
    sides: ["S", "S"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(470);
      const dw = g.s * 0.9;
      const k = g.round ? 0 : hHalf(dw, W, C) - g.s / 2;
      g.V(0, 0, C);
      g.V(W, 0, C);
      g.L(k, C, W - k, 0, { c0: "h", c1: "h", w: dw });
      g.vgap(g.s / 2, C * 0.4, C + 100);
      g.vgap(W - g.s / 2 - g.m.gap, -100, C * 0.6);
    },
  },
  O: {
    sides: ["O", "O"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(ry * 1.0);
      g.O(rx, cy, rx, ry);
    },
  },
  P: {
    sides: ["S", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ym = C * 0.43;
      const ry = (C - w / 2 - ym) / 2;
      const xb = g.wd(170);
      g.V(0, 0, C);
      g.H(-g.s / 2, xb, C - w / 2);
      g.H(-g.s / 2, xb, ym);
      g.A(xb, ym + ry, g.wd(ry * 1.08), ry, -90, 90);
      g.vgap(g.s / 2, ym - w, C + 100);
    },
  },
  Q: {
    sides: ["O", "O"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(ry * 1.0);
      g.O(rx, cy, rx, ry);
      g.L(rx + rx * 0.38, cy - ry * 0.52, rx + rx * 1.02, -g.m.over - 55, { c0: "j", c1: "h", w: g.s * 0.92 });
    },
  },
  R: {
    sides: ["S", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ym = C * 0.43;
      const ry = (C - w / 2 - ym) / 2;
      const xb = g.wd(165);
      const rx = g.wd(ry * 1.06);
      g.V(0, 0, C);
      g.H(-g.s / 2, xb, C - w / 2);
      g.H(-g.s / 2, xb, ym);
      g.A(xb, ym + ry, rx, ry, -90, 90);
      g.L(xb + rx * 0.15, ym, xb + rx + g.s * 0.25, 0, { c0: "j", c1: "h" });
      g.vgap(g.s / 2);
    },
  },
  S: {
    sides: ["O", "O"],
    draw: (g) => {
      esS(g, g.m.cap, 1);
    },
  },
  T: {
    sides: ["T", "T"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(500);
      g.Htop(0, W, C);
      g.V(W / 2, 0, C);
      g.hgap(C - hh(g) - g.m.gap, W / 2 - g.s, W / 2 + g.s);
    },
  },
  U: {
    sides: ["S", "S"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(460);
      const rx = W / 2;
      const ry = rx * 1.04;
      const cy = -g.m.over + hh(g) / 2 + ry;
      g.V(0, cy - jn(g), C);
      g.V(W, cy - jn(g), C);
      g.A(rx, cy, rx, ry, 180, 360, { caps: [false, false] });
      g.vgap(rx - g.m.gap / 2, -100, hh(g) * 2);
    },
  },
  V: {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(560) + g.s * 0.4;
      const vy = vertexY(g, W / 2, C, -g.m.over, true);
      g.P([[0, C], [W / 2, vy], [W, C]], { c0: "h", c1: "h" });
    },
  },
  W: {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(840) + g.s * 0.6;
      const dw = g.s * 0.88;
      const vb = vertexY(g, W / 8, C, -g.m.over, true, dw);
      const vt = vertexY(g, W / 8, C, C + g.m.over * 0.5, false, dw);
      g.P([[0, C], [W * 0.25, vb], [W * 0.5, vt], [W * 0.75, vb], [W, C]], { c0: "h", c1: "h", w: dw });
      g.vgap(W / 2 - g.m.gap / 2, C * 0.55, C + 100);
    },
  },
  X: {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(520) + g.s * 0.3;
      const dw = g.s * 0.94;
      g.L(0, C, W, 0, { w: dw });
      g.L(W, C, 0, 0, { w: dw });
      g.hgap(C / 2 - g.m.gap / 2, W * 0.25, W * 0.75);
    },
  },
  Y: {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(540) + g.s * 0.3;
      const yj = C * 0.43;
      g.P([[0, C], [W / 2, yj], [W, C]], { c0: "h", c1: "h" });
      g.V(W / 2, 0, yj + (g.round ? g.s / 2 : 0));
      g.hgap(yj - g.m.gap * 1.5, W / 2 - g.s, W / 2 + g.s);
    },
  },
  Z: {
    sides: ["T", "T"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(460);
      const w = hh(g);
      g.Htop(0, W, C);
      g.Hbot(0, W + g.wd(10), 0);
      zDiag(g, 0, W, w * 0.5, C - w * 0.5);
      g.hgap(C - w - g.m.gap, -50, W * 0.85);
      g.hgap(w, W * 0.15, W + 60);
    },
  },
};

const DIGIT_W = 455;

const digits: Record<string, GlyphDef> = {
  "0": {
    sides: ["O", "O"],
    tabular: true,
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(205);
      g.O(rx, cy, rx, ry);
    },
  },
  "1": {
    sides: ["T", "S"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const x = g.wd(200);
      g.V(x, 0, C);
      g.L(x - g.wd(175), C - 165, x, C - (g.round ? 0 : 0), { c0: "p", c1: "h", w: g.s * 0.92 });
      g.hgap(C - 175 - g.m.gap * 2, x - g.s, x + g.s);
    },
  },
  "2": {
    sides: ["O", "T"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const rx = g.wd(195);
      const ry = C * 0.27;
      const cx = rx + g.s * 0.1;
      const cy = C + g.m.over - w / 2 - ry;
      const target: Pt = [g.round ? g.s / 2 : 0, w];
      const a = tangentAngle(cx, cy, rx, ry, target, -70, 10);
      // Stencil: the arc stops short of the diagonal, leaving a bridge.
      g.A(cx, cy, rx, ry, a + (g.stencil ? 14 : g.round ? 0 : -2), 156);
      const p = g.ringPoint(cx, cy, rx, ry, a);
      fromArc(g, cx, cy, rx, ry, a, [target[0] + hHalf(g.s, p[0], p[1]) * (g.round ? 0 : 1), 0], "h");
      g.Hbot(g.round ? -g.s / 2 + g.s / 2 : 0, cx + rx + g.s / 2 + g.wd(10), 0);
      g.hgap(w, cx - rx * 0.5, cx + rx * 2);
    },
  },
  "3": {
    sides: ["T", "O"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ytop = C + g.m.over - w / 2;
      const ybot = -g.m.over + w / 2;
      const ym = ybot + (ytop - ybot) * 0.54;
      const ryT = (ytop - ym) / 2;
      const ryB = (ym - ybot) / 2;
      const rxT = g.wd(178);
      const rxB = g.wd(205);
      const cxB = rxB;
      const cxT = cxB + (rxB - rxT) * 0.25;
      g.A(cxT, (ytop + ym) / 2, rxT, ryT, -90, 150);
      g.A(cxB, (ym + ybot) / 2, rxB, ryB, -152, 90);
      g.H(cxB - rxB * 0.32, Math.max(cxT, cxB) + 2, ym);
    },
  },
  "4": {
    sides: ["D", "S"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const x4 = g.wd(310);
      const yb = C * 0.28;
      g.V(x4, 0, C);
      g.P([[x4, C - (g.round ? g.s / 2 : 0)], [g.round ? g.s / 2 : 0, yb], [x4 + g.wd(105), yb]], { c0: "p", c1: "v", w: g.s * 0.92 });
      if (!g.round) g.H(0, x4 + g.wd(105), yb, w);
      g.vgap(x4 - g.s / 2 - g.m.gap, yb + w / 2 + 1, C + 100);
    },
  },
  "5": {
    sides: ["T", "O"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ry = C * 0.315;
      const rx = g.wd(205);
      const cx = rx + g.wd(10);
      const cy = -g.m.over + w / 2 + ry;
      const a1 = 128;
      const p = g.ringPoint(cx, cy, rx, ry, a1);
      g.A(cx, cy, rx, ry, -150, a1);
      g.V(p[0], p[1] - g.s * 0.55, C);
      g.Htop(p[0] - g.s / 2, cx + rx + g.wd(5), C);
      g.vgap(p[0] + g.s / 2, C - w * 2, C + 50);
    },
  },
  "6": {
    sides: ["O", "O"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ry = C * 0.33;
      const rx = g.wd(210);
      const cy = -g.m.over + w / 2 + ry;
      const target: Pt = [rx + rx * 0.42, C];
      const a = tangentAngle(rx, cy, rx, ry, target, 95, 200);
      g.O(rx, cy, rx, ry);
      fromArc(g, rx, cy, rx, ry, a, target, "h", g.s * 0.95);
    },
  },
  "7": {
    sides: ["T", "D"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const W = g.wd(410);
      g.Htop(0, W, C);
      const k = hHalf(g.s, W * 0.65, C);
      g.L(W - (g.round ? g.s / 2 : k), C - w / 2, g.wd(150), 0, { c0: "h", c1: "h" });
      g.hgap(C - w - g.m.gap, W * 0.3, W + 50);
    },
  },
  "8": {
    sides: ["O", "O"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ytop = C + g.m.over - w / 2;
      const ybot = -g.m.over + w / 2;
      const ym = ybot + (ytop - ybot) * 0.545;
      const rxB = g.wd(210);
      const rxT = g.wd(178);
      g.O(rxB, (ytop + ym) / 2, rxT, (ytop - ym) / 2);
      g.O(rxB, (ym + ybot) / 2, rxB, (ym - ybot) / 2, { noBridge: true });
      g.vgap(rxB - g.m.gap / 2, ybot - w, ybot + w);
    },
  },
  "9": {
    sides: ["O", "O"],
    tabular: true,
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ry = C * 0.33;
      const rx = g.wd(210);
      const cy = C + g.m.over - w / 2 - ry;
      const target: Pt = [rx - rx * 0.42, 0];
      const a = tangentAngle(rx, cy, rx, ry, target, -85, 20);
      g.O(rx, cy, rx, ry);
      fromArc(g, rx, cy, rx, ry, a, target, "h", g.s * 0.95);
    },
  },
};

const lower: Record<string, GlyphDef> = {
  a: {
    sides: ["O", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 0.98);
      bowl(g, rx, rx, 0, X, "R");
      g.V(rx * 2, 0, X);
    },
  },
  b: {
    sides: ["S", "O"],
    draw: (g) => {
      const X = g.m.xh;
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 1.0);
      g.V(0, 0, g.m.asc);
      bowl(g, rx, rx, 0, X, "L");
    },
  },
  c: {
    sides: ["O", "T"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.xh);
      const rx = g.wd(ry * 0.96);
      g.A(rx, cy, rx, ry, 46, 314);
      g.vgap(rx - g.m.gap / 2, cy + ry - g.h * 2, cy + ry + g.h * 2);
      g.vgap(rx - g.m.gap / 2, cy - ry - g.h * 2, cy - ry + g.h * 2);
    },
  },
  d: {
    sides: ["O", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 1.0);
      bowl(g, rx, rx, 0, X, "R");
      g.V(rx * 2, 0, g.m.asc);
    },
  },
  e: {
    sides: ["O", "O"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.xh);
      const rx = g.wd(ry * 1.0);
      const w = hh(g);
      const ih = ry - w / 2;
      const bw = g.round ? w * 0.9 : w;
      const yb = cy - ih * 0.14;
      const a0 = g.round ? 0 : (Math.asin(Math.max(-0.95, Math.min(0.95, (yb + bw / 2 - cy) / ry))) * 180) / Math.PI;
      g.A(rx, cy, rx, ry, a0, g.round ? 318 : 326, { caps: [false, true] });
      g.barIn(rx, cy, rx, ry, yb, bw);
      g.vgap(rx - g.m.gap / 2, cy + ry - w * 0.75, cy + ry + w * 2);
    },
  },
  f: {
    sides: ["T", "T"],
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const xs = g.wd(95);
      const r = g.wd(118);
      const ry = 128;
      const cy = g.m.asc + g.m.over * 0.5 - w / 2 - ry;
      g.V(xs, 0, cy + jn(g));
      g.A(xs + r, cy, r, ry, 42, 180, { caps: [true, false] });
      g.H(xs - g.wd(105), xs + g.wd(140), X - w / 2);
      g.hgap(X - w - g.m.gap, xs - g.s, xs + g.s);
    },
  },
  g: {
    sides: ["O", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 0.98);
      bowl(g, rx, rx, 0, X, "R");
      const rh = rx * 0.98;
      const ryh = 150;
      const cyh = g.m.desc - g.m.over + w / 2 + ryh;
      g.V(rx * 2, cyh - jn(g), X);
      g.A(rx * 2 - rh, cyh, rh, ryh, 205, 360, { caps: [true, false] });
    },
  },
  h: {
    sides: ["S", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(380);
      g.V(0, 0, g.m.asc);
      const cy = arch(g, 0, W, X);
      g.V(W, 0, cy + jn(g));
    },
  },
  i: {
    sides: ["S", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const d = g.s * 1.2;
      g.V(0, 0, X);
      g.dot(0, X + g.s * 0.75 + d / 2 + 25);
    },
  },
  j: {
    sides: ["S", "S"],
    leftEdge: (g) => g.wd(150) - g.s / 2,
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const d = g.s * 1.2;
      const xj = g.wd(150);
      const rj = g.wd(140);
      const ryj = 140;
      const cy = g.m.desc - g.m.over + w / 2 + ryj;
      g.V(xj, cy - jn(g), X);
      g.A(xj - rj, cy, rj, ryj, 205, 360, { caps: [true, false] });
      g.dot(xj, X + g.s * 0.75 + d / 2 + 25);
    },
  },
  k: {
    sides: ["S", "D"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(350) + g.s * 0.25;
      g.V(0, 0, g.m.asc);
      const a0: Pt = [g.s * 0.2, X * 0.3];
      const a1: Pt = [W, X];
      g.L(a0[0], a0[1], a1[0], a1[1], { c0: "p", c1: "h" });
      const t = 0.4;
      g.L(a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t, W + g.wd(14), 0, { c0: "j", c1: "h" });
      g.vgap(g.s / 2);
    },
  },
  l: { sides: ["S", "S"], draw: (g) => void g.V(0, 0, g.m.asc) },
  m: {
    sides: ["S", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(310);
      g.V(0, 0, X);
      const cy = arch(g, 0, W, X);
      arch(g, W, W * 2, X);
      g.V(W, 0, cy + jn(g));
      g.V(W * 2, 0, cy + jn(g));
    },
  },
  n: {
    sides: ["S", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(380);
      g.V(0, 0, X);
      const cy = arch(g, 0, W, X);
      g.V(W, 0, cy + jn(g));
    },
  },
  o: {
    sides: ["O", "O"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.xh);
      const rx = g.wd(ry * 1.02);
      g.O(rx, cy, rx, ry);
    },
  },
  p: {
    sides: ["S", "O"],
    draw: (g) => {
      const X = g.m.xh;
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 1.0);
      g.V(0, g.m.desc, X);
      bowl(g, rx, rx, 0, X, "L");
    },
  },
  q: {
    sides: ["O", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const { ry } = g.ov(0, X);
      const rx = g.wd(ry * 1.0);
      bowl(g, rx, rx, 0, X, "R");
      g.V(rx * 2, g.m.desc, X);
    },
  },
  r: {
    sides: ["S", "T"],
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const rr = g.wd(160);
      const ry = rr * 1.05;
      const cy = X + g.m.over - w / 2 - ry;
      g.V(0, 0, X);
      g.A(rr, cy, rr, ry, 62, 90);
      g.A(rr, cy, rr, ry, 90, 180, g.m.mode === "sans" ? { wv: g.s * 0.72 } : {});
      g.vgap(g.s / 2, cy - 20, X + 100);
    },
  },
  s: {
    sides: ["O", "O"],
    draw: (g) => {
      esS(g, g.m.xh, 0.98);
    },
  },
  t: {
    sides: ["T", "T"],
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const xt = g.wd(110);
      g.V(xt, 0, X + 175);
      g.H(xt - g.wd(110), xt + g.wd(130), X - w / 2);
      g.hgap(X - w - g.m.gap, xt - g.s, xt + g.s);
    },
  },
  u: {
    sides: ["S", "S"],
    draw: (g) => {
      const X = g.m.xh;
      const w = hh(g);
      const W = g.wd(380);
      const rx = W / 2;
      const ry = rx;
      const cy = -g.m.over + w / 2 + ry;
      g.V(0, cy - jn(g), X);
      g.A(rx, cy, rx, ry, 180, 270);
      g.A(rx, cy, rx, ry, 270, 360, g.m.mode === "sans" ? { wv: g.s * 0.72 } : {});
      g.V(W, 0, X);
      g.vgap(rx - g.m.gap / 2, cy - ry - w * 1.5, cy - ry + w * 1.5);
    },
  },
  v: {
    sides: ["D", "D"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(440) + g.s * 0.35;
      const vy = vertexY(g, W / 2, X, -g.m.over, true);
      g.P([[0, X], [W / 2, vy], [W, X]], { c0: "h", c1: "h" });
    },
  },
  w: {
    sides: ["D", "D"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(680) + g.s * 0.5;
      const dw = g.s * 0.88;
      const vb = vertexY(g, W / 8, X, -g.m.over, true, dw);
      const vt = vertexY(g, W / 8, X, X + g.m.over * 0.4, false, dw);
      g.P([[0, X], [W * 0.25, vb], [W * 0.5, vt], [W * 0.75, vb], [W, X]], { c0: "h", c1: "h", w: dw });
      g.vgap(W / 2 - g.m.gap / 2, X * 0.55, X + 100);
    },
  },
  x: {
    sides: ["D", "D"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(420) + g.s * 0.3;
      const dw = g.s * 0.94;
      g.L(0, X, W, 0, { w: dw });
      g.L(W, X, 0, 0, { w: dw });
      g.hgap(X / 2 - g.m.gap / 2, W * 0.25, W * 0.75);
    },
  },
  y: {
    sides: ["D", "D"],
    draw: (g) => {
      const X = g.m.xh;
      const D = g.m.desc;
      const W = g.wd(440) + g.s * 0.35;
      const xd = (W / 2) * (1 + D / X);
      g.L(W, X, xd, D, { c0: "h", c1: "h" });
      const vy = vertexY(g, W / 2, X, -g.m.over * 0.3, true);
      const t = vy / X;
      g.L(0, X, W / 2 + (W / 2) * t * 0.98, vy, { c0: "h", c1: "p" });
      g.hgap(vy + g.s * 0.6, W * 0.2, W * 0.5);
    },
  },
  z: {
    sides: ["T", "T"],
    draw: (g) => {
      const X = g.m.xh;
      const W = g.wd(380);
      const w = hh(g);
      g.Htop(0, W, X);
      g.Hbot(0, W + g.wd(8), 0);
      zDiag(g, 0, W, w * 0.5, X - w * 0.5);
      g.hgap(X - w - g.m.gap, -50, W * 0.85);
      g.hgap(w, W * 0.15, W + 60);
    },
  },
};

const pd = (g: Glyph) => g.s * 1.28;

function comma(g: Glyph, cx: number, cy: number) {
  const d = pd(g);
  g.dot(cx, cy, d);
  g.L(cx + d * 0.32, cy - d * 0.05, cx - d * 0.22, cy - d * 1.35, { c0: "p", c1: "p", w: d * 0.62 });
}

function quoteMark(g: Glyph, cx: number, open: boolean) {
  const C = g.m.cap;
  const d = pd(g) * 0.92;
  if (open) {
    g.dot(cx, C - d * 1.25, d);
    g.L(cx - d * 0.32, C - d * 1.2, cx + d * 0.22, C + d * 0.1 - 10, { c0: "p", c1: "p", w: d * 0.62 });
  } else {
    g.dot(cx, C - d / 2 + 8, d);
    g.L(cx + d * 0.32, C - d / 2 + 4, cx - d * 0.22, C - d * 1.75, { c0: "p", c1: "p", w: d * 0.62 });
  }
}

const punct: Record<string, GlyphDef> = {
  " ": { sides: ["Z", "Z"], draw: () => {}, advance: (g) => g.wd(235) + g.s * 0.35 },
  ".": { sides: ["P", "P"], draw: (g) => void g.dot(0, pd(g) / 2 - g.m.over * 0.4, pd(g)) },
  ",": { sides: ["P", "P"], draw: (g) => comma(g, 0, pd(g) / 2 - g.m.over * 0.4) },
  ":": {
    sides: ["P", "P"],
    draw: (g) => {
      g.dot(0, pd(g) / 2 - g.m.over * 0.4, pd(g));
      g.dot(0, g.m.xh - pd(g) / 2 + g.m.over * 0.4, pd(g));
    },
  },
  ";": {
    sides: ["P", "P"],
    draw: (g) => {
      comma(g, 0, pd(g) / 2 - g.m.over * 0.4);
      g.dot(0, g.m.xh - pd(g) / 2 + g.m.over * 0.4, pd(g));
    },
  },
  "!": {
    sides: ["P", "P"],
    draw: (g) => {
      const C = g.m.cap;
      g.V(0, C * 0.29, C);
      g.dot(0, pd(g) / 2 - g.m.over * 0.4, pd(g));
      g.hgap(C * 0.62, -g.s, g.s);
    },
  },
  "?": {
    sides: ["T", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const rx = g.wd(178);
      const ry = C * 0.235;
      const cy = C + g.m.over - w / 2 - ry;
      g.A(rx, cy, rx, ry, -90, 158);
      g.V(rx, C * 0.29, cy - ry + w / 2);
      g.dot(rx, pd(g) / 2 - g.m.over * 0.4, pd(g));
    },
  },
  "'": { sides: ["P", "P"], draw: (g) => void g.V(0, g.m.cap - 230, g.m.cap) },
  '"': {
    sides: ["P", "P"],
    draw: (g) => {
      g.V(0, g.m.cap - 230, g.m.cap);
      g.V(g.s + g.wd(70), g.m.cap - 230, g.m.cap);
    },
  },
  "`": {
    sides: ["P", "P"],
    draw: (g) => void g.L(0, g.m.cap + 20, g.wd(110), g.m.cap - 110, { c0: "p", c1: "p", w: g.s * 0.85 }),
  },
  "‘": { sides: ["P", "P"], draw: (g) => quoteMark(g, 0, true) },
  "’": { sides: ["P", "P"], draw: (g) => quoteMark(g, 0, false) },
  "“": {
    sides: ["P", "P"],
    draw: (g) => {
      quoteMark(g, 0, true);
      quoteMark(g, pd(g) + g.wd(55), true);
    },
  },
  "”": {
    sides: ["P", "P"],
    draw: (g) => {
      quoteMark(g, 0, false);
      quoteMark(g, pd(g) + g.wd(55), false);
    },
  },
  "-": { sides: ["P", "P"], draw: (g) => void g.H(0, g.wd(250), g.m.xh * 0.55, hh(g) * 1.08) },
  "–": { sides: ["P", "P"], draw: (g) => void g.H(0, g.wd(500), g.m.xh * 0.55, hh(g) * 1.0) },
  "—": { sides: ["Z", "Z"], draw: (g) => void g.H(g.wd(30), g.wd(970), g.m.xh * 0.55, hh(g) * 1.0) },
  _: { sides: ["Z", "Z"], draw: (g) => void g.H(0, g.wd(520), -110, hh(g)) },
  "(": {
    sides: ["O", "T"],
    draw: (g) => {
      const top = g.m.asc + 20;
      const bot = g.m.desc - 10;
      const rx = g.wd(250);
      g.A(rx, (top + bot) / 2, rx, (top - bot) / 2, 114, 246, { wh: g.s, ellipse: true });
    },
  },
  ")": {
    sides: ["T", "O"],
    draw: (g) => {
      const top = g.m.asc + 20;
      const bot = g.m.desc - 10;
      const rx = g.wd(250);
      g.A(0, (top + bot) / 2, rx, (top - bot) / 2, -66, 66, { wh: g.s, ellipse: true });
    },
  },
  "[": {
    sides: ["S", "T"],
    draw: (g) => {
      const top = g.m.asc + 20;
      const bot = g.m.desc - 10;
      g.V(0, bot, top);
      g.Htop(-g.s / 2, g.wd(150), top);
      g.Hbot(-g.s / 2, g.wd(150), bot);
    },
  },
  "]": {
    sides: ["T", "S"],
    draw: (g) => {
      const top = g.m.asc + 20;
      const bot = g.m.desc - 10;
      const x = g.wd(150);
      g.V(x, bot, top);
      g.Htop(0, x + g.s / 2, top);
      g.Hbot(0, x + g.s / 2, bot);
    },
  },
  "{": {
    sides: ["D", "T"],
    draw: (g) => {
      const top = g.m.asc + 20 - g.s / 2;
      const bot = g.m.desc - 10 + g.s / 2;
      const mid = (g.m.cap * 0.5 + 0) / 1;
      const W = g.wd(190);
      const x1 = g.wd(85);
      g.P([[W, top], [x1, top], [x1, mid + 55], [0, mid], [x1, mid - 55], [x1, bot], [W, bot]], { c0: "v", c1: "v", w: g.s * 0.92 });
    },
  },
  "}": {
    sides: ["T", "D"],
    draw: (g) => {
      const top = g.m.asc + 20 - g.s / 2;
      const bot = g.m.desc - 10 + g.s / 2;
      const mid = g.m.cap * 0.5;
      const W = g.wd(190);
      const x1 = W - g.wd(85);
      g.P([[0, top], [x1, top], [x1, mid + 55], [W, mid], [x1, mid - 55], [x1, bot], [0, bot]], { c0: "v", c1: "v", w: g.s * 0.92 });
    },
  },
  "/": { sides: ["D", "D"], draw: (g) => void g.L(0, g.m.desc, g.wd(330), g.m.asc + 20, { w: g.s * 0.92 }) },
  "\\": { sides: ["D", "D"], draw: (g) => void g.L(g.wd(330), g.m.desc, 0, g.m.asc + 20, { w: g.s * 0.92 }) },
  "|": { sides: ["S", "S"], draw: (g) => void g.V(0, g.m.desc, g.m.asc + 20) },
  "+": {
    sides: ["P", "P"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const r = g.wd(215);
      g.H(0, r * 2, c);
      g.V(r, c - r, c + r);
    },
  },
  "−": { sides: ["P", "P"], draw: (g) => void g.H(0, g.wd(430), g.m.cap * 0.42) },
  "=": {
    sides: ["P", "P"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const d = g.wd(80) + hh(g) * 0.5;
      g.H(0, g.wd(430), c + d);
      g.H(0, g.wd(430), c - d);
    },
  },
  "×": {
    sides: ["P", "P"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const r = g.wd(165);
      g.L(0, c + r, r * 2, c - r, { c0: "p", c1: "p", w: g.s * 0.92 });
      g.L(0, c - r, r * 2, c + r, { c0: "p", c1: "p", w: g.s * 0.92 });
    },
  },
  "÷": {
    sides: ["P", "P"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const r = g.wd(215);
      g.H(0, r * 2, c);
      g.dot(r, c + g.wd(140), pd(g) * 0.95);
      g.dot(r, c - g.wd(140), pd(g) * 0.95);
    },
  },
  "<": {
    sides: ["D", "D"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const W = g.wd(380);
      g.P([[W, c + g.wd(230)], [g.round ? g.s / 2 : 0, c], [W, c - g.wd(230)]], { c0: "p", c1: "p", w: g.s * 0.9 });
    },
  },
  ">": {
    sides: ["D", "D"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const W = g.wd(380);
      g.P([[0, c + g.wd(230)], [W - (g.round ? g.s / 2 : 0), c], [0, c - g.wd(230)]], { c0: "p", c1: "p", w: g.s * 0.9 });
    },
  },
  "^": {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(400);
      g.P([[0, C * 0.52], [W / 2, C - (g.round ? g.s * 0.45 : 0)], [W, C * 0.52]], { c0: "p", c1: "p", w: g.s * 0.85 });
    },
  },
  "~": {
    sides: ["P", "P"],
    draw: (g) => {
      const c = g.m.cap * 0.42;
      const r = g.wd(95);
      const ry = 62;
      const w = g.s * 0.92;
      g.A(r, c, r, ry, 0, 180, { wv: w, wh: g.round ? w : hh(g) });
      g.A(r * 3, c, r, ry, 180, 360, { wv: w, wh: g.round ? w : hh(g) });
    },
  },
  "*": {
    sides: ["P", "P"],
    draw: (g) => {
      const r = g.wd(150);
      const cy = g.m.cap - r * 0.92;
      const w = g.s * 0.84;
      for (let i = 0; i < 5; i++) {
        const rad = ((90 + i * 72) * Math.PI) / 180;
        g.L(r, cy, r + Math.cos(rad) * r, cy + Math.sin(rad) * r, { c0: "p", c1: "p", w });
      }
      g.dot(r, cy, w * 1.25);
    },
  },
  "#": {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(520);
      const sl = g.wd(45);
      const w = g.s * 0.9;
      const y0 = C * 0.04;
      const y1 = C * 0.94;
      g.L(W * 0.3 - sl, y0, W * 0.3 + sl, y1, { w });
      g.L(W * 0.7 - sl, y0, W * 0.7 + sl, y1, { w });
      g.H(0, W, C * 0.34);
      g.H(sl * 0.6, W + sl * 0.6, C * 0.64);
    },
  },
  "%": {
    sides: ["O", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(600);
      const rx = g.wd(102);
      const ry = 128;
      const w = hh(g);
      g.O(rx, C - ry - w / 2, rx, ry);
      g.O(W - rx, ry + w / 2, rx, ry);
      g.L(W - rx * 0.6, C, rx * 0.6, 0, { w: g.s * 0.85 });
    },
  },
  "&": {
    sides: ["O", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const rxT = g.wd(112);
      const ryT = 122;
      const cxT = g.wd(190);
      const cyT = C + g.m.over - w / 2 - ryT;
      const rxB = g.wd(200);
      const ryB = 196;
      const cxB = g.wd(200);
      const cyB = -g.m.over + w / 2 + ryB;
      const W = g.wd(500) + g.s * 0.3;
      g.O(cxT, cyT, rxT, ryT, { noBridge: true });
      // Leg: leaves the loop on its left side and runs to the right foot.
      const aLeg = tangentAngle(cxT, cyT, rxT, ryT, [W, 0], 140, 260);
      fromArc(g, cxT, cyT, rxT, ryT, aLeg, [W, 0], "h", g.s * 0.95);
      // Bowl: from the loop's lower right, round the bottom, up to a short right terminal.
      const aB = 118;
      const pB = g.ringPoint(cxB, cyB, rxB, ryB, aB);
      const aT = tangentAngle(cxT, cyT, rxT, ryT, pB, -100, 10);
      g.A(cxB, cyB, rxB, ryB, aB - (g.round ? 0 : 4), 352);
      fromArc(g, cxT, cyT, rxT, ryT, aT, pB, "p", g.s * 0.95);
      g.vgap(cxB - g.m.gap / 2, cyB - ryB - w * 2, cyB - ryB + w * 2);
      g.vgap(cxT - g.m.gap / 2, cyT + ryT - w * 2, cyT + ryT + w * 2);
    },
  },
  "@": {
    sides: ["O", "O"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const ri = g.wd(132);
      const riy = 142;
      const R = g.wd(370);
      const Ry = 380;
      const cx = R;
      const cy = C * 0.42;
      const thin = { wh: w * 0.9, wv: g.s * 0.86 };
      g.O(cx, cy, ri, riy, { noBridge: true });
      const xs = cx + ri;
      g.V(xs, cy - jn(g), cy + riy + w / 2);
      // Foot: half-oval from the stem to the outer ring, which then sweeps round.
      const fx = (xs + cx + R) / 2;
      g.A(fx, cy, (cx + R - xs) / 2, riy * 0.8, 180, 360, thin);
      g.A(cx, cy, R, Ry, 0, 318, thin);
      g.slit(cx - g.m.gap / 2, cy + riy - w, cx + g.m.gap / 2, cy + riy + w);
      g.slit(cx - g.m.gap / 2, cy + Ry - w, cx + g.m.gap / 2, cy + Ry + w);
    },
  },
  $: {
    sides: ["O", "O"],
    draw: (g) => {
      const cx = esS(g, g.m.cap, 1);
      const w = g.s * 0.8;
      g.V(cx, g.m.cap - 20, g.m.cap + 95, w);
      g.V(cx, -95, 20, w);
    },
  },
  "€": {
    sides: ["D", "T"],
    draw: (g) => {
      const { cy, ry } = g.ov(0, g.m.cap);
      const rx = g.wd(ry * 0.92);
      const cx = rx + g.wd(70);
      g.A(cx, cy, rx, ry, 46, 314);
      const d = g.wd(72);
      g.H(0, cx + rx * 0.3, cy + d);
      g.H(0, cx + rx * 0.22, cy - d);
      g.vgap(cx - g.m.gap / 2, cy + ry - hh(g) * 2, cy + ry + hh(g) * 2);
    },
  },
  "£": {
    sides: ["D", "T"],
    draw: (g) => {
      const C = g.m.cap;
      const w = hh(g);
      const xs = g.wd(150);
      const r = g.wd(140);
      const ry = 150;
      const cy = C + g.m.over - w / 2 - ry;
      g.A(xs + r, cy, r, ry, 18, 180, { caps: [true, false] });
      g.V(xs, g.round ? 0 : w, cy + jn(g));
      g.H(xs - g.wd(115), xs + g.wd(170), C * 0.43);
      g.Hbot(0, g.wd(430), 0);
      g.hgap(w, xs - g.s, xs + g.s);
    },
  },
  "¥": {
    sides: ["D", "D"],
    draw: (g) => {
      const C = g.m.cap;
      const W = g.wd(540) + g.s * 0.3;
      const yj = C * 0.47;
      g.P([[0, C], [W / 2, yj], [W, C]], { c0: "h", c1: "h" });
      g.V(W / 2, 0, yj + (g.round ? g.s / 2 : 0));
      g.H(W * 0.2, W * 0.8, C * 0.36);
      g.H(W * 0.2, W * 0.8, C * 0.17);
    },
  },
  "°": {
    sides: ["O", "O"],
    draw: (g) => {
      const r = g.wd(92);
      const w = g.s * 0.82;
      g.O(r, g.m.cap - r * 1.02, r, r, { wv: w, wh: g.round ? w : hh(g) * 0.82, noBridge: true });
    },
  },
  "•": { sides: ["P", "P"], draw: (g) => void g.dot(0, g.m.xh * 0.52, g.s * 2.3) },
  "·": { sides: ["P", "P"], draw: (g) => void g.dot(0, g.m.xh * 0.55, pd(g)) },
  "…": {
    sides: ["P", "P"],
    draw: (g) => {
      const d = pd(g);
      const step = d + g.wd(95);
      for (let i = 0; i < 3; i++) g.dot(i * step, d / 2 - g.m.over * 0.4, d);
    },
  },
};

export const outlineGlyphs: Record<string, GlyphDef> = { ...caps, ...digits, ...lower, ...punct };
export const DIGIT_DESIGN_WIDTH = DIGIT_W;
