/**
 * Parametric glyph construction for the DesignLike display families.
 *
 * Every glyph is described once as a stroke skeleton (stems, bars, diagonals,
 * elliptical arcs, dots) in font units with y pointing up. A family "mode"
 * decides how each stroke is drawn:
 *
 *   sans     butt ends, horizontal strokes thinner than vertical ones (contrast),
 *            mitred corners. Used by Ovra.
 *   round    monoline, every free end and corner rounded. Used by Tumla.
 *   stencil  heavy, rounds drawn as squared superellipse-like rounded rectangles,
 *            and every glyph carries stencil bridges (gaps). Used by Kestril.
 *
 * Shapes are united with paper.js boolean operations, so the outlines that end up
 * in the font have no overlapping contours.
 */
import paper from "paper";

paper.setup(new paper.Size(2000, 2000));

export type Mode = "sans" | "round" | "stencil";
/** End cuts: horizontal, vertical, perpendicular, or "j" = joined into another stroke (no round cap inset). */
export type Cut = "h" | "v" | "p" | "j";

export interface Metrics {
  mode: Mode;
  /** Vertical stroke weight. */
  stem: number;
  /** Horizontal stroke weight (thinner than stem in `sans`, equal in `round`). */
  hair: number;
  cap: number;
  xh: number;
  asc: number;
  desc: number;
  /** Overshoot of round shapes below the baseline and above cap/x-height. */
  over: number;
  /** Width multiplier applied by glyph definitions through `wd()`. */
  wide: number;
  /** Stencil bridge width. */
  gap: number;
  /** Base sidebearing for straight sides. */
  sb: number;
}

type Item = paper.PathItem;
type Pt = [number, number];

const DEG = Math.PI / 180;

function polygon(pts: Pt[]): paper.Path {
  const p = new paper.Path({ segments: pts.map(([x, y]) => new paper.Point(x, y)), closed: true, insert: false });
  return p;
}

function circle(cx: number, cy: number, r: number): paper.Path {
  return new paper.Path.Circle({ center: new paper.Point(cx, cy), radius: r, insert: false });
}

function ellipse(cx: number, cy: number, rx: number, ry: number): paper.Path {
  return new paper.Path.Ellipse({
    rectangle: new paper.Rectangle(new paper.Point(cx - rx, cy - ry), new paper.Size(rx * 2, ry * 2)),
    insert: false,
  });
}

function roundRect(cx: number, cy: number, rx: number, ry: number, r: number): paper.Path {
  const rr = Math.max(0.5, Math.min(r, rx, ry));
  return new paper.Path.Rectangle({
    rectangle: new paper.Rectangle(new paper.Point(cx - rx, cy - ry), new paper.Size(rx * 2, ry * 2)),
    radius: new paper.Size(rr, rr),
    insert: false,
  });
}

/** A wedge from the centre covering angles a0..a1 (degrees, counter-clockwise, y up). */
function wedge(cx: number, cy: number, a0: number, a1: number, R: number): paper.Path {
  const pts: Pt[] = [[cx, cy]];
  const steps = Math.max(2, Math.ceil((a1 - a0) / 20));
  for (let i = 0; i <= steps; i++) {
    const a = (a0 + ((a1 - a0) * i) / steps) * DEG;
    // Push the outline far enough that chords never cut into the ring.
    const k = R / Math.cos(((a1 - a0) / steps / 2) * DEG);
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
  }
  return polygon(pts);
}

/** Point on an ellipse centreline at polar angle a (degrees). */
export function ellipsePoint(cx: number, cy: number, rx: number, ry: number, aDeg: number): Pt {
  const a = aDeg * DEG;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const r = (rx * ry) / Math.sqrt((ry * c) ** 2 + (rx * s) ** 2);
  return [cx + r * c, cy + r * s];
}

/**
 * One closed outline around a sampled centreline: true parallel offsets at w/2 and
 * optional round caps, simplified back to smooth Beziers.
 */
