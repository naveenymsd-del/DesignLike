"use client";

import type { PreviewProps } from "../../../preview-registry";
import { spec } from "../entries/field-notebook";
import { DashFrame } from "./_frame";

const STYLES = spec.styles;

// <engine> Generated from entries/field-notebook.ts (engine + shared kit): edit it there, then re-sync.
export interface DashOptions {
  /** Accent colour (#rgb or #rrggbb). */
  accent: string;
  density: "comfortable" | "compact";
  theme: "dark" | "light";
  /** Shown in the header. Everything else on screen is generated sample data. */
  company: string;
  /** Turn off to render a calm, still dashboard (prefers-reduced-motion does this too). */
  animate: boolean;
  /** Thumbnail mode: runs a slow self-demo of the hover states. */
  demo?: boolean;
}
type Frame = (time: number, dt: number) => void;

/* ---------------------------------------------------------------- shared helpers */

/** Seeded PRNG (mulberry32): the same seed always gives the same sample data. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a string hash, used to seed data from a name. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
}

function pct(v: number, digits: number = 1): string {
  return (v * 100).toFixed(digits) + "%";
}

/** A per-mount id prefix, so SVG gradient and pattern ids never clash between two dashboards on one page. */
function uid(prefix: string): string {
  return prefix + Math.random().toString(36).slice(2, 8);
}

function q(root: ParentNode, sel: string): HTMLElement {
  return root.querySelector(sel) as HTMLElement;
}

function qa(root: ParentNode, sel: string): HTMLElement[] {
  return Array.from(root.querySelectorAll(sel)) as HTMLElement[];
}

/** Adds the stylesheet once per page. */
function injectStyles(id: string, css: string) {
  if (document.getElementById(id)) return;
  const el = document.createElement("style");
  el.id = id;
  el.textContent = css;
  document.head.appendChild(el);
}

/** Layout size of an element in CSS pixels, ignoring any CSS transform on an ancestor. */
function size(el: HTMLElement): [number, number] {
  return [Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)];
}

/** Ratio between on-screen pixels and layout pixels (below 1 inside a scaled thumbnail). */
function scaleOf(el: HTMLElement): number {
  return el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1;
}

/**
 * Calls frame(time, dt) on requestAnimationFrame while `root` is on screen and the
 * tab is visible. Draws a single still frame when `run` is false.
 */
function startTicker(root: HTMLElement, run: boolean, frame: Frame): () => void {
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  let stopped = false;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (stopped || !run || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  frame(0, 0);
  play();
  return () => {
    stopped = true;
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/**
 * Shows the shared tooltip `tip` (absolutely positioned in `host`) next to a point
 * given in layout pixels relative to `anchor`. Works inside scaled thumbnails.
 */
function showTip(host: HTMLElement, tip: HTMLElement, anchor: HTMLElement, x: number, y: number, html: string) {
  const s = scaleOf(host);
  const hr = host.getBoundingClientRect();
  const ar = anchor.getBoundingClientRect();
  const px = (ar.left - hr.left) / s + x;
  const py = (ar.top - hr.top) / s + y;
  tip.innerHTML = html;
  tip.hidden = false;
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  const left = Math.max(8, Math.min(host.clientWidth - tw - 8, px + 14));
  const top = py - th - 14 < 8 ? py + 18 : py - th - 14;
  tip.style.transform = "translate(" + Math.round(left) + "px," + Math.round(top) + "px)";
}

function hideTip(tip: HTMLElement) {
  tip.hidden = true;
}

/**
 * Makes a chart scrubbable: pointer position or arrow keys pick index 0..count()-1.
 * `pick` maps a 0..1 horizontal fraction of the element to an index.
 * `at(i, fromKeyboard)` shows the readout; `off()` hides it.
 */
function scrub(
  el: HTMLElement,
  count: () => number,
  pick: (fx: number, fy: number) => number,
  at: (i: number, fromKeyboard: boolean) => void,
  off: () => void,
) {
  let cur = -1;
  el.tabIndex = 0;
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const i = Math.max(0, Math.min(count() - 1, pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)));
    if (i !== cur) {
      cur = i;
      at(i, false);
    }
  });
  el.addEventListener("pointerleave", () => {
    if (document.activeElement !== el) {
      cur = -1;
      off();
    }
  });
  el.addEventListener("focus", () => {
    if (cur < 0 || cur > count() - 1) cur = count() - 1;
    at(cur, true);
  });
  el.addEventListener("blur", () => {
    cur = -1;
    off();
  });
  el.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : 0;
    if (step || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const n = count();
      cur = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.max(0, Math.min(n - 1, cur + step));
      at(cur, true);
    } else if (e.key === "Escape") {
      off();
    }
  });
}

