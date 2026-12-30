"use client";

import type { PreviewProps } from "../../../preview-registry";
import { spec } from "../entries/weather-station";
import { DashFrame } from "./_frame";

const STYLES = spec.styles;

// <engine> Generated from entries/weather-station.ts (engine + shared kit): edit it there, then re-sync.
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

interface WsSpring { x: number; v: number; to: number }
/** Weather station: barometer, storm glass, thermometer and barograph on one wall. Every reading is sample data. */
function mountWeatherStation(root: HTMLElement, o: DashOptions): () => void {
  injectStyles("dl-weather-station", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const gid = uid("ws-");

  /* ------------------------------------------------ sample data */
  const CONDS = [
    { label: "Fair", p: 1031, t: 19.5, note: "Glass high and rising. Settled weather and light airs: a good day to air the sails.", glass: "Clear liquid, crystals settled at the foot", wind: ["N 3", "N 3", "N 3", "NE 3", "NE 2", "NE 2", "NE 2"], lv: [1, 0.06, 0, 0] },
    { label: "Change", p: 1004, t: 14.5, note: "Glass falling slowly. Cloud thickening from the west; rain likely by evening.", glass: "Cloudy, with small stars adrift", wind: ["S 2", "S 2", "S 3", "SW 3", "SW 3", "SW 4", "SW 4"], lv: [0.6, 1, 0.3, 0.5] },
    { label: "Stormy", p: 978, t: 10.5, note: "Glass falling fast. A gale is likely within twelve hours; secure loose gear.", glass: "Long feathery fronds climbing the tube", wind: ["S 3", "S 3", "SW 4", "SW 5", "SW 6", "SW 6", "SW 7"], lv: [0.35, 0.55, 1, 0.85] },
  ];
  const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
  const HOURS = 168;
  const LO = 950;
  const HI = 1060;
  const PLO = 960;
  const PHI = 1045;

  /** Five shared days of pressure, then two days that differ per condition. */
  function makeBase(): number[] {
    const r = rng(seed);
    const out: number[] = [];
    let v = 1008 + r() * 12;
    let vel = 0;
    for (let i = 0; i <= 120; i++) {
      vel = vel * 0.94 + (r() - 0.5) * 0.42 + (1014 - v) * 0.0025;
      v = Math.max(996, Math.min(1030, v + vel));
      if (i > 96) v += (1014 - v) * 0.08;
      out.push(v);
    }
    return out;
  }
  const base = makeBase();
  function series(ci: number): number[] {
    const r = rng(seed + 31 * (ci + 1));
    const start = base[120];
    const out = base.slice();
    for (let i = 121; i <= HOURS; i++) {
      const u = (i - 120) / 48;
      const e = ci === 2 ? u * u * (1.6 - 0.6 * u) : ci === 0 ? u * (1.4 - 0.4 * u) : u;
      out.push(start + (CONDS[ci].p - start) * e + Math.sin(i * 0.9 + r() * 0.6) * 0.35 * (1 - u));
    }
    return out;
  }
  const SERIES = CONDS.map((_, i) => series(i));
  function when(i: number): string {
    return DAYS[Math.floor((i + 18) / 24)] + " " + String((i + 18) % 24).padStart(2, "0") + ":00";
  }
  function tendency(ci: number, at: number): number {
    return SERIES[ci][at] - SERIES[ci][at - 3];
  }
  function tendWord(d: number): string {
    return d <= -2 ? "Falling fast" : d <= -0.3 ? "Falling slowly" : d < 0.3 ? "Steady" : d < 1.6 ? "Rising slowly" : "Rising fast";
  }
  function temp(ci: number, at: number): number {
    const hh = (at + 18) % 24;
    return CONDS[ci].t + (rng(seed + ci * 13)() - 0.5) * 1.4 + 2.6 * Math.sin(((hh - 9) / 24) * Math.PI * 2) - 2.6 * Math.sin((9 / 24) * Math.PI * 2);
  }
  function deg(c: number): string {
    return c.toFixed(1) + " \u00b0C, " + (c * 1.8 + 32).toFixed(0) + " \u00b0F";
  }

  const state = { cond: o.demo ? 0 : 2, hover: -1, drag: false };
  /** The needle sticks a little behind a moving glass until you tap it. */
  function stick(ci: number): number {
    const d = tendency(ci, HOURS);
    return d < -0.3 ? 1.4 : d > 0.3 ? -1.1 : 0.3;
  }
  const needle: WsSpring = { x: 1013, v: 0, to: CONDS[state.cond].p };
  const lag: WsSpring = { x: 0, v: 0, to: stick(state.cond) };
  const setH: WsSpring = { x: 0, v: 0, to: Math.round(SERIES[state.cond][HOURS - 24]) };
  setH.x = setH.to;
  const merc: WsSpring = { x: 12, v: 0, to: temp(state.cond, HOURS) };
  const lv = [0, 0, 0, 0];
  const pen = { head: 120, phase: 2, ghost: state.cond, ghostA: 0 };
  let changeT = 0;
  let tapT = 0;

  /* ------------------------------------------------ dial geometry */
  function ang(p: number): number {
    return -140 + ((p - LO) / (HI - LO)) * 280;
  }
  function polar(r: number, a: number): number[] {
    const t = ((a - 90) * Math.PI) / 180;
    return [200 + r * Math.cos(t), 200 + r * Math.sin(t)];
  }
  function arcPath(r: number): string {
    const a = polar(r, -140);
    const b = polar(r, 140);
    return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "A" + r + " " + r + " 0 1 1 " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  }
  function tick(r1: number, r2: number, a: number): string {
    const p = polar(r1, a);
    const q2 = polar(r2, a);
    return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "L" + q2[0].toFixed(1) + " " + q2[1].toFixed(1);
  }
  function screw(x: number, y: number, r: number): string {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + gid + 'boss)" stroke="#5b3f15" stroke-width=".6"/><path d="M' + (x - r * 0.7) + " " + (y + r * 0.35) + "L" + (x + r * 0.7) + " " + (y - r * 0.35) + '" stroke="#4a3210" stroke-width="1"/>';
  }

  function barometerSvg(): string {
    let s = '<svg viewBox="0 0 400 400" aria-hidden="true"><defs>' +
      '<linearGradient id="' + gid + 'brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeab8"/><stop offset=".25" stop-color="#d6a954"/><stop offset=".52" stop-color="#7f5a21"/><stop offset=".78" stop-color="#e4c37c"/><stop offset="1" stop-color="#5e4116"/></linearGradient>' +
      '<linearGradient id="' + gid + 'brass2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f2d690"/><stop offset=".45" stop-color="#a77b33"/><stop offset="1" stop-color="#4f3610"/></linearGradient>' +
      '<radialGradient id="' + gid + 'dial" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#fffbf1"/><stop offset=".68" stop-color="#f2e9d4"/><stop offset="1" stop-color="#d8c8a4"/></radialGradient>' +
      '<linearGradient id="' + gid + 'steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b1730"/><stop offset=".5" stop-color="#46699f"/><stop offset="1" stop-color="#091328"/></linearGradient>' +
      '<radialGradient id="' + gid + 'boss" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c8"/><stop offset=".5" stop-color="#c39543"/><stop offset="1" stop-color="#5e4216"/></radialGradient>' +
      '<linearGradient id="' + gid + 'glass" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".46"/><stop offset=".33" stop-color="#fff" stop-opacity=".07"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>' +
      '<radialGradient id="' + gid + 'rim"><stop offset=".9" stop-color="#2e1f08" stop-opacity="0"/><stop offset=".975" stop-color="#2e1f08" stop-opacity=".22"/><stop offset="1" stop-color="#2e1f08" stop-opacity=".5"/></radialGradient>' +
      '<filter id="' + gid + 'blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      "</defs>";
    s += '<circle cx="200" cy="200" r="199" fill="url(#' + gid + 'brass)"/>';
    s += '<circle cx="200" cy="200" r="192.5" fill="none" stroke="#fff4c8" stroke-opacity=".55" stroke-width="2.4" stroke-dasharray="1.4 3.2"/>';
    s += '<circle cx="200" cy="200" r="187" fill="url(#' + gid + 'brass2)"/><circle cx="200" cy="200" r="187" fill="none" stroke="#3d2a0c" stroke-opacity=".5"/>';
    s += '<circle cx="200" cy="200" r="178" fill="url(#' + gid + 'dial)"/>';
    s += '<circle cx="200" cy="200" r="178" fill="url(#' + gid + 'rim)"/>';
    // hPa scale
    let minor = "";
    let major = "";
    for (let p = LO; p <= HI; p++) {
      const a = ang(p);
      if (p % 10 === 0) major += tick(168, 154, a);
      else minor += tick(168, p % 5 === 0 ? 159 : 163, a);
    }
    s += '<path d="' + arcPath(168) + '" fill="none" stroke="#2a2118" stroke-width="1"/><path d="' + arcPath(171) + '" fill="none" stroke="#2a2118" stroke-width=".5"/>';
    s += '<path d="' + minor + '" stroke="#2a2118" stroke-width=".8"/><path d="' + major + '" stroke="#2a2118" stroke-width="1.6"/>';
    for (let p = LO; p <= HI; p += 10) {
      const a = ang(p);
      const c = polar(141, a);
      s += '<text class="ws-dn" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="4" text-anchor="middle" transform="rotate(' + a.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + p + "</text>";
    }
    // inches of mercury, inner ring
    let inch = "";
    for (let k = 281; k <= 313; k++) {
      const p = (k / 10) * 33.8639;
      if (p < LO || p > HI) continue;
      inch += tick(118, 118 - (k % 10 === 0 ? 9 : k % 5 === 0 ? 6 : 3.5), ang(p));
      if (k % 10 === 0) {
        const c = polar(102, ang(p));
        s += '<text class="ws-di" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="3.5" text-anchor="middle" transform="rotate(' + ang(p).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + k / 10 + "</text>";
      }
    }
    s += '<path d="' + arcPath(118) + '" fill="none" stroke="#5a4a35" stroke-width=".7"/><path d="' + inch + '" stroke="#5a4a35" stroke-width=".8"/>';
    [[965, "Stormy"], [985, "Rain"], [1005, "Change"], [1025, "Fair"], [1045, "Very dry"]].forEach((w) => {
      const a = ang(Number(w[0]));
      const c = polar(72, a);
      s += '<text class="ws-dw" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="5" text-anchor="middle" transform="rotate(' + a.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + w[1] + "</text>";
    });
    s += '<circle cx="200" cy="200" r="46" fill="none" stroke="#5a4a35" stroke-opacity=".3" stroke-width=".7"/>';
    s += '<text class="ws-maker" x="200" y="282" text-anchor="middle">' + esc(o.company) + '</text><text class="ws-unit" x="200" y="298" text-anchor="middle">hectopascals and inches</text>';
    // Moving parts live in their own layer, so the engraved dial is painted once.
    s += '</svg><svg viewBox="0 0 400 400" aria-hidden="true">';
    s += '<g data-set><path d="M198.7 214L199.3 64L200 50L200.7 64L201.3 214Z" fill="url(#' + gid + 'brass)" stroke="#5e4116" stroke-width=".5"/><path d="M196 64L200 46L204 64Z" fill="url(#' + gid + 'brass2)" stroke="#5e4116" stroke-width=".5"/></g>';
    const NEEDLE = "M200 32L205 54L201.9 54L202.7 196L201.6 232L198.4 232L197.3 196L198.1 54L195 54Z";
    s += '<g data-shadow opacity=".38" filter="url(#' + gid + 'blur)"><g data-rot><path d="' + NEEDLE + '" fill="#1a1006"/><circle cx="200" cy="242" r="9" fill="none" stroke="#1a1006" stroke-width="3.4"/></g></g>';
    s += '<g data-needle><path d="' + NEEDLE + '" fill="url(#' + gid + 'steel)"/><circle cx="200" cy="242" r="9" fill="none" stroke="url(#' + gid + 'steel)" stroke-width="3.4"/></g>';
    s += '<circle cx="200" cy="200" r="11" fill="url(#' + gid + 'boss)"/>';
    s += '<g data-glassg><circle cx="200" cy="200" r="178" fill="url(#' + gid + 'glass)"/><path d="M64 150A142 142 0 0 1 166 66" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="7" stroke-linecap="round"/><path d="M68 148A140 140 0 0 1 164 70" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/><path d="M318 274A140 140 0 0 1 286 318" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></g>';
    return s + "</svg>";
  }

  function ty(t: number): number {
    return 330 - ((t + 10) / 50) * 270;
  }
  function thermoSvg(): string {
    let s = '<svg viewBox="0 0 100 400" aria-hidden="true"><defs>' +
      '<linearGradient id="' + gid + 'box" x1="0" x2="1"><stop offset="0" stop-color="#dcc595"/><stop offset=".45" stop-color="#f4e7c8"/><stop offset="1" stop-color="#cdb07c"/></linearGradient>' +
      '<linearGradient id="' + gid + 'spirit" x1="0" x2="1"><stop offset="0" stop-color="#7a110d"/><stop offset=".45" stop-color="#d8382b"/><stop offset="1" stop-color="#7a110d"/></linearGradient>' +
      '<radialGradient id="' + gid + 'bulb" cx=".36" cy=".34" r=".72"><stop offset="0" stop-color="#ff9a80"/><stop offset=".45" stop-color="#c62a20"/><stop offset="1" stop-color="#560b08"/></radialGradient>' +
      "</defs>";
    s += '<rect x="5" y="3" width="90" height="394" rx="13" fill="url(#' + gid + 'box)" stroke="#6a4a1e" stroke-opacity=".55"/>';
    s += '<path d="M12 60C30 120 18 220 34 380M80 20C70 140 88 260 74 390M58 10C62 90 52 170 60 300" fill="none" stroke="#9c7c48" stroke-opacity=".16" stroke-width="1.2"/>';
    s += screw(50, 17, 4.2) + screw(50, 384, 4.2);
    let tk = "";
    let tkM = "";
    for (let t = -10; t <= 40; t++) {
      const y = ty(t).toFixed(1);
      if (t % 5 === 0) tkM += "M24 " + y + "H41";
      else tk += "M31 " + y + "H41";
    }
    for (let fv = 14; fv <= 104; fv += 2) {
      const y = ty((fv - 32) / 1.8).toFixed(1);
      if (fv % 10 === 0) tkM += "M59 " + y + "H75";
      else tk += "M59 " + y + "H67";
    }
    s += '<path d="' + tk + '" stroke="#3a2a16" stroke-width=".7"/><path d="' + tkM + '" stroke="#3a2a16" stroke-width="1.2"/>';
    for (let t = -10; t <= 40; t += 10) s += '<text class="ws-tl" x="21" y="' + (ty(t) + 3.3).toFixed(1) + '" text-anchor="end">' + (t < 0 ? "\u2212" + -t : t) + "</text>";
    for (let fv = 20; fv <= 100; fv += 20) s += '<text class="ws-tl" x="78" y="' + (ty((fv - 32) / 1.8) + 3.3).toFixed(1) + '">' + fv + "</text>";
    s += '<text class="ws-tl" x="29" y="44" text-anchor="middle">\u00b0C</text><text class="ws-tl" x="71" y="44" text-anchor="middle">\u00b0F</text>';
    s += '<rect x="44.5" y="30" width="11" height="320" rx="5.5" fill="#fffaf0" fill-opacity=".55" stroke="#7a5f38" stroke-opacity=".45"/>';
    s += '<rect data-col x="47.6" width="4.8" y="300" height="50" fill="url(#' + gid + 'spirit)"/>';
    s += '<circle cx="50" cy="356" r="11.5" fill="url(#' + gid + 'bulb)"/><circle cx="46.5" cy="352" r="3" fill="#fff" fill-opacity=".55"/>';
    s += '<rect x="46" y="34" width="1.8" height="310" rx=".9" fill="#fff" fill-opacity=".7"/>';
    return s + "</svg>";
  }

  /* ------------------------------------------------ shell */
  const ICONS = [
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>',
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4.5 12.5h7.2a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.7.9 2.4 2.4 0 0 0 .2 4.7z"/></svg>',
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4.5 10h7.2a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.7.9 2.4 2.4 0 0 0 .2 4.7z"/><path d="M8.6 10.2L7 12.6h2.2l-1.4 2.6"/></svg>',
  ];
  const mark = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="url(#' + gid + 'brass)"/><circle cx="18" cy="18" r="13.2" fill="url(#' + gid + 'dial)"/><path d="M18 18L11 9" stroke="#13213d" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="18" r="2" fill="url(#' + gid + 'boss)"/></svg>';
  const LOG = [HOURS - 24, HOURS - 20, HOURS - 16, HOURS - 12, HOURS - 8, HOURS - 4, HOURS];
  root.innerHTML =
    '<div class="ws-host"><div class="ws" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<div class="ws-wrap"><header class="ws-top"><div class="ws-brand">' + mark + "<div><h1>" + esc(o.company) + '</h1><p>Weather station on the chart-room wall, with sample readings</p></div></div>' +
    '<div class="ws-seg" role="group" aria-label="Conditions">' + CONDS.map((c, i) => '<button type="button" data-cond="' + i + '" aria-pressed="' + (i === state.cond) + '">' + ICONS[i] + c.label + "</button>").join("") + "</div>" +
    '<div class="ws-when">Last entry<b class="ws-num">' + when(HOURS) + "</b></div></header>" +
    '<div class="ws-grid"><section class="ws-board" aria-label="Instruments">' +
    '<div class="ws-row">' +
    '<div class="ws-inst is-baro"><div class="ws-baro" role="group" aria-label="Aneroid barometer" data-baro>' + barometerSvg() +
    '<div class="ws-knob" role="slider" tabindex="0" aria-label="Set hand" aria-valuemin="' + LO + '" aria-valuemax="' + HI + '" data-knob></div><p class="ws-sr" data-baro-sr></p></div><span class="ws-plaque">Aneroid barometer</span></div>' +
    '<div class="ws-inst"><div class="ws-sg" role="img" data-sg><canvas></canvas></div><span class="ws-plaque">Storm glass</span></div>' +
    '<div class="ws-inst"><div class="ws-th" role="img" data-th>' + thermoSvg() + '</div><span class="ws-plaque">Thermometer</span></div>' +
    "</div>" +
    '<div class="ws-bcase"><div class="ws-bscroll"><div class="ws-bgraph" data-bg role="img"></div></div><span class="ws-plaque">Drum barograph, last seven days</span></div>' +
    "</section>" +
    '<aside class="ws-side" aria-label="Readings">' +
    '<section class="ws-card"><h2>Barometer<span>sample reading</span></h2><div class="ws-big"><b class="ws-num" data-p></b><span>hPa</span></div>' +
    '<p class="ws-tend"><svg viewBox="0 0 18 18" aria-hidden="true" data-arrow><path d="M3 9h11M10 5l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-tend></span></p>' +
    '<p class="ws-set" data-settext></p><p class="ws-remark" data-remark></p>' +
    '<div class="ws-actions"><button type="button" class="ws-btn" data-tap>Tap the glass</button><button type="button" class="ws-btn is-alt" data-sethand>Set the hand to the needle</button></div></section>' +
    '<section class="ws-card"><h2>Thermometer and storm glass</h2><dl class="ws-facts"><dt>Air</dt><dd class="ws-num" data-temp></dd><dt>Wind</dt><dd data-wind></dd><dt>Storm glass</dt><dd data-glass></dd></dl>' +
    '<p class="ws-note">Storm glass readings are folklore, kept for their charm.</p></section>' +
    '<section class="ws-card"><h2>Logbook<span>last 24 hours</span></h2><table class="ws-log"><thead><tr><th scope="col">Time</th><th scope="col" class="r">hPa</th><th scope="col" class="r">\u00b0C</th><th scope="col">Wind</th><th scope="col">Tendency</th></tr></thead><tbody data-log></tbody></table></section>' +
    "</aside></div>" +
    '<p class="ws-foot">Sample readings for a fictional station. Not a forecast.</p></div>' +
    '<div class="ws-tip" role="tooltip" hidden></div><div class="ws-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".ws");
  const tip = q(root, ".ws-tip");
  const baroEl = q(root, "[data-baro]");
  const knob = q(root, "[data-knob]");
  const needleEl = q(root, "[data-needle]");
  const shadowEl = q(root, "[data-rot]");
  const setEl = q(root, "[data-set]");
  const glassG = q(root, "[data-glassg]");
  const colEl = q(root, "[data-col]");
  const sgEl = q(root, "[data-sg]");
  const sgCanvas = q(sgEl, "canvas") as HTMLCanvasElement;
  const bgEl = q(root, "[data-bg]");

  /* ------------------------------------------------ readings panel */
  function renderSetText() {
    const diff = CONDS[state.cond].p - setH.to;
    q(root, "[data-settext]").textContent = "Set hand at " + Math.round(setH.to) + " hPa. " + (Math.abs(diff) < 0.5 ? "No change since it was set." : "The glass has " + (diff < 0 ? "fallen " : "risen ") + Math.abs(diff).toFixed(0) + " hPa since.");
    knob.setAttribute("aria-valuenow", String(Math.round(setH.to)));
    knob.setAttribute("aria-valuetext", Math.round(setH.to) + " hPa");
  }
  function renderSide() {
    const ci = state.cond;
    const c = CONDS[ci];
    const d = tendency(ci, HOURS);
    q(root, "[data-p]").textContent = String(c.p);
    q(root, "[data-tend]").textContent = tendWord(d) + ", " + (d >= 0 ? "+" : "\u2212") + Math.abs(d).toFixed(1) + " hPa in 3 hours";
    q(root, "[data-arrow]").style.transform = "rotate(" + Math.max(-60, Math.min(60, -d * 18)).toFixed(0) + "deg)";
    q(root, "[data-remark]").textContent = c.note;
    q(root, "[data-temp]").textContent = deg(temp(ci, HOURS));
    q(root, "[data-wind]").textContent = c.wind[6].replace(" ", ", force ");
    q(root, "[data-glass]").textContent = c.glass;
    q(root, "[data-log]").innerHTML = LOG.map((at, k) => "<tr><td>" + when(at) + '</td><td class="r ws-num">' + SERIES[ci][at].toFixed(1) + '</td><td class="r ws-num">' + temp(ci, at).toFixed(1) + "</td><td>" + c.wind[k] + "</td><td>" + tendWord(tendency(ci, at)) + "</td></tr>").join("");
    renderSetText();
    q(root, "[data-baro-sr]").textContent = "Needle at " + c.p + " hPa, on " + c.label.toLowerCase() + ". " + tendWord(d) + ".";
    sgEl.setAttribute("aria-label", "Storm glass: " + c.glass.toLowerCase() + ".");
    q(root, "[data-th]").setAttribute("aria-label", "Thermometer: " + deg(temp(ci, HOURS)) + ".");
  }

  /* ------------------------------------------------ barometer and thermometer */
  let lastJ = -1;
  function drawDial() {
    const a = ang(needle.x + lag.x);
    const j = tapT > 0 ? Math.sin(tapT * 70) * tapT * 3 : 0;
    needleEl.setAttribute("transform", "rotate(" + a.toFixed(2) + " 200 200)");
    shadowEl.setAttribute("transform", "translate(4 6) rotate(" + a.toFixed(2) + " 200 200)");
    setEl.setAttribute("transform", "rotate(" + ang(setH.x).toFixed(2) + " 200 200)");
    if (j !== lastJ) glassG.setAttribute("transform", "translate(" + j.toFixed(2) + " " + (j * 0.4).toFixed(2) + ")");
    lastJ = j;
    knob.style.setProperty("--rot", (setH.x * 6).toFixed(1) + "deg");
    const top = ty(Math.max(-10, Math.min(40, merc.x)));
    colEl.setAttribute("y", top.toFixed(2));
    colEl.setAttribute("height", (352 - top).toFixed(2));
  }

  /* ------------------------------------------------ storm glass (canvas) */
  let sgCtx: CanvasRenderingContext2D | null = null;
  let geo = { w: 1, h: 1, l: 0, r: 1, t: 0, b: 1, lt: 0, cx: 0, rr: 1 };
  let segs: number[][] = [];
  let stars: number[][] = [];
  let flakes: number[][] = [];
  let drawn = [-1, -1, -1, -1];
  function buildGlass() {
    sgCtx = fitCanvas(sgCanvas, o.demo ? 1.25 : 2);
    const [w, h] = size(sgCanvas);
    const cx = w / 2;
    const tw = Math.min(58, w * 0.5);
    const t = 34;
    const b = h - 34;
    geo = { w, h, l: cx - tw / 2, r: cx + tw / 2, t, b, lt: t + 22, cx, rr: tw / 2 };
    const R = rng(seed + 77);
    segs = [];
    const grow = (x0: number, y0: number, a0: number, len: number, b0: number, span: number) => {
      let x = x0;
      let y = y0;
      let a = a0;
      const steps = Math.max(3, Math.round(len / 4.5));
      for (let s = 0; s < steps; s++) {
        const nx = x + Math.cos(a) * 4.5;
        const ny = y + Math.sin(a) * 4.5;
        const birth = b0 + (s / steps) * span;
        segs.push([x, y, nx, ny, birth, 1]);
        const tl = (1 - s / steps) * 8.5 + 2.5;
        if (s > 0 && s % 2 === 0) {
          for (const side of [-1, 1]) {
            const ta = a + side * 0.95;
            const ex = nx + Math.cos(ta) * tl;
            const ey = ny + Math.sin(ta) * tl;
            segs.push([nx, ny, ex, ey, birth + 0.03, 0]);
            if (tl > 7) segs.push([(nx + ex) / 2, (ny + ey) / 2, (nx + ex) / 2 + Math.cos(ta - side * 0.8) * tl * 0.35, (ny + ey) / 2 + Math.sin(ta - side * 0.8) * tl * 0.35, birth + 0.05, 0]);
          }
        }
        x = nx;
        y = ny;
        a += (R() - 0.5) * 0.24;
        if (x < geo.l + 8) a += 0.12;
        if (x > geo.r - 8) a -= 0.12;
      }
    };
    for (let f = 0; f < 5; f++) grow(geo.l + 8 + R() * (tw - 16), b - geo.rr * 0.5 - R() * 6, -Math.PI / 2 + (R() - 0.5) * 0.5, (b - geo.lt) * (0.36 + R() * 0.46), f * 0.025, 0.8);
    for (let f = 0; f < 3; f++) grow(geo.l + 10 + R() * (tw - 20), geo.lt + 2, Math.PI / 2 + (R() - 0.5) * 0.4, (b - geo.lt) * (0.16 + R() * 0.16), 0.5 + f * 0.05, 0.45);
    stars = Array.from({ length: 34 }, () => [geo.l + 5 + R() * (tw - 10), geo.lt + 14 + R() * (b - geo.lt - 60), 1.4 + R() * 2.6, R() * Math.PI, R() * 0.85]);
    flakes = Array.from({ length: 120 }, () => {
      const u = R() * 2 - 1;
      return [geo.cx + u * (tw / 2 - 4), b - 3 - R() * 22 * (1 - u * u), 1.2 + R() * 2.4, R() * Math.PI, R()];
    });
    drawn = [-1, -1, -1, -1];
  }
  function tube(g: CanvasRenderingContext2D) {
    g.beginPath();
    g.moveTo(geo.l, geo.t);
    g.lineTo(geo.l, geo.b - geo.rr);
    g.arc(geo.cx, geo.b - geo.rr, geo.rr, Math.PI, 0, true);
    g.lineTo(geo.r, geo.t);
    g.closePath();
  }
  function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function brass(g: CanvasRenderingContext2D, x0: number, x1: number): CanvasGradient {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, "#5e4116");
    gr.addColorStop(0.3, "#f3d68f");
    gr.addColorStop(0.55, "#b8893b");
    gr.addColorStop(1, "#4f3610");
    return gr;
  }
  function drawGlass() {
    const g = sgCtx;
    if (!g) return;
    drawn = lv.slice();
    const { w, h, l, r, t, b, lt, cx } = geo;
    const [heap, starL, fern, haze] = lv;
    g.clearRect(0, 0, w, h);
    // Mahogany backboard with a soft lamp falloff.
    const bx = l - 26;
    const bw = r - l + 52;
    rrect(g, bx, 2, bw, h - 4, 9);
    const wood = g.createLinearGradient(bx, 0, bx + bw, 0);
    wood.addColorStop(0, "#3c1a0c");
    wood.addColorStop(0.45, "#6a3219");
    wood.addColorStop(1, "#33160a");
    g.fillStyle = wood;
    g.fill();
    const lamp = g.createRadialGradient(cx - 10, h * 0.18, 4, cx, h * 0.4, h * 0.75);
    lamp.addColorStop(0, "rgba(255,200,140,.22)");
    lamp.addColorStop(1, "rgba(0,0,0,.25)");
    g.fillStyle = lamp;
    g.fill();
    g.strokeStyle = "rgba(255,210,160,.16)";
    g.lineWidth = 1;
    g.stroke();
    g.save();
    g.globalAlpha = 0.18;
    g.strokeStyle = "#1c0b04";
    const wr = rng(seed + 9);
    for (let i = 0; i < 9; i++) {
      const x = bx + 4 + wr() * (bw - 8);
      g.beginPath();
      g.moveTo(x, 4);
      g.bezierCurveTo(x + (wr() - 0.5) * 10, h * 0.3, x + (wr() - 0.5) * 10, h * 0.7, x + (wr() - 0.5) * 6, h - 4);
      g.stroke();
    }
    g.restore();
    // Inside the tube: dark, so the white crystals read; a faint straw tint and the milky haze.
    tube(g);
    g.save();
    g.clip();
    const inside = g.createLinearGradient(l, 0, r, 0);
    inside.addColorStop(0, "rgba(10,5,2,.55)");
    inside.addColorStop(0.5, "rgba(30,18,8,.35)");
    inside.addColorStop(1, "rgba(10,5,2,.6)");
    g.fillStyle = inside;
    g.fillRect(l, t, r - l, b - t);
    const liq = g.createLinearGradient(0, lt, 0, b);
    liq.addColorStop(0, "rgba(226,204,140,.16)");
    liq.addColorStop(1, "rgba(190,160,90,.24)");
    g.fillStyle = liq;
    g.fillRect(l, lt, r - l, b - lt);
    if (haze > 0.01) {
      const hz = g.createLinearGradient(0, lt, 0, b);
      hz.addColorStop(0, "rgba(235,232,222," + (0.1 * haze).toFixed(3) + ")");
      hz.addColorStop(0.55, "rgba(235,232,222," + (0.42 * haze).toFixed(3) + ")");
      hz.addColorStop(1, "rgba(235,232,222," + (0.22 * haze).toFixed(3) + ")");
      g.fillStyle = hz;
      g.fillRect(l, lt, r - l, b - lt);
    }
    g.strokeStyle = "rgba(252,251,246,.92)";
    g.lineCap = "round";
    // The heap of settled crystals at the foot.
    g.lineWidth = 0.9;
    g.beginPath();
    flakes.forEach((fl) => {
      if (fl[4] > heap) return;
      const dx = Math.cos(fl[3]) * fl[2];
      const dy = Math.sin(fl[3]) * fl[2];
      g.moveTo(fl[0] - dx, fl[1] - dy);
      g.lineTo(fl[0] + dx, fl[1] + dy);
      g.moveTo(fl[0] - dy * 0.6, fl[1] + dx * 0.6);
      g.lineTo(fl[0] + dy * 0.6, fl[1] - dx * 0.6);
    });
    g.stroke();
    // Feathery fronds, grown segment by segment.
    for (const main of [1, 0]) {
      g.beginPath();
      segs.forEach((sg) => {
        if (sg[5] !== main || fern <= sg[4]) return;
        const k = Math.min(1, (fern - sg[4]) / 0.05);
        g.moveTo(sg[0], sg[1]);
        g.lineTo(sg[0] + (sg[2] - sg[0]) * k, sg[1] + (sg[3] - sg[1]) * k);
      });
      // A soft halo first, then the crisp crystal.
      g.globalAlpha = 0.14;
      g.lineWidth = main ? 3.2 : 2;
      g.stroke();
      g.globalAlpha = 1;
      g.lineWidth = main ? 1.15 : 0.6;
      g.stroke();
    }
    // Small six-pointed stars adrift.
    stars.forEach((st) => {
      const a = Math.max(0, Math.min(1, (starL - st[4]) / 0.15));
      if (a <= 0) return;
      g.globalAlpha = a;
      g.lineWidth = 0.8;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const an = st[3] + (k * Math.PI) / 3;
        g.moveTo(st[0] - Math.cos(an) * st[2], st[1] - Math.sin(an) * st[2]);
        g.lineTo(st[0] + Math.cos(an) * st[2], st[1] + Math.sin(an) * st[2]);
      }
      g.stroke();
    });
    g.globalAlpha = 1;
    // Meniscus and the air gap above the liquid.
    g.strokeStyle = "rgba(255,240,200,.45)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(l, lt - 2);
    g.quadraticCurveTo(cx, lt + 3, r, lt - 2);
    g.stroke();
    g.restore();
    // Glass: two vertical highlights and the outline.
    tube(g);
    g.save();
    g.clip();
    const hl = g.createLinearGradient(l, 0, r, 0);
    hl.addColorStop(0, "rgba(255,255,255,0)");
    hl.addColorStop(0.12, "rgba(255,255,255,.5)");
    hl.addColorStop(0.22, "rgba(255,255,255,.04)");
    hl.addColorStop(0.8, "rgba(255,255,255,0)");
    hl.addColorStop(0.88, "rgba(255,255,255,.2)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = hl;
    g.fillRect(l, t, r - l, b - t);
    g.restore();
    tube(g);
    g.strokeStyle = "rgba(255,248,230,.4)";
    g.lineWidth = 1.2;
    g.stroke();
    // Brass cap on top and the cup that holds the foot.
    rrect(g, l - 5, t - 16, r - l + 10, 20, 4);
    g.fillStyle = brass(g, l - 5, r + 5);
    g.fill();
    g.fillStyle = "rgba(60,38,10,.35)";
    g.fillRect(l - 5, t - 1, r - l + 10, 2);
    rrect(g, l - 7, b - 18, r - l + 14, 26, 8);
    g.fillStyle = brass(g, l - 7, r + 7);
    g.fill();
    g.strokeStyle = "rgba(60,38,10,.4)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(l - 7, b - 11);
    g.lineTo(r + 7, b - 11);
    g.stroke();
    [10, h - 10].forEach((y) => {
      const sr = g.createRadialGradient(cx - 1.4, y - 1.4, 0.4, cx, y, 4.2);
      sr.addColorStop(0, "#fff3c8");
      sr.addColorStop(0.5, "#c39543");
      sr.addColorStop(1, "#5e4216");
      g.fillStyle = sr;
      g.beginPath();
      g.arc(cx, y, 4, 0, Math.PI * 2);
      g.fill();
    });
  }

  /* ------------------------------------------------ drum barograph (SVG) */
  let bg = { w: 1, h: 1, pl: 0, pr: 1, top: 0, bot: 1, cl: 0, cr: 1, yT: 0, yB: 1, yc: 0, R: 1, k: 1 };
  let paperG: SVGGElement | null = null;
  let traceEl: SVGPathElement | null = null;
  let ghostEl: SVGPathElement | null = null;
  let armEl: SVGLineElement | null = null;
  let penEl: SVGGElement | null = null;
  let stackEl: SVGGElement | null = null;
  let markEl: SVGCircleElement | null = null;
  function bY(p: number): number {
    return bg.yB - ((p - PLO) / (PHI - PLO)) * (bg.yB - bg.yT);
  }
  /** The pen swings on an arm, so every line of constant time is an arc around the pivot. */
  function sag(y: number): number {
    const d = y - bg.yc;
    return bg.R - Math.sqrt(Math.max(0, bg.R * bg.R - d * d));
  }
  function bX(t: number): number {
    return bg.cl + t * bg.k;
  }
  function valAt(s: number[], t: number): number {
    const i = Math.max(0, Math.min(HOURS - 1, Math.floor(t)));
    return s[i] + (s[i + 1] - s[i]) * Math.max(0, Math.min(1, t - i));
  }
  function inkPath(s: number[], from: number, to: number): string {
    let d = "";
    for (let t = from; t <= to + 0.999; t++) {
      const tt = Math.min(t, to);
      const y = bY(valAt(s, tt));
      d += (d ? "L" : "M") + (bX(tt) - sag(y)).toFixed(1) + " " + y.toFixed(1);
      if (tt === to) break;
    }
    return d;
  }
  function renderBaro() {
    const [w, h] = size(bgEl);
    const top = 9;
    const bot = h - 9;
    // The arm must reach the whole paper height, so its length is set by the height first.
    const rMin = (bot - top) * 0.62;
    const mech = Math.max(rMin + 6, Math.min(196, w * 0.22));
    const pl = 6;
    const pr = w - mech;
    const yT = top + 30;
    const yB = bot - 12;
    bg = { w, h, pl, pr, top, bot, cl: pl + 42, cr: pr - 12, yT, yB, yc: (yT + yB) / 2, R: Math.max(rMin, mech * 0.86 + 12), k: 1 };
    bg.k = (bg.cr - bg.cl) / HOURS;
    const arc = (t: number) => {
      let d = "";
      for (let k = 0; k <= 8; k++) {
        const y = top + ((bot - top) * k) / 8;
        d += (k ? "L" : "M") + (bX(t) - sag(y)).toFixed(1) + " " + y.toFixed(1);
      }
      return d;
    };
    let gm = "";
    let gM = "";
    let labels = "";
    for (let t = -54; t <= HOURS + 12; t += 2) {
      const hh = (((t + 18) % 24) + 24) % 24;
      if (hh === 0) gM += arc(t);
      else gm += arc(t);
      if (hh === 12) {
        const di = Math.floor((t + 18) / 24);
        if (di >= 0 && di < 7) labels += '<text class="ws-gd" x="' + (bX(t) - sag(top + 18)).toFixed(1) + '" y="' + (top + 18) + '" text-anchor="middle">' + DAYS[di] + "</text>";
      }
    }
    for (let p = PLO; p <= PHI; p += 2.5) {
      const y = bY(p).toFixed(1);
      if (p % 10 === 0) gM += "M" + bX(-60) + " " + y + "H" + bX(HOURS + 14);
      else gm += "M" + bX(-60) + " " + y + "H" + bX(HOURS + 14);
    }
    let scale = "";
    for (let p = 970; p <= 1040; p += 10) scale += '<text class="ws-bax" x="' + (pl + 8) + '" y="' + (bY(p) + 3.3).toFixed(1) + '">' + p + "</text>";
    const px = bg.cr + bg.R;
    bgEl.innerHTML =
      '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs>' +
      '<clipPath id="' + gid + 'clip"><rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '"/></clipPath>' +
      '<linearGradient id="' + gid + 'drum" x1="0" x2="1"><stop offset="0" stop-color="#2b1606" stop-opacity=".5"/><stop offset=".14" stop-color="#2b1606" stop-opacity="0"/><stop offset=".86" stop-color="#2b1606" stop-opacity="0"/><stop offset="1" stop-color="#2b1606" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="' + gid + 'drumv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#2b1606" stop-opacity="0"/><stop offset="1" stop-color="#2b1606" stop-opacity=".18"/></linearGradient>' +
      '<linearGradient id="' + gid + 'cap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc9a"/><stop offset=".5" stop-color="#b6873a"/><stop offset="1" stop-color="#5e4116"/></linearGradient>' +
      "</defs>" +
      '<rect x="' + (pl - 2) + '" y="' + (top - 6) + '" width="' + (pr - pl + 4) + '" height="7" rx="2" fill="url(#' + gid + 'cap)"/>' +
      '<rect x="' + (pl - 2) + '" y="' + (bot - 1) + '" width="' + (pr - pl + 4) + '" height="7" rx="2" fill="url(#' + gid + 'cap)"/>' +
      '<g clip-path="url(#' + gid + 'clip)"><rect class="ws-paper" x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '"/>' +
      '<g data-paper><path class="ws-gm" d="' + gm + '"/><path class="ws-gM" d="' + gM + '"/>' + labels + '<path class="ws-ghost" data-ghost/><path class="ws-ink" data-trace/></g>' +
      '<rect x="' + pl + '" y="' + top + '" width="36" height="' + (bot - top) + '" fill="#f4efe1" fill-opacity=".88"/>' + scale +
      '<circle class="ws-mark" r="4" cx="-20" cy="-20" data-mark/>' +
      '<rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '" fill="url(#' + gid + 'drum)"/><rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '" fill="url(#' + gid + 'drumv)"/></g>' +
      '<rect x="' + (pr + 10) + '" y="' + (bot - 8) + '" width="' + (w - pr - 16) + '" height="10" rx="3" fill="url(#' + gid + 'cap)"/>' +
      '<g data-stack></g>' +
      '<line data-arm x1="' + px.toFixed(1) + '" y1="' + bg.yc.toFixed(1) + '" stroke="url(#' + gid + 'cap)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g data-pen><path d="M0 0L9 -3.2L9 3.2Z" fill="#3a2a12"/><rect x="9" y="-3.5" width="7" height="7" rx="1.5" fill="url(#' + gid + 'cap)"/></g>' +
      screw(Math.round(px), Math.round(bg.yc), 6) +
      "</svg>";
    paperG = bgEl.querySelector("[data-paper]");
    traceEl = bgEl.querySelector("[data-trace]");
    ghostEl = bgEl.querySelector("[data-ghost]");
    armEl = bgEl.querySelector("[data-arm]");
    penEl = bgEl.querySelector("[data-pen]");
    stackEl = bgEl.querySelector("[data-stack]");
    markEl = bgEl.querySelector("[data-mark]");
    // On a narrow screen the chart scrolls sideways: start at today, where the pen is.
    const sc = bgEl.parentElement;
    if (sc) sc.scrollLeft = sc.scrollWidth;
    const s = SERIES[state.cond];
    const lowest = Math.min(...s);
    bgEl.setAttribute("aria-label", "Barograph trace for the last seven days, from " + s[0].toFixed(0) + " to " + s[HOURS].toFixed(0) + " hPa, lowest " + lowest.toFixed(0) + ". Arrow keys read every three hours.");
    updateBaro();
  }
  function updateBaro() {
    if (!paperG || !traceEl || !ghostEl || !armEl || !penEl || !stackEl || !markEl) return;
    const off = (HOURS - pen.head) * bg.k;
    paperG.setAttribute("transform", "translate(" + off.toFixed(2) + " 0)");
    const s = pen.phase === 1 ? SERIES[pen.ghost] : SERIES[state.cond];
    traceEl.setAttribute("d", inkPath(s, 0, pen.phase === 1 ? HOURS : pen.head));
    ghostEl.setAttribute("d", pen.ghostA > 0.01 && pen.phase !== 1 ? inkPath(SERIES[pen.ghost], 120, HOURS) : "");
    ghostEl.style.opacity = String(pen.ghostA);
    const p = valAt(s, pen.head);
    const py = bY(p);
    const tx = bg.cr - sag(py);
    const pvx = bg.cr + bg.R;
    armEl.setAttribute("x2", (tx + 14).toFixed(1));
    armEl.setAttribute("y2", (py + ((bg.yc - py) * 14) / bg.R).toFixed(1));
    penEl.setAttribute("transform", "translate(" + tx.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + ((Math.atan2(bg.yc - py, pvx - tx) * 180) / Math.PI).toFixed(1) + ")");
    // Aneroid capsules: lower pressure, taller stack.
    const sx = bg.cr + bg.R * 0.5;
    const hc = 7 + ((PHI - p) / (PHI - PLO)) * 4;
    let st = "";
    let y = bg.bot - 8;
    for (let i = 0; i < 6; i++) {
      st += '<ellipse cx="' + sx.toFixed(1) + '" cy="' + (y - hc / 2).toFixed(1) + '" rx="' + (bg.R * 0.2 + 6).toFixed(1) + '" ry="' + (hc / 2).toFixed(1) + '" fill="url(#' + gid + 'cap)" stroke="#4f3610" stroke-width=".6"/>';
      y -= hc - 1;
    }
    const armY = bg.yc + ((py - bg.yc) * (pvx - sx)) / (pvx - tx);
    st += '<line x1="' + sx.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + armY.toFixed(1) + '" stroke="#8a6226" stroke-width="1.6"/>';
    stackEl.innerHTML = st;
    if (state.hover >= 0) {
      const t = state.hover * 3;
      const sy = bY(SERIES[state.cond][t]);
      markEl.setAttribute("cx", (bX(t) + off - sag(sy)).toFixed(1));
      markEl.setAttribute("cy", sy.toFixed(1));
      markEl.style.opacity = "1";
    } else markEl.style.opacity = "0";
  }
  function baroTip(i: number, kb: boolean) {
    state.hover = i;
    updateBaro();
    const t = i * 3;
    const v = SERIES[state.cond][t];
    const sy = bY(v);
    const d = t >= 3 ? tendency(state.cond, t) : 0;
    showTip(host, tip, bgEl, bX(t) - sag(sy), sy, "<strong>" + when(t) + "</strong><div><span>Pressure</span><b>" + v.toFixed(1) + " hPa</b></div><div><span>3-hour change</span><b>" + (d >= 0 ? "+" : "\u2212") + Math.abs(d).toFixed(1) + "</b></div>");
    if (kb) announce(host, when(t) + ", " + v.toFixed(1) + " hectopascals, " + tendWord(d).toLowerCase());
  }
  scrub(bgEl, () => HOURS / 3 + 1, (fx) => Math.round(((fx * bg.w - bg.cl) / (bg.cr - bg.cl)) * (HOURS / 3)), baroTip, () => {
    state.hover = -1;
    hideTip(tip);
    updateBaro();
  });

  /* ------------------------------------------------ motion */
  function spring(sp: WsSpring, k: number, c: number, dt: number) {
    sp.v += (k * (sp.to - sp.x) - c * sp.v) * dt;
    sp.x += sp.v * dt;
  }
  function snap() {
    [needle, lag, setH, merc].forEach((sp) => {
      sp.x = sp.to;
      sp.v = 0;
    });
    CONDS[state.cond].lv.forEach((v, i) => (lv[i] = v));
    pen.head = HOURS;
    pen.phase = 0;
    pen.ghostA = 0;
    tapT = 0;
  }
  function drawAll() {
    drawDial();
    drawGlass();
    updateBaro();
  }
  if (still) snap();

  /* ------------------------------------------------ interactions */
  function setCond(ci: number) {
    if (ci === state.cond) return;
    pen.ghost = pen.phase === 0 ? state.cond : pen.ghost;
    state.cond = ci;
    needle.to = CONDS[ci].p;
    lag.to = stick(ci);
    merc.to = temp(ci, HOURS);
    pen.phase = 1;
    pen.ghostA = 0.55;
    changeT = 0;
    qa(root, "[data-cond]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.cond) === ci)));
    renderSide();
    renderBaro();
    if (still) {
      snap();
      drawAll();
    }
    announce(host, CONDS[ci].label + ": " + CONDS[ci].p + " hectopascals, " + tendWord(tendency(ci, HOURS)).toLowerCase() + ". Storm glass: " + CONDS[ci].glass.toLowerCase() + ".");
  }
  function tapGlass() {
    const before = needle.x + lag.x;
    if (Math.abs(lag.to) < 0.05) lag.v += 7;
    lag.to = 0;
    tapT = 0.42;
    if (still) {
      snap();
      drawAll();
    }
    announce(host, Math.abs(lag.x - lag.to) > 0.2 || Math.abs(before - CONDS[state.cond].p) > 0.2 ? "Tapped the glass: the needle moved to " + CONDS[state.cond].p + " hPa." : "Tapped the glass: the needle holds at " + CONDS[state.cond].p + " hPa.");
  }
  function moveSet(p: number) {
    setH.to = Math.max(LO, Math.min(HI, Math.round(p)));
    renderSetText();
    if (still) {
      setH.x = setH.to;
      drawDial();
    }
  }
  function onClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const c = t.closest("[data-cond]") as HTMLElement | null;
    if (c) setCond(Number(c.dataset.cond));
    else if (t.closest("[data-tap]")) tapGlass();
    else if (t.closest("[data-sethand]")) {
      moveSet(CONDS[state.cond].p);
      announce(host, "Set hand moved to " + Math.round(setH.to) + " hPa.");
    }
  }
  function dialP(e: PointerEvent): number {
    const r = baroEl.getBoundingClientRect();
    let a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    if (a > 180) a -= 360;
    a = Math.max(-140, Math.min(140, a));
    return LO + ((a + 140) / 280) * (HI - LO);
  }
  function onDown(e: PointerEvent) {
    state.drag = true;
    baroEl.classList.add("is-drag");
    baroEl.setPointerCapture(e.pointerId);
    moveSet(dialP(e));
  }
  function onMove(e: PointerEvent) {
    if (state.drag) moveSet(dialP(e));
  }
  function onUp() {
    state.drag = false;
    baroEl.classList.remove("is-drag");
  }
  function onKnobKey(e: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
    if (e.key in steps) moveSet(setH.to + steps[e.key]);
    else if (e.key === "Home") moveSet(LO);
    else if (e.key === "End") moveSet(HI);
    else return;
    e.preventDefault();
  }
  host.addEventListener("click", onClick);
  baroEl.addEventListener("pointerdown", onDown);
  baroEl.addEventListener("pointermove", onMove);
  baroEl.addEventListener("pointerup", onUp);
  baroEl.addEventListener("pointercancel", onUp);
  knob.addEventListener("keydown", onKnobKey);

  renderSide();
  buildGlass();
  renderBaro();
  drawAll();
  const stopResize = onResize(host, () => {
    buildGlass();
    renderBaro();
    drawGlass();
  });

  /* ------------------------------------------------ one orchestrated change: needle, spirit, crystals, then the pen */
  let demoAt = 1.6;
  let demoStep = 0;
  const DEMO = [2, 1, 0];
  const stopTicker = startTicker(host, !still, (time, dt) => {
    if (!dt) return;
    changeT += dt;
    const n = dt > 0.02 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const h = dt / n;
      spring(needle, 13, 3.3, h);
      spring(lag, 70, 7.5, h);
      spring(setH, 34, 8.5, h);
      if (changeT > 0.25) spring(merc, 9, 4.3, h);
    }
    if (tapT > 0) tapT = Math.max(0, tapT - dt);
    if (changeT > 0.45) {
      const target = CONDS[state.cond].lv;
      const k = 1 - Math.exp(-dt * 0.9);
      for (let i = 0; i < 4; i++) lv[i] += (target[i] - lv[i]) * k;
    }
    if (pen.phase === 1) {
      pen.head -= dt * 100;
      if (pen.head <= 120) {
        pen.head = 120;
        pen.phase = 2;
      }
    } else if (pen.phase === 2 && changeT > 0.7) {
      pen.head = Math.min(HOURS, pen.head + dt * 21);
      if (pen.head >= HOURS) pen.phase = 0;
    }
    if (pen.phase !== 1 && pen.ghostA > 0) pen.ghostA = Math.max(0, pen.ghostA - dt * 0.22);
    drawDial();
    if (lv.some((v, i) => Math.abs(v - drawn[i]) > 0.002)) drawGlass();
    if (pen.phase !== 0 || pen.ghostA > 0) updateBaro();
    if (o.demo && time > demoAt) {
      if (demoStep % 2 === 0) {
        setCond(DEMO[(demoStep / 2) % DEMO.length]);
        demoAt = time + 3.6;
      } else {
        tapGlass();
        demoAt = time + 2.4;
      }
      demoStep++;
    }
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    baroEl.removeEventListener("pointerdown", onDown);
    baroEl.removeEventListener("pointermove", onMove);
    baroEl.removeEventListener("pointerup", onUp);
    baroEl.removeEventListener("pointercancel", onUp);
    knob.removeEventListener("keydown", onKnobKey);
    root.innerHTML = "";
  };
}
// </engine>

export default function Preview(props: PreviewProps) {
  return <DashFrame {...props} mount={mountWeatherStation} spec={spec} />;
}