function strokeOutline(pts: Pt[], w: number, capStart: boolean, capEnd: boolean): paper.Path {
  const hw = w / 2;
  const n = pts.length;
  const normal = (i: number): Pt => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [nx, ny] = normal(i);
    left.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    right.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
  }
  const cap = (c: Pt, from: Pt, sweepSign: number): Pt[] => {
    const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]);
    const out: Pt[] = [];
    for (let k = 1; k < 16; k++) {
      const a = a0 + sweepSign * (Math.PI * k) / 16;
      out.push([c[0] + Math.cos(a) * hw, c[1] + Math.sin(a) * hw]);
    }
    return out;
  };
  const ring: Pt[] = [...left];
  if (capEnd) ring.push(...cap(pts[n - 1], left[n - 1], -1));
  ring.push(...right.reverse());
  if (capStart) ring.push(...cap(pts[0], right[right.length - 1], -1));
  const path = polygon(ring);
  path.simplify(0.25);
  return path;
}

export interface LineOpts {
  c0?: Cut;
  c1?: Cut;
  w?: number;
}

export interface ArcOpts {
  /** Horizontal (left/right) stroke weight. Defaults to stem. */
  wv?: number;
  /** Top/bottom stroke weight. Defaults to hair. */
  wh?: number;
  /** Stencil only: skip the automatic top/bottom bridges of a full ring. */
  noBridge?: boolean;
  /** Draw as a true ellipse even in stencil mode (parentheses). */
  ellipse?: boolean;
  /** Round mode: which ends get a round cap (default both). */
  caps?: [boolean, boolean];
}

/**
 * Collects strokes for one glyph. All coordinates are font units, y up.
 * Stems and bars take outer extents along their length and a centreline across it.
 */
export class Glyph {
  readonly m: Metrics;
  private add: Item[] = [];
  private circles = new Set<string>();
  private sub: Item[] = [];
  private subAll: Item[] = [];

  constructor(m: Metrics) {
    this.m = m;
  }

  get s() {
    return this.m.stem;
  }
  get h() {
    return this.m.hair;
  }
  get round() {
    return this.m.mode === "round";
  }
  get stencil() {
    return this.m.mode === "stencil";
  }
  /** Scale a design width by the family width factor. */
  wd(n: number) {
    return n * this.m.wide;
  }

  /** Vertical stem centred on x, from y0 to y1 (outer extents). */
  V(x: number, y0: number, y1: number, w = this.m.stem) {
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    if (this.round) {
      this.capsule([x, lo + w / 2], [x, hi - w / 2], w);
      return this;
    }
    this.add.push(polygon([[x - w / 2, lo], [x + w / 2, lo], [x + w / 2, hi], [x - w / 2, hi]]));
    return this;
  }

  /** Horizontal bar centred on y, from x0 to x1 (outer extents). */
  H(x0: number, x1: number, y: number, w = this.round ? this.m.stem : this.m.hair) {
    const lo = Math.min(x0, x1);
    const hi = Math.max(x0, x1);
    if (this.round) {
      this.capsule([lo + w / 2, y], [hi - w / 2, y], w);
      return this;
    }
    this.add.push(polygon([[lo, y - w / 2], [hi, y - w / 2], [hi, y + w / 2], [lo, y + w / 2]]));
    return this;
  }

  /** Bar whose top edge sits on y. */
  Htop(x0: number, x1: number, y: number) {
    const w = this.round ? this.m.stem : this.m.hair;
    return this.H(x0, x1, y - w / 2, w);
  }
  /** Bar whose bottom edge sits on y. */
  Hbot(x0: number, x1: number, y: number) {
    const w = this.round ? this.m.stem : this.m.hair;
    return this.H(x0, x1, y + w / 2, w);
  }