/** Polite screen-reader announcement through the dashboard's live region. */
function announce(root: HTMLElement, text: string) {
  const live = root.querySelector("[data-live]");
  if (live) live.textContent = text;
}

/** Smooth SVG path through points (monotone-ish Catmull-Rom). */
function smooth(pts: number[][]): string {
  if (!pts.length) return "";
  let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += "C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
  }
  return d;
}

/** Calls `fn` (at most once per frame) whenever `el` changes size. */
function onResize(el: HTMLElement, fn: () => void): () => void {
  let raf = 0;
  let first = true;
  const ro = new ResizeObserver(() => {
    if (first) {
      first = false;
      return;
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fn);
  });
  ro.observe(el);
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}

/* ---------------------------------------------------------------- dashboard */

/** Field notebook: a sales CRM kept on graph paper. All deals and figures are sample data. */
function mountFieldNotebook(root: HTMLElement, o: DashOptions): () => void {
  injectStyles("dl-field-notebook", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const pencilId = uid("fn-pencil-");
  const hatchId = uid("fn-hatch-");

  /* ------------------------------------------------ sample data */
  const REPS = [["Ana Ortiz", "AO"], ["Ben Okafor", "BO"], ["Cleo Park", "CP"], ["Dev Sharma", "DS"]];
  const STAGES = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"];
  const TAPES = ["#f2a9a0", "#a9d8b8", "#9fc6ec", "#f5d77e", "#c8b6e8"];
  const RANGES = [
    { label: "Month", days: 31, n: 30, unit: "Day", target: 120000 },
    { label: "Quarter", days: 92, n: 13, unit: "Week", target: 360000 },
    { label: "Year", days: 365, n: 12, unit: "Month", target: 1440000 },
  ];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NAMES = ["Birch & Bramble", "Okto Labs", "Harbor Mint", "Quill Supply", "Fernway", "Cobalt Pantry", "Northgate Tools", "Lumen Dairy", "Pinecone Bikes", "Marlow Print", "Tidewell", "Sable Coffee", "Kettle Works", "Ridgeline Ski", "Orchard Health", "Wren Studio", "Brightloom", "Atlas Feed", "Cedar & Salt", "Moss Mobility", "Juniper Vet", "Halden Glass", "Foxglove Tea", "Oxbow Rail"];
  const r0 = rng(seed);
  const deals = NAMES.map((name, i) => ({
    id: i,
    name,
    value: Math.round(4 + Math.pow(r0(), 1.6) * 52) * 1000,
    rep: Math.floor(r0() * REPS.length),
    stage: [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4][Math.floor(r0() * 12)],
    closeIn: Math.round(5 + Math.pow(r0(), 1.4) * 330),
    age: Math.round(1 + r0() * 38),
    rot: (r0() - 0.5) * 3.6,
    trot: (r0() - 0.5) * 9,
  }));
  const state = { range: 1, rep: -1, hoverLine: -1, hoverBar: -1, drawn: false };

  function inScope(d: (typeof deals)[number]): boolean {
    return d.closeIn <= RANGES[state.range].days && (state.rep < 0 || d.rep === state.rep);
  }
  function repWeight(i: number): number {
    return [0.31, 0.24, 0.27, 0.18][i];
  }
  /** Closed bookings already in the books before the deals on the board, per period, cumulative. */
  function bookings(): number[] {
    const rg = RANGES[state.range];
    const r = rng(seed + state.range * 97 + (state.rep + 1) * 13);
    const share = state.rep < 0 ? 1 : repWeight(state.rep);
    const per = (rg.target / rg.n) * share;
    const out: number[] = [];
    let acc = 0;
    for (let i = 0; i < rg.n; i++) {
      acc += per * (0.55 + r() * 0.75 + (i > rg.n * 0.6 ? 0.18 : 0));
      out.push(acc);
    }
    const wonOnBoard = deals.filter((d) => inScope(d) && d.stage === 4).reduce((a, d) => a + d.value, 0);
    out[out.length - 1] += wonOnBoard * 0.35;
    return out;
  }
  function target(): number {
    return RANGES[state.range].target * (state.rep < 0 ? 1 : repWeight(state.rep));
  }
  function periodLabel(i: number): string {
    const rg = RANGES[state.range];
    return rg.unit === "Month" ? MONTHS[i] : rg.unit + " " + (i + 1);
  }
  function money(v: number): string {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
    if (v >= 1000) return "$" + (v / 1000).toFixed(v < 1e4 ? 1 : 0) + "k";
    return "$" + Math.round(v);
  }

  /* ------------------------------------------------ shell */
  const NAV = [["kpis", "Summary"], ["line", "Forecast"], ["bars", "Reps"], ["board", "Pipeline"]];
  root.innerHTML =
    '<div class="fn-host"><div class="fn" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="' + pencilId + '"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.8"/></filter>' +
    '<pattern id="' + hatchId + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="' + o.accent + '" stroke-width="2.2"/></pattern></defs></svg>' +
    '<div class="fn-page"><div class="fn-coil" aria-hidden="true"></div>' +
    '<nav class="fn-tabs" aria-label="Notebook sections">' + NAV.map((n, i) => '<button type="button" class="fn-tab" data-goto="' + n[0] + '"' + (i === 3 ? ' aria-current="true"' : "") + ">" + n[1] + "</button>").join("") + "</nav>" +
    '<header class="fn-head"><div><h1>' + esc(o.company) + '</h1><p>Sales field notes, sample deals and figures</p>' +
    '<div class="fn-reps" role="group" aria-label="Filter by rep"><span>Rep:</span>' + [["All", ""]].concat(REPS).map((r, i) => '<button type="button" class="fn-rep" data-rep="' + (i - 1) + '" aria-pressed="' + (i === 0) + '"><i aria-hidden="true"></i>' + r[0].split(" ")[0] + "</button>").join("") + "</div></div>" +
    '<div class="fn-ranges" role="group" aria-label="Date range"><span>Closing this</span>' + RANGES.map((r, i) => '<button type="button" class="fn-range" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 4C30 1 4 8 5 21s30 17 55 15 38-7 36-18S70 1 38 6"/></svg></button>').join("") + "</div></header>" +
    '<section class="fn-kpis" data-panel="kpis" aria-label="Summary" data-kpis></section>' +
    '<div class="fn-charts"><section data-panel="line"><h2 class="fn-h2">Bookings vs target</h2><span class="fn-sub" data-line-sub></span><span class="fn-legend"><span><i></i>Booked</span><span><i class="t"></i>Target</span></span><div class="fn-plot" data-line role="img"></div></section>' +
    '<section data-panel="bars"><h2 class="fn-h2">Won by rep</h2><span class="fn-sub" data-bars-sub></span><div class="fn-plot" data-bars role="img"></div></section></div>' +
    '<section data-panel="board"><div class="fn-board-head"><h2 class="fn-h2">Pipeline</h2><span class="fn-sub">drag a card to another stage, or focus it and press the left or right arrow</span></div><div class="fn-board" data-board></div></section>' +
    '<p class="fn-foot">Sample data. Every company here is fictional.</p></div>' +
    '<div class="fn-tip" role="tooltip" hidden></div><div class="fn-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".fn");
  const tip = q(root, ".fn-tip");
  const lineEl = q(root, "[data-line]");
  const barsEl = q(root, "[data-bars]");
  const board = q(root, "[data-board]");

  /** A slightly wobbly pencil version of a polyline (seeded, so it never jitters between renders). */
  function rough(pts: number[][], s: number): number[][] {
    const r = rng(s);
    return pts.map((p) => [p[0] + (r() - 0.5) * 1.2, p[1] + (r() - 0.5) * 1.6]);
  }

  /* ------------------------------------------------ KPIs */
  function renderKpis() {
    const scope = deals.filter(inScope);
    const open = scope.filter((d) => d.stage < 4);
    const won = scope.filter((d) => d.stage === 4);
    const booked = bookings();
    const rr = rng(seed + state.range * 5 + state.rep * 7);
    const closedWon = won.length + Math.round((3 + rr() * 6) * (state.rep < 0 ? 2 : 1) * (state.range + 1));
    const lostN = Math.round((2 + rr() * 5) * (state.rep < 0 ? 2 : 1) * (state.range + 1));
    const winRate = closedWon / (closedWon + lostN);
    const avg = scope.length ? scope.reduce((a, d) => a + d.value, 0) / scope.length : 0;
    const t = target();
    const items = [
      ["Open pipeline", money(open.reduce((a, d) => a + d.value, 0)), open.length + " deals"],
      ["Booked so far", money(booked[booked.length - 1]), pct(booked[booked.length - 1] / t, 0) + " of target"],
      ["Win rate", pct(winRate, 0), closedWon + " won, " + lostN + " lost"],
      ["Average deal", money(avg), "across " + scope.length],
    ];
    q(root, "[data-kpis]").innerHTML = items.map((k) => '<div class="fn-kpi"><small>' + k[0] + "</small><b>" + k[1] + "</b><em>" + k[2] + "</em></div>").join("");
  }

  /* ------------------------------------------------ bookings line */
  let lineGeom: { w: number; h: number; pts: number[][] } = { w: 1, h: 1, pts: [] };
  function renderLine(animate: boolean) {
    const data = bookings();
    const t = target();
    const [w, h] = size(lineEl);
    const x0 = 46;
    const max = Math.max(t, data[data.length - 1]) * 1.12;
    const X = (i: number) => x0 + (i / (data.length - 1)) * (w - x0 - 70);
    const Y = (v: number) => h - 24 - (v / max) * (h - 34);
    const pts = data.map((v, i) => [X(i), Y(v)]);
    lineGeom = { w, h, pts };
    const cls = animate && !still ? " fn-draw" : "";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><g filter="url(#' + pencilId + ')">';
    s += '<path class="fn-axl" d="M' + x0 + " 6V" + (h - 24) + "H" + (w - 60) + '"/>';
    for (let k = 1; k <= 3; k++) {
      const v = (max / 3.3) * k;
      s += '<path class="fn-axl" style="opacity:.25" d="M' + (x0 - 4) + " " + Y(v) + "H" + (x0 + 6) + '"/><text class="fn-ax" x="' + (x0 - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + money(v) + "</text>";
    }
    const tp = [[X(0), Y(0)], [X(data.length - 1), Y(t)]];
    s += '<path class="fn-target' + cls + '" pathLength="1" d="M' + tp[0][0] + " " + tp[0][1] + "L" + tp[1][0] + " " + tp[1][1] + '"/>';
    const rp = rough(pts, seed + state.range);
    s += '<path class="fn-line' + cls + '" pathLength="1" d="' + smooth(rp) + '"/><path class="fn-line2' + cls + '" pathLength="1" d="' + smooth(rough(pts, seed + 5)) + '" transform="translate(0.8 1.2)"/>';
    const step = Math.max(1, Math.round(data.length / 6));
    for (let i = 0; i < data.length; i += step) s += '<text class="fn-ax" x="' + X(i) + '" y="' + (h - 6) + '" text-anchor="middle">' + periodLabel(i) + "</text>";
    s += "</g>";
    const last = pts[pts.length - 1];
    const gap = data[data.length - 1] - t;
    const note = gap >= 0 ? money(gap) + " ahead!" : money(-gap) + " to go";
    s += '<path class="fn-arrow" d="M' + (last[0] + 30) + " " + (last[1] + (gap >= 0 ? -24 : 26)) + "Q" + (last[0] + 14) + " " + (last[1] + (gap >= 0 ? -18 : 20)) + " " + (last[0] + 6) + " " + (last[1] + (gap >= 0 ? -6 : 6)) + '"/>';
    s += '<text class="fn-note" x="' + (last[0] - 16) + '" y="' + (last[1] + (gap >= 0 ? -30 : 44)) + '">' + note + "</text>";
    s += '<circle class="fn-pt" cx="' + last[0] + '" cy="' + last[1] + '" r="4"/>';
    if (state.hoverLine >= 0) {
      const p = pts[state.hoverLine];
      s += '<line class="fn-cur" x1="' + p[0] + '" x2="' + p[0] + '" y1="6" y2="' + (h - 24) + '"/><circle class="fn-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>';
    }
    lineEl.innerHTML = s + "</svg>";
    lineEl.setAttribute("aria-label", "Cumulative bookings against target this " + RANGES[state.range].label.toLowerCase() + ": " + money(data[data.length - 1]) + " booked of " + money(t) + ". Arrow keys read each " + RANGES[state.range].unit.toLowerCase() + ".");
    q(root, "[data-line-sub]").textContent = "this " + RANGES[state.range].label.toLowerCase() + (state.rep >= 0 ? ", " + REPS[state.rep][0].split(" ")[0] : "");
  }
  function lineTip(i: number, kb: boolean) {
    state.hoverLine = i;
    renderLine(false);
    const data = bookings();
    const tv = (target() * (i + 1)) / data.length;
    const p = lineGeom.pts[i];
    showTip(host, tip, lineEl, p[0], p[1], "<strong>" + periodLabel(i) + "</strong><div><span>Booked</span><b>" + money(data[i]) + "</b></div><div><span>Target</span><b>" + money(tv) + "</b></div>");
    if (kb) announce(host, periodLabel(i) + ", booked " + money(data[i]) + ", target " + money(tv));
  }
  scrub(lineEl, () => RANGES[state.range].n, (fx) => Math.round(((fx * lineGeom.w - 46) / (lineGeom.w - 116)) * (RANGES[state.range].n - 1)), lineTip, () => {
    state.hoverLine = -1;
    hideTip(tip);
    renderLine(false);
  });

  /* ------------------------------------------------ won by rep */
  function repWon(): number[] {
    const r = rng(seed + state.range * 31);
    const rg = RANGES[state.range];
    return REPS.map((_, i) => rg.target * repWeight(i) * (0.62 + r() * 0.35) + deals.filter((d) => d.rep === i && d.stage === 4 && d.closeIn <= rg.days).reduce((a, d) => a + d.value, 0));
  }
  let barGeom = { w: 1, h: 1, bw: 1 };
  function renderBars(animate: boolean) {
    const vals = repWon();
    const [w, h] = size(barsEl);
    const max = Math.max(...vals) * 1.2;
    const bw = (w - 20) / vals.length;
    barGeom = { w, h, bw };
    const cls = animate && !still ? " fn-draw" : "";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><g filter="url(#' + pencilId + ')"><path class="fn-axl" d="M10 ' + (h - 26) + "H" + (w - 6) + '"/>';
    vals.forEach((v, i) => {
      const bh = (v / max) * (h - 50);
      const x = 10 + i * bw + bw * 0.22;
      const y = h - 26 - bh;
      const bwid = bw * 0.56;
      const dim = (state.rep >= 0 && state.rep !== i) || (state.hoverBar >= 0 && state.hoverBar !== i);
      const r = rng(seed + i * 3);
      const j = () => (r() - 0.5) * 2.4;
      const d = "M" + (x + j()) + " " + (h - 26) + "L" + (x + j()) + " " + (y + j()) + "L" + (x + bwid + j()) + " " + (y + j()) + "L" + (x + bwid + j()) + " " + (h - 26);
      s += '<path class="fn-bar' + (dim ? " is-dim" : "") + cls + '" pathLength="1" d="' + d + '" fill="url(#' + hatchId + ')"/>';
      s += '<text class="fn-val" x="' + (x + bwid / 2) + '" y="' + (y - 8) + '" text-anchor="middle"' + (dim ? ' opacity=".4"' : "") + ">" + money(v) + "</text>";
      s += '<text class="fn-ax" x="' + (x + bwid / 2) + '" y="' + (h - 7) + '" text-anchor="middle">' + REPS[i][0].split(" ")[0] + "</text>";
    });
    barsEl.innerHTML = s + "</g></svg>";
    barsEl.setAttribute("aria-label", "Won revenue by rep this " + RANGES[state.range].label.toLowerCase() + ": " + REPS.map((r, i) => r[0] + " " + money(vals[i])).join(", ") + ".");
    q(root, "[data-bars-sub]").textContent = "this " + RANGES[state.range].label.toLowerCase();
  }
  function barTip(i: number, kb: boolean) {
    state.hoverBar = i;
    renderBars(false);
    const vals = repWon();
    const share = vals[i] / vals.reduce((a, b) => a + b, 0);
    const deals_ = deals.filter((d) => d.rep === i && d.stage < 4 && d.closeIn <= RANGES[state.range].days).length;
    showTip(host, tip, barsEl, 10 + (i + 0.5) * barGeom.bw, barGeom.h - 26 - (vals[i] / (Math.max(...vals) * 1.2)) * (barGeom.h - 50),
      "<strong>" + REPS[i][0] + "</strong><div><span>Won</span><b>" + money(vals[i]) + "</b></div><div><span>Share</span><b>" + pct(share, 0) + "</b></div><div><span>Open deals</span><b>" + deals_ + "</b></div>");
    if (kb) announce(host, REPS[i][0] + ", won " + money(vals[i]) + ", " + pct(share, 0) + " of the team");
  }
  scrub(barsEl, () => REPS.length, (fx) => Math.floor(((fx * barGeom.w - 10) / (barGeom.w - 20)) * REPS.length), barTip, () => {
    state.hoverBar = -1;
    hideTip(tip);
    renderBars(false);
  });

  /* ------------------------------------------------ pipeline board */
  let dropped = -1;
  function renderBoard() {
    board.innerHTML = STAGES.map((st, si) => {
      const list = deals.filter((d) => d.stage === si && inScope(d)).sort((a, b) => b.value - a.value);
      const total = list.reduce((a, d) => a + d.value, 0);
      const cards = list.slice(0, 4).map((d) =>
        '<button type="button" class="fn-card' + (d.id === dropped ? " is-dropped" : "") + '" data-deal="' + d.id + '" style="--rot:' + d.rot.toFixed(2) + "deg;--trot:" + d.trot.toFixed(1) + "deg;--tape:" + TAPES[si] + '" aria-label="' + esc(d.name) + ", " + money(d.value) + ", " + REPS[d.rep][0] + ", " + st + '. Left and right arrows move it between stages."><i class="fn-tape" aria-hidden="true"></i><b>' + esc(d.name) + '</b><span class="fn-meta"><span class="fn-val2">' + money(d.value) + '</span><span>' + d.age + ' d</span><span class="fn-stamp" aria-hidden="true">' + REPS[d.rep][1] + "</span></span></button>").join("");
      const more = list.length > 4 ? '<p class="fn-empty">+ ' + (list.length - 4) + " more, " + money(list.slice(4).reduce((a, d) => a + d.value, 0)) + "</p>" : "";
      return '<div class="fn-col" data-stage="' + si + '"><h3>' + st + "<span>" + money(total) + "</span></h3><div class=\"fn-cards\">" + (cards || '<p class="fn-empty">nothing here yet</p>') + more + "</div></div>";
    }).join("");
    dropped = -1;
  }
  function moveDeal(id: number, stage: number) {
    const d = deals[id];
    if (!d || stage === d.stage || stage < 0 || stage > 4) return;
    d.stage = stage;
    dropped = id;
    renderBoard();
    renderKpis();
    renderLine(false);
    renderBars(false);
    const el = board.querySelector('[data-deal="' + id + '"]') as HTMLElement | null;
    if (el) el.focus({ preventScroll: true });
    announce(host, d.name + " moved to " + STAGES[stage]);
  }

  let drag: { id: number; card: HTMLElement; x0: number; y0: number; ghost: HTMLElement | null; dx: number; dy: number } | null = null;
  function colAt(x: number, y: number): HTMLElement | null {
    const el = document.elementFromPoint(x, y);
    return el ? (el.closest("[data-stage]") as HTMLElement | null) : null;
  }
  function onDown(e: PointerEvent) {
    const card = (e.target as HTMLElement).closest("[data-deal]") as HTMLElement | null;
    if (!card || e.button !== 0) return;
    const r = card.getBoundingClientRect();
    drag = { id: Number(card.dataset.deal), card, x0: e.clientX, y0: e.clientY, ghost: null, dx: e.clientX - r.left, dy: e.clientY - r.top };
    card.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      const g = drag.card.cloneNode(true) as HTMLElement;
      g.classList.add("is-ghost");
      g.removeAttribute("data-deal");
      g.style.width = drag.card.offsetWidth + "px";
      host.appendChild(g);
      drag.ghost = g;
      drag.card.classList.add("is-lifted");
    }
    const s = scaleOf(host);
    const hr = host.getBoundingClientRect();
    const tilt = Math.max(-8, Math.min(8, (e.movementX || 0) * 0.8));
    drag.ghost.style.transform = "translate(" + ((e.clientX - hr.left - drag.dx) / s) + "px," + ((e.clientY - hr.top - drag.dy) / s) + "px) rotate(" + (3 + tilt) + "deg) scale(1.04)";
    const col = colAt(e.clientX, e.clientY);
    qa(board, "[data-stage]").forEach((c) => c.classList.toggle("is-over", c === col));
  }
  function onUp(e: PointerEvent) {
    if (!drag) return;
    const d = drag;
    drag = null;
    qa(board, "[data-stage]").forEach((c) => c.classList.remove("is-over"));
    if (!d.ghost) return;
    d.ghost.remove();
    d.card.classList.remove("is-lifted");
    const col = colAt(e.clientX, e.clientY);
    if (col) moveDeal(d.id, Number(col.dataset.stage));
  }
  function onKey(e: KeyboardEvent) {
    const card = (e.target as HTMLElement).closest("[data-deal]") as HTMLElement | null;
    if (!card || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const d = deals[Number(card.dataset.deal)];
    moveDeal(d.id, d.stage + (e.key === "ArrowRight" ? 1 : -1));
  }
  board.addEventListener("pointerdown", onDown);
  board.addEventListener("pointermove", onMove);
  board.addEventListener("pointerup", onUp);
  board.addEventListener("pointercancel", onUp);
  board.addEventListener("keydown", onKey);

  /* ------------------------------------------------ filters and nav */
  function renderAll(animate: boolean) {
    renderKpis();
    renderLine(animate);
    renderBars(animate);
    renderBoard();
  }
  function onClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const nav = t.closest("[data-goto]") as HTMLElement | null;
    if (nav) {
      qa(root, "[data-goto]").forEach((b) => b.removeAttribute("aria-current"));
      nav.setAttribute("aria-current", "true");
      q(root, '[data-panel="' + nav.dataset.goto + '"]').scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      return;
    }
    const range = t.closest("[data-range]") as HTMLElement | null;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderAll(true);
      announce(host, "Showing deals closing this " + RANGES[state.range].label.toLowerCase());
      return;
    }
    const rep = t.closest("[data-rep]") as HTMLElement | null;
    if (rep) {
      state.rep = Number(rep.dataset.rep);
      qa(root, "[data-rep]").forEach((b) => b.setAttribute("aria-pressed", String(b === rep)));
      renderAll(true);
      announce(host, state.rep < 0 ? "Showing every rep" : "Showing " + REPS[state.rep][0]);
    }
  }
  host.addEventListener("click", onClick);

  renderAll(true);
  const stopResize = onResize(host, () => {
    renderLine(false);
    renderBars(false);
  });

  /* ------------------------------------------------ thumbnail demo: a card hops along the pipeline */
  let demoAt = 2.2;
  let demoStep = 0;
  const stopTicker = startTicker(host, !still && !!o.demo, (time) => {
    if (time < demoAt) return;
    demoAt = time + 2.4;
    demoStep++;
    if (demoStep % 2) {
      const d = deals.find((x) => inScope(x) && x.stage === 2) || deals.find((x) => inScope(x) && x.stage < 4);
      if (d) moveDeal(d.id, d.stage + 1);
    } else lineTip((demoStep * 2) % RANGES[state.range].n, false);
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    root.innerHTML = "";
  };
}
// </engine>

export default function Preview(props: PreviewProps) {
  return <DashFrame {...props} mount={mountFieldNotebook} spec={spec} />;
}
