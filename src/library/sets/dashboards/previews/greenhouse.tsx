"use client";

import type { PreviewProps } from "../../../preview-registry";
import { spec } from "../entries/greenhouse";
import { DashFrame } from "./_frame";

const STYLES = spec.styles;

// <engine> Generated from entries/greenhouse.ts (engine + shared kit): edit it there, then re-sync.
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

/** 1234 -> "1,234", 12400 -> "12.4k", 3100000 -> "3.1M". */
function fmt(v: number, digits: number = 1): string {
  const a = Math.abs(v);
  if (a >= 1e6) return (v / 1e6).toFixed(digits) + "M";
  if (a >= 1e4) return (v / 1e3).toFixed(digits) + "k";
  return Math.round(v).toLocaleString("en-US");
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

/** Sizes a canvas backing store to its CSS box and returns its 2D context. */
function fitCanvas(canvas: HTMLCanvasElement, maxDpr: number): CanvasRenderingContext2D | null {
  const [w, h] = size(canvas);
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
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

/** Greenhouse: an energy and sensor dashboard for a glasshouse farm. Readings are sample data. */
function mountGreenhouse(root: HTMLElement, o: DashOptions): () => void {
  injectStyles("dl-greenhouse", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const leafId = uid("gh-leaf-");
  const genId = uid("gh-gen-");

  /* ------------------------------------------------ sample data */
  const ZONES = ["Propagation", "Tomatoes", "Herbs", "Citrus", "Orchids"];
  const RANGES = [
    { label: "Day", n: 24, scale: 1, lab: (i: number) => String(i).padStart(2, "0") + ":00" },
    { label: "Week", n: 7, scale: 7, lab: (i: number) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i] },
    { label: "Month", n: 30, scale: 30, lab: (i: number) => "Day " + (i + 1) },
  ];
  const BEDS = [
    ["Bed A1", 0, 58], ["Bed A2", 0, 66], ["Bed T1", 1, 41], ["Bed T2", 1, 52], ["Bed H1", 2, 35], ["Bed H2", 2, 47], ["Bed C1", 3, 29], ["Bed O1", 4, 63],
  ];
  const state = { zone: -1, range: 0, stemHover: -1, balHover: -1, humidity: 78 };

  function zoneShare(z: number): number {
    return [0.14, 0.31, 0.17, 0.24, 0.14][z];
  }
  /** Solar harvest per zone for the range, in kWh. */
  function harvest(): number[] {
    const r = rng(seed + state.range * 41);
    const total = 186 * RANGES[state.range].scale * (0.92 + r() * 0.16);
    return ZONES.map((_, z) => total * zoneShare(z) * (0.85 + r() * 0.3));
  }
  /** Generation and consumption per step (kWh). */
  function balance(): number[][] {
    const rg = RANGES[state.range];
    const r = rng(seed + state.range * 73);
    const share = state.zone < 0 ? 1 : zoneShare(state.zone) * 2.2;
    const gen: number[] = [];
    const use: number[] = [];
    for (let i = 0; i < rg.n; i++) {
      const day = state.range === 0 ? Math.max(0, Math.sin(((i - 6) / 13) * Math.PI)) : 0.75 + r() * 0.35;
      const per = state.range === 0 ? 26 : 186;
      gen.push(per * share * day * (0.85 + r() * 0.25));
      const lamps = state.range === 0 ? (i < 6 || i > 20 ? 0.55 : 0.25) : 0.62;
      use.push(per * share * (lamps + r() * 0.15 + (state.range === 0 && i > 11 && i < 16 ? 0.2 : 0)));
    }
    return [gen, use];
  }
  function moisture(b: number): number {
    const r = rng(seed + b * 19 + state.range * 3);
    return Math.max(12, Math.min(92, Number(BEDS[b][2]) + (r() - 0.5) * 14));
  }
  function moistLabel(v: number): string {
    return v < 35 ? "Dry" : v > 70 ? "Wet" : "Ideal";
  }

  /* ------------------------------------------------ shell */
  const leafMark = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="' + o.accent + '" opacity=".14"/><path d="M9 24C9 14 16 8 26 8c0 10-6 17-16 17" fill="' + o.accent + '"/><path d="M9 25c4-6 8-10 13-13" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  root.innerHTML =
    '<div class="gh-host"><div class="gh" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="' + leafId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#000000" stop-opacity=".18"/></linearGradient>' +
    '<linearGradient id="' + genId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity=".32"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity="0"/></linearGradient></defs></svg>' +
    '<div class="gh-wrap"><header class="gh-top"><div class="gh-brand">' + leafMark + "<div><h1>" + esc(o.company) + '</h1><p>Glasshouse energy and sensors, sample readings</p></div></div>' +
    '<div class="gh-chips" role="group" aria-label="Filter by zone">' + ["All zones"].concat(ZONES).map((z, i) => '<button type="button" class="gh-chip" data-zone="' + (i - 1) + '" aria-pressed="' + (i === 0) + '">' + z + "</button>").join("") + "</div>" +
    '<div class="gh-seg" role="group" aria-label="Date range">' + RANGES.map((r, i) => '<button type="button" data-range="' + i + '" aria-pressed="' + (i === 0) + '">' + r.label + "</button>").join("") + "</div>" +
    '<div class="gh-weather"><span class="gh-sun" aria-hidden="true"></span><span>Outside<b class="gh-num">21&deg;C</b></span></div></header>' +
    '<section class="gh-kpis" data-kpis aria-label="Summary"></section>' +
    '<div class="gh-grid"><div class="gh-col">' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Solar harvest by zone</h2><span data-stem-sub></span></div><div class="gh-plot gh-stems" data-stems role="img"></div></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Energy balance</h2><span data-bal-sub></span><span class="gh-legend"><span><i></i>Generated</span><span><i class="u"></i>Used</span></span></div><div class="gh-plot gh-balance" data-bal role="img"></div></section></div>' +
    '<div class="gh-col"><section class="gh-panel gh-glass" data-glass><div class="gh-glass-bg"></div><canvas aria-hidden="true"></canvas><div class="gh-glass-text"><h2>Air humidity</h2><b class="gh-num" data-hum></b><p data-dew></p></div><span class="gh-glass-hint">wipe the glass</span></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Soil moisture</h2><span>shaded band is the ideal range</span></div><div class="gh-gauges" data-gauges></div></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Sensors</h2><span data-sensor-sub></span></div><table class="gh-table"><thead><tr><th scope="col">Sensor</th><th scope="col">Zone</th><th scope="col" class="r">Soil</th><th scope="col" class="r">Temp</th><th scope="col">Battery</th><th scope="col">Status</th></tr></thead><tbody data-sensors></tbody></table></section>' +
    '</div></div><p class="gh-foot">Sample data for a fictional grower.</p></div>' +
    '<div class="gh-tip" role="tooltip" hidden></div><div class="gh-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".gh");
  const tip = q(root, ".gh-tip");
  const stemsEl = q(root, "[data-stems]");
  const balEl = q(root, "[data-bal]");
  const glass = q(root, "[data-glass]");
  const canvas = q(glass, "canvas") as HTMLCanvasElement;

  /* ------------------------------------------------ KPIs */
  function renderKpis() {
    const [gen, use] = balance();
    const g = gen.reduce((a, b) => a + b, 0);
    const u = use.reduce((a, b) => a + b, 0);
    const self = Math.min(1, g / u);
    const water = u * 3.1;
    const items = [
      ["Solar generated", fmt(g), "kWh", "peak at midday"],
      ["Grid draw", fmt(Math.max(0, u - g)), "kWh", "after solar"],
      ["Self-sufficiency", (self * 100).toFixed(0), "%", "of energy used"],
      ["Irrigation", fmt(water), "L", "drip lines"],
    ];
    q(root, "[data-kpis]").innerHTML = items.map((k) => '<div class="gh-panel gh-kpi"><small>' + k[0] + '</small><b class="gh-num">' + k[1] + "<small>" + k[2] + "</small></b><em>" + k[3] + ", " + RANGES[state.range].label.toLowerCase() + "</em></div>").join("");
  }

  /* ------------------------------------------------ stems */
  let stemGeom = { w: 1, h: 1, cw: 1, max: 1 };
  function renderStems(grow: boolean) {
    const vals = harvest();
    const [w, h] = size(stemsEl);
    const base = h - 30;
    const max = Math.max(...vals) * 1.18;
    const cw = w / vals.length;
    stemGeom = { w, h, cw, max };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    [0.5, 1].forEach((f) => {
      const y = base - ((max / 1.18) * f / max) * (base - 20);
      s += '<line class="gh-gl" x1="0" x2="' + w + '" y1="' + y + '" y2="' + y + '"/><text class="gh-ax" x="0" y="' + (y - 4) + '">' + fmt((max / 1.18) * f) + " kWh</text>";
    });
    let soil = "M0 " + base;
    for (let x = 0; x <= w; x += 12) soil += "L" + x + " " + (base + 2 + Math.sin(x * 0.13) * 1.6);
    s += '<path class="gh-soil" d="' + soil + "L" + w + " " + (base + 10) + "L0 " + (base + 10) + 'Z"/>';
    vals.forEach((v, i) => {
      const x = cw * i + cw / 2;
      const top = base - (v / max) * (base - 20);
      const bend = (i % 2 ? 1 : -1) * 8;
      const dim = (state.zone >= 0 && state.zone !== i) || (state.stemHover >= 0 && state.stemHover !== i);
      let g = '<g class="gh-stem' + (dim ? " is-dim" : "") + '" style="--d:' + (grow ? i * 90 : 0) + 'ms' + (grow ? "" : ";animation-name:none,gh-sway") + '">';
      g += '<path class="gh-stalk" d="M' + x + " " + base + "C" + (x + bend) + " " + (base - (base - top) * 0.4) + " " + (x - bend) + " " + (base - (base - top) * 0.7) + " " + x + " " + top + '"/>';
      for (let y = base - 26, k = 0; y > top + 18; y -= 30, k++) {
        const side = k % 2 ? 1 : -1;
        const lx = x + Math.sin(((base - y) / (base - top + 1)) * Math.PI) * bend * 0.3;
        const len = 18 + Math.min(10, (y - top) * 0.06);
        g += '<g transform="translate(' + lx.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (side * -38) + ')"><path class="gh-leaf" d="M0 0C' + side * len * 0.3 + " -9 " + side * len * 0.8 + " -8 " + side * len + " 0C" + side * len * 0.8 + " 7 " + side * len * 0.3 + ' 7 0 0Z"/><path d="M0 0C' + side * len * 0.3 + " -9 " + side * len * 0.8 + " -8 " + side * len + " 0C" + side * len * 0.8 + " 7 " + side * len * 0.3 + ' 7 0 0Z" fill="url(#' + leafId + ')"/><path class="gh-leaf-v" d="M1 0L' + side * (len - 3) + ' 0"/></g>';
      }
      g += '<circle class="gh-bud" cx="' + x + '" cy="' + top + '" r="6"/><circle cx="' + (x - 2) + '" cy="' + (top - 2) + '" r="2" fill="#fff" opacity=".7"/>';
      g += '<text class="gh-val gh-num" x="' + x + '" y="' + (top - 13) + '" text-anchor="middle">' + fmt(v) + "</text></g>";
      s += g + '<text class="gh-zone" x="' + x + '" y="' + (h - 8) + '" text-anchor="middle">' + ZONES[i] + "</text>";
    });
    stemsEl.innerHTML = s + "</svg>";
    stemsEl.setAttribute("aria-label", "Solar harvest by zone this " + RANGES[state.range].label.toLowerCase() + ": " + ZONES.map((z, i) => z + " " + fmt(vals[i]) + " kilowatt hours").join(", ") + ".");
    q(root, "[data-stem-sub]").textContent = "kWh this " + RANGES[state.range].label.toLowerCase() + ", stem height is energy";
  }
  function stemTip(i: number, kb: boolean) {
    state.stemHover = i;
    renderStems(false);
    const vals = harvest();
    const total = vals.reduce((a, b) => a + b, 0);
    const base = stemGeom.h - 30;
    showTip(host, tip, stemsEl, stemGeom.cw * i + stemGeom.cw / 2, base - (vals[i] / stemGeom.max) * (base - 20), "<strong>" + ZONES[i] + "</strong><div><span>Harvest</span><b>" + fmt(vals[i]) + " kWh</b></div><div><span>Share</span><b>" + pct(vals[i] / total, 0) + "</b></div>");
    if (kb) announce(host, ZONES[i] + ", " + fmt(vals[i]) + " kilowatt hours, " + pct(vals[i] / total, 0));
  }
  scrub(stemsEl, () => ZONES.length, (fx) => Math.floor(fx * ZONES.length), stemTip, () => {
    state.stemHover = -1;
    hideTip(tip);
    renderStems(false);
  });

  /* ------------------------------------------------ energy balance */
  let balGeom: { w: number; h: number; pts: number[][][] } = { w: 1, h: 1, pts: [] };
  function renderBalance() {
    const [gen, use] = balance();
    const rg = RANGES[state.range];
    const [w, h] = size(balEl);
    const x0 = 40;
    const max = Math.max(...gen, ...use) * 1.15;
    const X = (i: number) => x0 + (i / (rg.n - 1)) * (w - x0 - 64);
    const Y = (v: number) => h - 20 - (v / max) * (h - 28);
    const gp = gen.map((v, i) => [X(i), Y(v)]);
    const up = use.map((v, i) => [X(i), Y(v)]);
    balGeom = { w, h, pts: [gp, up] };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    [0, 0.5, 1].forEach((f) => {
      const y = Y((max / 1.15) * f);
      s += '<line class="gh-gl" x1="' + x0 + '" x2="' + (w - 60) + '" y1="' + y + '" y2="' + y + '"/><text class="gh-ax" x="' + (x0 - 6) + '" y="' + (y + 3) + '" text-anchor="end">' + fmt((max / 1.15) * f) + "</text>";
    });
    const gd = smooth(gp);
    s += '<path fill="url(#' + genId + ')" d="' + gd + "L" + X(rg.n - 1) + " " + Y(0) + "L" + x0 + " " + Y(0) + 'Z"/><path class="gh-gen" d="' + gd + '"/><path class="gh-use" d="' + smooth(up) + '"/>';
    const lg = gp[gp.length - 1];
    const lu = up[up.length - 1];
    const apart = Math.abs(lg[1] - lu[1]) < 14 ? (lg[1] < lu[1] ? -7 : 7) : 0;
    s += '<text class="gh-direct" x="' + (lg[0] + 8) + '" y="' + (lg[1] + 4 + apart) + '">Generated</text><text class="gh-direct" x="' + (lu[0] + 8) + '" y="' + (lu[1] + 4 - apart) + '">Used</text>';
    const step = rg.n > 12 ? Math.ceil(rg.n / 6) : 1;
    for (let i = 0; i < rg.n; i += step) s += '<text class="gh-ax" x="' + X(i) + '" y="' + (h - 4) + '" text-anchor="middle">' + rg.lab(i) + "</text>";
    if (state.balHover >= 0) {
      const i = state.balHover;
      s += '<line class="gh-cur" x1="' + X(i) + '" x2="' + X(i) + '" y1="4" y2="' + Y(0) + '"/><circle class="gh-dot" cx="' + gp[i][0] + '" cy="' + gp[i][1] + '" r="4.5" fill="' + o.accent + '"/><circle class="gh-dot" cx="' + up[i][0] + '" cy="' + up[i][1] + '" r="4.5" style="fill:var(--use)"/>';
    }
    balEl.innerHTML = s + "</svg>";
    balEl.setAttribute("aria-label", "Energy generated against energy used, per " + (state.range === 0 ? "hour" : "day") + ". Arrow keys read each point.");
    q(root, "[data-bal-sub]").textContent = "kWh per " + (state.range === 0 ? "hour" : "day") + (state.zone >= 0 ? ", " + ZONES[state.zone] : "");
  }
  function balTip(i: number, kb: boolean) {
    state.balHover = i;
    renderBalance();
    const [gen, use] = balance();
    const net = gen[i] - use[i];
    const p = balGeom.pts[0][i];
    showTip(host, tip, balEl, p[0], Math.min(p[1], balGeom.pts[1][i][1]), "<strong>" + RANGES[state.range].lab(i) + "</strong><div><span>Generated</span><b>" + gen[i].toFixed(1) + " kWh</b></div><div><span>Used</span><b>" + use[i].toFixed(1) + " kWh</b></div><div><span>Net</span><b>" + (net >= 0 ? "+" : "\u2212") + Math.abs(net).toFixed(1) + " kWh</b></div>");
    if (kb) announce(host, RANGES[state.range].lab(i) + ", generated " + gen[i].toFixed(1) + ", used " + use[i].toFixed(1) + " kilowatt hours");
  }
  scrub(balEl, () => RANGES[state.range].n, (fx) => Math.round(((fx * balGeom.w - 40) / (balGeom.w - 104)) * (RANGES[state.range].n - 1)), balTip, () => {
    state.balHover = -1;
    hideTip(tip);
    renderBalance();
  });

  /* ------------------------------------------------ soil gauges and sensors */
  function beds() {
    return BEDS.map((b, i) => ({ name: String(b[0]), zone: Number(b[1]), i })).filter((b) => state.zone < 0 || b.zone === state.zone);
  }
  function renderGauges() {
    const list = beds().slice(0, 4);
    const el = q(root, "[data-gauges]");
    const arc = "M10 50A40 40 0 0 1 90 50";
    el.innerHTML = list.map((b) => {
      const v = moisture(b.i);
      const label = moistLabel(v);
      return '<div class="gh-gauge" role="img" aria-label="' + b.name + ", " + ZONES[b.zone] + ", soil moisture " + v.toFixed(0) + " percent, " + label + '"><svg viewBox="0 0 100 58" aria-hidden="true"><path class="gh-track" d="' + arc + '"/><path class="gh-ideal" d="' + arc + '" pathLength="100" stroke-dasharray="0 35 35 100"/><path class="gh-arc" d="' + arc + '" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" data-to="' + (100 - v).toFixed(1) + '"/><g class="gh-needle" style="transform:rotate(-90deg)" data-rot="' + (-90 + v * 1.8).toFixed(1) + '"><line x1="50" y1="50" x2="50" y2="18"/><circle cx="50" cy="50" r="4"/></g></svg><b class="gh-num">' + v.toFixed(0) + '%</b><span>' + b.name + "</span><em>" + label + "</em></div>";
    }).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      qa(el, "[data-to]").forEach((p) => p.setAttribute("stroke-dashoffset", p.dataset.to || "0"));
      qa(el, "[data-rot]").forEach((n) => (n.style.transform = "rotate(" + n.dataset.rot + "deg)"));
    }));
  }
  function renderSensors() {
    const list = beds().slice(0, 5);
    q(root, "[data-sensor-sub]").textContent = list.length + " of " + BEDS.length + " shown";
    q(root, "[data-sensors]").innerHTML = list.map((b) => {
      const r = rng(seed + b.i * 7);
      const v = moisture(b.i);
      const bat = 0.18 + r() * 0.8;
      const warn = bat < 0.25 || moistLabel(v) !== "Ideal";
      return "<tr><td>" + b.name.replace("Bed", "S") + "</td><td>" + ZONES[b.zone] + '</td><td class="r gh-num">' + v.toFixed(0) + '%</td><td class="r gh-num">' + (19 + r() * 7).toFixed(1) + '&deg;</td><td><span class="gh-bat" aria-hidden="true"><i style="width:' + (bat * 14).toFixed(1) + 'px"></i></span>' + (bat * 100).toFixed(0) + '%</td><td><span class="gh-st' + (warn ? " is-warn" : "") + '">' + (bat < 0.25 ? "Low battery" : moistLabel(v) === "Ideal" ? "OK" : moistLabel(v)) + "</span></td></tr>";
    }).join("");
  }

  /* ------------------------------------------------ condensation on the glass (canvas) */
  let ctx: CanvasRenderingContext2D | null = null;
  const fog = document.createElement("canvas");
  const fctx = fog.getContext("2d");
  const dr = rng(seed + 5);
  let drops: { x: number; y: number; r: number; v: number }[] = [];
  function setupGlass() {
    ctx = fitCanvas(canvas, o.demo ? 1 : 2);
    const [w, h] = size(canvas);
    fog.width = w;
    fog.height = h;
    if (fctx) {
      fctx.fillStyle = "rgba(236,244,240," + (0.25 + state.humidity / 220) + ")";
      fctx.fillRect(0, 0, w, h);
    }
    drops = Array.from({ length: Math.round((w * h) / 520) }, () => ({ x: dr() * w, y: dr() * h, r: 0.6 + Math.pow(dr(), 3) * 3.6, v: 0 }));
  }
  function wipe(x: number, y: number, r: number) {
    if (!fctx) return;
    fctx.save();
    fctx.globalCompositeOperation = "destination-out";
    const g = fctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = g;
    fctx.beginPath();
    fctx.arc(x, y, r, 0, Math.PI * 2);
    fctx.fill();
    fctx.restore();
    drops = drops.filter((d) => Math.hypot(d.x - x, d.y - y) > r * 0.8);
  }
  function drawGlass(dt: number) {
    const g = ctx;
    if (!g || !fctx) return;
    const [w, h] = size(canvas);
    // The glass slowly fogs back up.
    fctx.fillStyle = "rgba(236,244,240," + (dt * 0.05 * (state.humidity / 100)) + ")";
    fctx.fillRect(0, 0, w, h);
    g.clearRect(0, 0, w, h);
    g.drawImage(fog, 0, 0, w, h);
    drops.forEach((d) => {
      if (d.r > 3.5 && !still) {
        d.v = Math.min(40, d.v + dt * 6);
        d.y += d.v * dt;
        wipe(d.x, d.y - d.r, d.r * 0.9);
        if (d.y > h + 6) {
          d.y = -4;
          d.v = 0;
          d.r = 0.6 + Math.pow(dr(), 3) * 3.6;
        }
      }
      const gr = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.1, d.x, d.y, d.r);
      gr.addColorStop(0, "rgba(255,255,255,.75)");
      gr.addColorStop(0.55, "rgba(210,230,225,.25)");
      gr.addColorStop(1, "rgba(40,70,60,.35)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
    });
    if (drops.length < (w * h) / 520 && dr() < dt * 20) drops.push({ x: dr() * w, y: dr() * h, r: 0.6 + Math.pow(dr(), 3) * 2.2, v: 0 });
  }
  let lastWipe: number[] | null = null;
  function onGlassMove(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    const k = size(canvas)[0] / r.width;
    const x = (e.clientX - r.left) * k;
    const y = (e.clientY - r.top) * k;
    if (lastWipe) {
      const steps = Math.ceil(Math.hypot(x - lastWipe[0], y - lastWipe[1]) / 6);
      for (let i = 1; i <= steps; i++) wipe(lastWipe[0] + ((x - lastWipe[0]) * i) / steps, lastWipe[1] + ((y - lastWipe[1]) * i) / steps, 20);
    } else wipe(x, y, 20);
    lastWipe = [x, y];
    if (still) drawGlass(0);
  }
  function onGlassLeave() {
    lastWipe = null;
  }
  canvas.addEventListener("pointermove", onGlassMove);
  canvas.addEventListener("pointerdown", onGlassMove);
  canvas.addEventListener("pointerleave", onGlassLeave);
  function renderHumidity() {
    const r = rng(seed + state.range + (state.zone + 1) * 9);
    state.humidity = Math.round(68 + r() * 22);
    q(root, "[data-hum]").textContent = state.humidity + "%";
    q(root, "[data-dew]").textContent = "Dew point " + (14 + r() * 4).toFixed(1) + " \u00b0C, " + (state.zone < 0 ? "average of all zones" : ZONES[state.zone]);
  }

  /* ------------------------------------------------ wiring */
  function renderAll(grow: boolean) {
    renderKpis();
    renderStems(grow);
    renderBalance();
    renderGauges();
    renderSensors();
    renderHumidity();
  }
  function onClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const z = t.closest("[data-zone]") as HTMLElement | null;
    if (z) {
      state.zone = Number(z.dataset.zone);
      qa(root, "[data-zone]").forEach((b) => b.setAttribute("aria-pressed", String(b === z)));
      renderAll(false);
      announce(host, state.zone < 0 ? "All zones" : ZONES[state.zone] + " zone");
      return;
    }
    const range = t.closest("[data-range]") as HTMLElement | null;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderAll(true);
      announce(host, "Showing this " + RANGES[state.range].label.toLowerCase());
    }
  }
  host.addEventListener("click", onClick);
  renderAll(true);
  setupGlass();
  drawGlass(0);
  const stopResize = onResize(host, () => {
    renderStems(false);
    renderBalance();
    setupGlass();
    drawGlass(0);
  });

  let demoAt = 1.5;
  let demoI = 0;
  let wipeT = 0;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    drawGlass(dt);
    if (o.demo) {
      const [w, h] = size(canvas);
      wipeT += dt;
      // A slow figure-of-eight wipe, like a hand clearing the pane.
      const x = w * (0.55 + 0.3 * Math.sin(wipeT * 0.9));
      const y = h * (0.55 + 0.22 * Math.sin(wipeT * 1.8));
      wipe(x, y, 18);
      if (time > demoAt) {
        demoAt = time + 1.8;
        demoI = (demoI + 1) % RANGES[state.range].n;
        balTip(demoI * (state.range === 0 ? 3 : 1) % RANGES[state.range].n, false);
      }
    }
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    canvas.removeEventListener("pointermove", onGlassMove);
    canvas.removeEventListener("pointerdown", onGlassMove);
    canvas.removeEventListener("pointerleave", onGlassLeave);
    root.innerHTML = "";
  };
}
// </engine>

export default function Preview(props: PreviewProps) {
  return <DashFrame {...props} mount={mountGreenhouse} spec={spec} />;
}