  /**
   * A straight stroke between two centreline points. Each end is cut horizontally
   * ("h", sits on a baseline/cap line), vertically ("v") or square to the stroke ("p").
   */
  L(x0: number, y0: number, x1: number, y1: number, o: LineOpts = {}) {
    const w = o.w ?? this.m.stem;
    const c0 = o.c0 ?? "h";
    const c1 = o.c1 ?? "h";
    if (this.round) {
      const a = this.insetEnd([x0, y0], [x1, y1], c0, w);
      const b = this.insetEnd([x1, y1], [x0, y0], c1, w);
      this.capsule(a, b, w);
      return this;
    }
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const end = (px: number, py: number, cut: Cut): [Pt, Pt] => {
      const hw = w / 2;
      if (cut === "h" && Math.abs(dy) > 1e-6) {
        // Offset along the horizontal so the perpendicular thickness stays w.
        const k = hw / Math.abs(ny === 0 ? 1 : Math.sin(Math.atan2(Math.abs(dy), Math.abs(dx))));
        return [[px - k, py], [px + k, py]];
      }
      if (cut === "v" && Math.abs(dx) > 1e-6) {
        const k = hw / Math.abs(Math.cos(Math.atan2(Math.abs(dy), Math.abs(dx))));
        return [[px, py - k], [px, py + k]];
      }
      return [[px + nx * hw, py + ny * hw], [px - nx * hw, py - ny * hw]];
    };
    const [a1, a2] = end(x0, y0, c0);
    const [b1, b2] = end(x1, y1, c1);
    // Order points to form a simple quad: match sides by the stroke normal.
    const side = (p: Pt, ox: number, oy: number) => (p[0] - ox) * nx + (p[1] - oy) * ny;
    const [aL, aR] = side(a1, x0, y0) >= side(a2, x0, y0) ? [a1, a2] : [a2, a1];
    const [bL, bR] = side(b1, x1, y1) >= side(b2, x1, y1) ? [b1, b2] : [b2, b1];
    this.add.push(polygon([aL, bL, bR, aR]));
    return this;
  }

  /**
   * Open or closed polyline with proper joins: mitred in sans/stencil, round in round.
   * Ends are cut as given (first/last).
   */
  P(pts: Pt[], o: LineOpts & { closed?: boolean } = {}) {
    const w = o.w ?? this.m.stem;
    const n = pts.length;
    const segs = o.closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const c0: Cut = !o.closed && i === 0 ? (o.c0 ?? "p") : "p";
      const c1: Cut = !o.closed && i === segs - 1 ? (o.c1 ?? "p") : "p";
      if (this.round) {
        // Inner joints are covered by circles: only the outer ends get insets.
        const aa = !o.closed && i === 0 ? this.insetEnd(a, b, c0, w) : a;
        const bb = !o.closed && i === segs - 1 ? this.insetEnd(b, a, c1, w) : b;
        this.capsule(aa, bb, w);
      } else {
        this.L(a[0], a[1], b[0], b[1], { c0, c1, w });
      }
    }
    if (!this.round) {
      const joints = o.closed ? n : n - 2;
      for (let j = 0; j < joints; j++) {
        const i = o.closed ? j : j + 1;
        this.miter(pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], w);
      }
    }
    return this;
  }

  private miter(a: Pt, v: Pt, b: Pt, w: number) {
    const u1 = norm([v[0] - a[0], v[1] - a[1]]);
    const u2 = norm([b[0] - v[0], b[1] - v[1]]);
    const cross = u1[0] * u2[1] - u1[1] * u2[0];
    if (Math.abs(cross) < 1e-4) return;
    // Outer side is opposite to the turn direction.
    const sgn = cross > 0 ? -1 : 1;
    const n1: Pt = [-u1[1] * sgn, u1[0] * sgn];
    const n2: Pt = [-u2[1] * sgn, u2[0] * sgn];
    const hw = w / 2;
    const p1: Pt = [v[0] + n1[0] * hw, v[1] + n1[1] * hw];
    const p2: Pt = [v[0] + n2[0] * hw, v[1] + n2[1] * hw];
    // Intersection of the two offset lines = miter tip, limited to 3x stroke.
    const den = u1[0] * u2[1] - u1[1] * u2[0];
    const t = ((p2[0] - p1[0]) * u2[1] - (p2[1] - p1[1]) * u2[0]) / den;
    let tip: Pt = [p1[0] + u1[0] * t, p1[1] + u1[1] * t];
    const tipLen = Math.hypot(tip[0] - v[0], tip[1] - v[1]);
    if (tipLen > w * 3) tip = [v[0] + ((tip[0] - v[0]) / tipLen) * w * 3, v[1] + ((tip[1] - v[1]) / tipLen) * w * 3];
    this.add.push(polygon([v, p1, tip, p2]));
  }

  private insetEnd(p: Pt, toward: Pt, cut: Cut, w: number): Pt {
    if (cut === "j") return p;
    const dx = toward[0] - p[0];
    const dy = toward[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    let t = w / 2;
    if (cut === "h" && Math.abs(dy) > 1e-6) t = (w / 2) * (len / Math.abs(dy));
    if (cut === "v" && Math.abs(dx) > 1e-6) t = (w / 2) * (len / Math.abs(dx));
    t = Math.min(t, len / 2);
    return [p[0] + (dx / len) * t, p[1] + (dy / len) * t];
  }

  /** Adds a round cap unless an identical one exists (coincident circles upset boolean ops). */
  private cap(x: number, y: number, r: number) {
    const key = `${Math.round(x)}:${Math.round(y)}:${Math.round(r)}`;
    if (this.circles.has(key)) return;
    this.circles.add(key);
    // A hair of jitter keeps near-coincident caps from producing slivers.
    this.add.push(circle(x, y, r));
  }

  private capsule(a: Pt, b: Pt, w: number) {
    // Two round caps on the same centre confuse the boolean union: nudge a repeated end inward.
    const used = (p: Pt) => this.circles.has(`${Math.round(p[0])}:${Math.round(p[1])}:${Math.round(w / 2)}`);
    const mark = (p: Pt) => this.circles.add(`${Math.round(p[0])}:${Math.round(p[1])}:${Math.round(w / 2)}`);
    const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ex = (b[0] - a[0]) / l0;
    const ey = (b[1] - a[1]) / l0;
    if (used(a) && l0 > 8) a = [a[0] + ex * 3, a[1] + ey * 3];
    if (used(b) && l0 > 8) b = [b[0] - ex * 3, b[1] - ey * 3];
    mark(a);
    mark(b);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) {
      this.cap(a[0], a[1], w / 2);
      return;
    }
    const ux = (b[0] - a[0]) / len;
    const uy = (b[1] - a[1]) / len;
    const hw = w / 2;
    const nx = -uy * hw;
    const ny = ux * hw;
    const P = (x: number, y: number) => new paper.Point(x, y);
    const path = new paper.Path({ insert: false });
    path.moveTo(P(a[0] + nx, a[1] + ny));
    path.lineTo(P(b[0] + nx, b[1] + ny));
    path.arcTo(P(b[0] + ux * hw, b[1] + uy * hw), P(b[0] - nx, b[1] - ny));
    path.lineTo(P(a[0] - nx, a[1] - ny));
    path.arcTo(P(a[0] - ux * hw, a[1] - uy * hw), P(a[0] + nx, a[1] + ny));
    path.closePath();
    this.add.push(path);
  }

  private ringShapes(cx: number, cy: number, rx: number, ry: number, wv: number, wh: number, forceEllipse = false) {
    const ox = rx + wv / 2;
    const oy = ry + wh / 2;
    const ix = Math.max(4, rx - wv / 2);
    const iy = Math.max(4, ry - wh / 2);
    if (this.stencil && !forceEllipse) {
      const R = Math.min(ox, oy) * 0.62;
      const outer = roundRect(cx, cy, ox, oy, R);
      const inner = roundRect(cx, cy, ix, iy, Math.max(R - Math.min(wv, wh) * 1.05, Math.min(ix, iy) * 0.3));
      return { outer, inner };
    }
    return { outer: ellipse(cx, cy, ox, oy), inner: ellipse(cx, cy, ix, iy) };
  }

  /** Full ring around a centreline ellipse. */
  O(cx: number, cy: number, rx: number, ry: number, o: ArcOpts = {}) {
    const wv = o.wv ?? this.m.stem;
    const wh = o.wh ?? (this.round ? this.m.stem : this.m.hair);
    const { outer, inner } = this.ringShapes(cx, cy, rx, ry, wv, wh);
    this.add.push(outer.subtract(inner, { insert: false }));
    if (this.stencil && !o.noBridge) {
      const g = this.m.gap;
      this.slit(cx - g / 2, cy + ry - wh, cx + g / 2, cy + ry + wh);
      this.slit(cx - g / 2, cy - ry - wh, cx + g / 2, cy - ry + wh);
    }
    return this;
  }

  /** Partial ring from a0 to a1 degrees, counter-clockwise, y up (0 = right, 90 = top). */
  A(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, o: ArcOpts = {}) {
    const wv = o.wv ?? this.m.stem;
    const wh = o.wh ?? (this.round ? this.m.stem : this.m.hair);
    while (a1 <= a0) a1 += 360;
    if (this.round) {
      const caps = o.caps ?? [true, true];
      const steps = Math.max(8, Math.ceil((a1 - a0) / 2));
      const pts: Pt[] = [];
      for (let i = 0; i <= steps; i++) pts.push(ellipsePoint(cx, cy, rx, ry, a0 + ((a1 - a0) * i) / steps));
      this.add.push(strokeOutline(pts, (wv + wh) / 2, caps[0], caps[1]));
      return this;
    }
    const { outer, inner } = this.ringShapes(cx, cy, rx, ry, wv, wh, o.ellipse);
    const ring = outer.subtract(inner, { insert: false });
    const R = Math.max(rx, ry) * 2 + Math.max(wv, wh) * 2;
    this.add.push(ring.intersect(wedge(cx, cy, a0, a1, R), { insert: false }));
    if (this.round) {
      const w = (wv + wh) / 2;
      const caps = o.caps ?? [true, true];
      [a0, a1].forEach((a, i) => {
        if (!caps[i]) return;
        const [px, py] = ellipsePoint(cx, cy, rx, ry, a);
        this.cap(px, py, w / 2);
      });
    }
    return this;
  }

  /**
   * Point on a ring's centreline at angle a, following the family's ring shape
   * (ellipse, or rounded rectangle in stencil mode).
   */
  ringPoint(cx: number, cy: number, rx: number, ry: number, aDeg: number): Pt {
    if (!this.stencil) return ellipsePoint(cx, cy, rx, ry, aDeg);
    const wv = this.m.stem;
    const wh = this.m.hair;
    const R = Math.min(rx + wv / 2, ry + wh / 2) * 0.62;
    const rc = Math.max(1, R - Math.min(wv, wh) / 2);
    const a = (aDeg * Math.PI) / 180;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    // Binary search along the ray for the rounded-rectangle boundary.
    const inside = (x: number, y: number) => {
      const qx = Math.abs(x) - (rx - rc);
      const qy = Math.abs(y) - (ry - rc);
      if (qx <= 0 || qy <= 0) return Math.abs(x) <= rx && Math.abs(y) <= ry;
      return qx * qx + qy * qy <= rc * rc;
    };
    let lo = 0;
    let hi = Math.hypot(rx, ry) + 10;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (inside(dx * mid, dy * mid)) lo = mid;
      else hi = mid;
    }
    return [cx + dx * lo, cy + dy * lo];
  }

  /** Horizontal bar centred on y, clipped to the outer contour of a ring (the bar of e). */
  barIn(cx: number, cy: number, rx: number, ry: number, y: number, w: number, x1?: number) {
    const wv = this.m.stem;
    const wh = this.round ? this.m.stem : this.m.hair;
    const { outer } = this.ringShapes(cx, cy, rx, ry, wv, wh);
    const right = x1 ?? cx + rx + wv;
    const rect = polygon([[cx - rx - wv, y - w / 2], [right, y - w / 2], [right, y + w / 2], [cx - rx - wv, y + w / 2]]);
    this.add.push(rect.intersect(outer, { insert: false }));
    return this;
  }

  /** Round shape between a baseline-like line and a top line, with overshoot. */
  oval(cx: number, yb: number, yt: number, rx: number, o: ArcOpts = {}) {
    const { cy, ry } = this.ov(yb, yt, o.wh);
    return this.O(cx, cy, rx, ry, o);
  }
  /** Centre and centreline y-radius for a round shape from yb to yt including overshoot. */
  ov(yb: number, yt: number, wh?: number) {
    const w = wh ?? (this.round ? this.m.stem : this.m.hair);
    const top = yt + this.m.over - w / 2;
    const bot = yb - this.m.over + w / 2;
    return { cy: (top + bot) / 2, ry: (top - bot) / 2 };
  }

  /** Dot (i, j, punctuation). Circles in sans/round, squares in stencil. */
  dot(cx: number, cy: number, d = this.m.stem * 1.18) {
    if (this.stencil) {
      this.add.push(polygon([[cx - d / 2, cy - d / 2], [cx + d / 2, cy - d / 2], [cx + d / 2, cy + d / 2], [cx - d / 2, cy + d / 2]]));
    } else {
      this.add.push(circle(cx, cy, d / 2));
    }
    return this;
  }

  /**
   * Cubic Bezier stroke of constant weight (S spines). Ends are cut square to the
   * curve; in round mode they get round caps.
   */
  C(p0: Pt, p1: Pt, p2: Pt, p3: Pt, w = this.m.stem) {
    const N = 48;
    const left: Pt[] = [];
    const right: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const mt = 1 - t;
      const x = mt ** 3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t ** 3 * p3[0];
      const y = mt ** 3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t ** 3 * p3[1];
      const dx = 3 * mt * mt * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
      const dy = 3 * mt * mt * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
      const l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * (w / 2);
      const ny = (dx / l) * (w / 2);
      left.push([x + nx, y + ny]);
      right.push([x - nx, y - ny]);
    }
    const poly = polygon([...left, ...right.reverse()]);
    poly.simplify(0.4);
    this.add.push(poly);
    if (this.round) {
      this.cap(p0[0], p0[1], w / 2);
      this.cap(p3[0], p3[1], w / 2);
    }
    return this;
  }

  /** Smooths a joint where a straight stroke leaves a curve (sans only). */
  joint(x: number, y: number, d: number) {
    if (this.m.mode === "sans") this.add.push(circle(x, y, d / 2));
    return this;
  }

  /** Filled polygon, drawn the same in every mode. */
  poly(pts: Pt[]) {
    this.add.push(polygon(pts));
    return this;
  }

  /** Stencil bridge: a rectangle removed only in stencil mode. */
  slit(x0: number, y0: number, x1: number, y1: number) {
    if (this.stencil) this.sub.push(polygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]));
    return this;
  }
  /** Vertical stencil gap of the family's gap width, starting at x. */
  vgap(x: number, y0 = -400, y1 = 1200) {
    return this.slit(x, y0, x + this.m.gap, y1);
  }
  /** Horizontal stencil gap of the family's gap width, starting at y. */
  hgap(y: number, x0 = -400, x1 = 1600) {
    return this.slit(x0, y, x1, y + this.m.gap);
  }
  /** Material removed in every mode (ink traps, counters). */
  cutout(pts: Pt[]) {
    this.subAll.push(polygon(pts));
    return this;
  }

  /** Union of all strokes minus cut-outs. */
  build(): paper.PathItem | null {
    if (this.add.length === 0) return null;
    let acc: paper.PathItem = this.add[0];
    for (let i = 1; i < this.add.length; i++) acc = acc.unite(this.add[i], { insert: false });
    for (const s of [...this.subAll, ...this.sub]) acc = acc.subtract(s, { insert: false });
    return acc;
  }
}

function norm(v: Pt): Pt {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
}

export { paper };
export type { Pt };
