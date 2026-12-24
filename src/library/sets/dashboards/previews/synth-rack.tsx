"use client";

import type { PreviewProps } from "../../../preview-registry";
import { spec } from "../entries/synth-rack";
import { DashFrame } from "./_frame";

const STYLES = spec.styles;

// <engine> Generated from entries/synth-rack.ts (engine + shared kit): edit it there, then re-sync.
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

/** Smooth random walk of `n` values around `base`. */
function walk(rand: () => number, n: number, base: number, wobble: number, trend: number): number[] {
  const out: number[] = [];
  let v = base;
  let vel = 0;
  for (let i = 0; i < n; i++) {
    vel = vel * 0.7 + (rand() - 0.5) * wobble;
    v = Math.max(base * 0.15, v + vel + trend);
    out.push(v);
  }
  return out;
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

function signed(v: number, digits: number = 1): string {
  return (v >= 0 ? "+" : "\u2212") + Math.abs(v * 100).toFixed(digits) + "%";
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

/** Synth rack: a music-streaming creator dashboard built as a modular synth. Sample data only. */
function mountSynthRack(root: HTMLElement, o: DashOptions): () => void {
  injectStyles("dl-synth-rack", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const gradId = uid("sr-wg-");

  /* ------------------------------------------------ sample data */
  const RANGES = [{ label: "7D", n: 7 }, { label: "28D", n: 28 }, { label: "90D", n: 90 }];
  const REGIONS = ["All", "N. America", "Europe", "LatAm", "Asia-Pac"];
  const SOURCES = ["All", "Playlists", "Search", "Radio", "Profile"];
  const REGION_SHARE = [1, 0.34, 0.31, 0.2, 0.15];
  const SOURCE_SHARE = [1, 0.46, 0.18, 0.21, 0.15];
  const TRACKS = ["Glass Harbour", "Night Bus", "Saltwater Static", "Low Orbit", "Paper Moons", "Afterglow FM"];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const CABLE_COLORS = [o.accent, "#ffd23f", "#38c8ff", "#ff5c8a", "#9cff57"];
  const state = { range: 1, region: 0, source: 0, waveHover: -1, seqHover: -1 };

  function key() {
    return seed + state.range * 7919 + state.region * 104729 + state.source * 1299709;
  }
  /** Streams per day for the current range and filters. */
  function series(offset: number): number[] {
    const n = RANGES[state.range].n;
    const r = rng(key() + offset);
    const scale = REGION_SHARE[state.region] * SOURCE_SHARE[state.source];
    const days = walk(r, n, 52000, 6000, 260);
    return days.map((v, i) => v * scale * (1 + 0.16 * Math.sin(((i + 2) / 7) * Math.PI * 2)));
  }
  function totals() {
    const cur = series(0);
    const prev = series(17);
    const r = rng(key() + 3);
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    const streams = sum(cur);
    const prevStreams = sum(prev) * (0.86 + r() * 0.1);
    const listeners = streams * (0.31 + r() * 0.04);
    const saves = streams * (0.052 + r() * 0.01);
    const followers = saves * (0.21 + r() * 0.05);
    const k = streams / prevStreams;
    return [
      { id: "streams", label: "Streams", value: streams, delta: k - 1 },
      { id: "listeners", label: "Listeners", value: listeners, delta: k * (0.97 + r() * 0.05) - 1 },
      { id: "saves", label: "Saves", value: saves, delta: k * (0.95 + r() * 0.12) - 1 },
      { id: "followers", label: "New followers", value: followers, delta: k * (0.9 + r() * 0.2) - 1 },
    ];
  }
  function tracks() {
    const r = rng(key() + 11);
    const total = totals()[0].value;
    let left = 1;
    return TRACKS.map((name, i) => {
      const share = i === TRACKS.length - 1 ? left * 0.4 : left * (0.24 + r() * 0.16);
      left -= share;
      return { name, streams: total * share, saves: total * share * (0.04 + r() * 0.04), skip: 0.12 + r() * 0.2 };
    }).sort((a, b) => b.streams - a.streams);
  }
  /** Listening intensity by weekday and hour, 0..1. */
  function grid(): number[] {
    const r = rng(key() + 29);
    const out: number[] = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const evening = Math.exp(-Math.pow((h - 20.5) / 3.2, 2));
        const commute = 0.55 * Math.exp(-Math.pow((h - 8) / 1.6, 2)) * (d < 5 ? 1 : 0.3);
        const night = d >= 4 ? 0.45 * Math.exp(-Math.pow((h - 23.5) / 2.2, 2)) : 0;
        out.push(Math.min(1, 0.06 + evening * (d >= 4 ? 1 : 0.8) + commute + night + r() * 0.12));
      }
    }
    return out;
  }
  function ago(i: number, n: number): string {
    const d = n - 1 - i;
    return d === 0 ? "Today" : d === 1 ? "Yesterday" : d + " days ago";
  }

  /* ------------------------------------------------ shell */
  const screws = '<i class="sr-screw tl"></i><i class="sr-screw tr" style="--r:-20deg"></i><i class="sr-screw bl" style="--r:70deg"></i><i class="sr-screw br" style="--r:10deg"></i>';
  const jack = (id: string, label: string) => '<span class="sr-jack"><i data-jack="' + id + '"></i>' + label + "</span>";
  const NAV = [["scope", "Overview"], ["mixer", "Tracks"], ["seq", "Audience"], ["filter", "Sources"]];
  root.innerHTML =
    '<div class="sr-host"><div class="sr" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<div class="sr-rack" data-rack><div class="sr-rail"></div>' +
    '<header class="sr-mod sr-head">' + screws +
    '<div class="sr-brand"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 16c3 0 3-7 6-7s3 14 6 14 3-10 5-10 2 3 5 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><div><h1>' + esc(o.company) + '</h1><p>Creator dashboard, sample artist Nova Kestrel</p></div></div>' +
    '<nav class="sr-nav" aria-label="Modules">' + NAV.map((n, i) => '<button type="button" class="sr-push" data-goto="' + n[0] + '"' + (i === 0 ? ' aria-current="true"' : "") + "><i></i>" + n[1] + "</button>").join("") + "</nav>" +
    '<div class="sr-switch" role="group" aria-label="Date range"><span>Range</span>' + RANGES.map((r, i) => '<button type="button" class="sr-pos" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + "</button>").join("") + "</div></header>" +
    '<div class="sr-rail"></div><div class="sr-row sr-rowA">' +
    ["streams", "listeners", "saves", "followers"].map((id) => '<section class="sr-mod sr-kpi" data-kpi="' + id + '">' + screws + '<h2 class="sr-label" data-kl></h2><div class="sr-led"><s aria-hidden="true">8.88M</s><b class="sr-num" data-kv></b></div><div class="sr-delta"><span>vs prev.</span><b class="sr-num" data-kd></b></div><div class="sr-meter" data-km aria-hidden="true"></div><div class="sr-jacks">' + jack(id, "OUT") + "</div></section>").join("") +
    '<section class="sr-mod sr-scope" data-panel="scope">' + screws + '<div class="sr-scope-head"><h2 class="sr-label">Streams scope</h2><span data-scope-sub></span><b>One bar per day, height is streams</b></div><div class="sr-screen sr-plot" data-wave role="img"></div><div class="sr-jacks">' + jack("in1", "IN 1") + jack("in2", "IN 2") + "</div></section></div>" +
    '<div class="sr-rail"></div><div class="sr-row sr-rowB">' +
    '<section class="sr-mod" data-panel="filter">' + screws + '<h2 class="sr-label">Filter<small>turn to filter every module</small></h2><div class="sr-knobs">' +
    knob("region", "Region", REGIONS) + knob("source", "Source", SOURCES) + '</div><div class="sr-jacks sr-filter-out">' + jack("fout", "OUT") + "</div></section>" +
    '<section class="sr-mod" data-panel="mixer">' + screws + '<div class="sr-jacks" style="margin:0 0 6px">' + jack("min", "IN") + '</div><h2 class="sr-label">Track mixer<small>fader height is share of streams</small></h2><div class="sr-mixer" data-mixer></div></section>' +
    '<section class="sr-mod sr-seqmod" data-panel="seq">' + screws + '<div class="sr-scope-head"><h2 class="sr-label">Listening sequencer</h2><span>weekday by hour, brighter is more listening</span></div><div class="sr-screen sr-seq sr-plot" data-seq role="img"></div><div class="sr-jacks">' + jack("sin", "IN") + "</div></section></div>" +
    '<div class="sr-rail"></div><svg class="sr-cables" data-cables aria-hidden="true"></svg></div>' +
    '<p class="sr-foot">Sample data for a fictional label and artist.</p>' +
    '<div class="sr-tip" role="tooltip" hidden></div><div class="sr-sr" data-live aria-live="polite"></div></div></div>';

  function knob(id: string, label: string, opts: string[]): string {
    const n = opts.length;
    let marks = "";
    opts.forEach((t, i) => {
      const a = ((-135 + (270 * i) / (n - 1)) * Math.PI) / 180;
      marks += '<em data-mark="' + id + "-" + i + '" style="left:' + (59 + Math.sin(a) * 50).toFixed(1) + "px;top:" + (52 - Math.cos(a) * 42).toFixed(1) + 'px">' + t + "</em>";
    });
    return '<div class="sr-knob-wrap"><div class="sr-dial">' + marks + '<button type="button" class="sr-knob" role="slider" data-knob="' + id + '" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="0" aria-valuetext="' + opts[0] + '"></button></div><span>' + label + "</span></div>";
  }

  const host = q(root, ".sr");
  const rack = q(root, "[data-rack]");
  const tip = q(root, ".sr-tip");
  const waveEl = q(root, "[data-wave]");
  const seqEl = q(root, "[data-seq]");
  const cablesEl = q(root, "[data-cables]");

  /* ------------------------------------------------ KPI modules */
  function renderKpis() {
    totals().forEach((k) => {
      const m = q(root, '[data-kpi="' + k.id + '"]');
      q(m, "[data-kl]").textContent = k.label;
      q(m, "[data-kv]").textContent = fmt(k.value, 2);
      q(m, "[data-kd]").textContent = signed(k.delta);
      const lit = Math.max(1, Math.min(12, Math.round(6 + k.delta * 30)));
      let segs = "";
      for (let i = 0; i < 12; i++) segs += '<i class="' + (i < lit ? "on" : "") + (i >= 10 && i < lit ? " hot" : "") + '"></i>';
      q(m, "[data-km]").innerHTML = segs;
      m.setAttribute("aria-label", k.label + " " + fmt(k.value, 2) + ", " + signed(k.delta) + " against the previous period");
    });
  }

  /* ------------------------------------------------ waveform scope */
  let waveGeom = { w: 1, h: 1, n: 1, bw: 1 };
  function renderWave() {
    const data = series(0);
    const [w, h] = size(waveEl);
    const n = data.length;
    const padL = 40;
    const bw = (w - padL - 10) / n;
    waveGeom = { w, h, n, bw };
    const max = Math.max(...data) * 1.08;
    const mid = h / 2;
    const amp = h / 2 - 14;
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + o.accent + '" stop-opacity=".35"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity=".95"/></linearGradient></defs>';
    [0.5, 1].forEach((f) => {
      s += '<line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + (mid - amp * f) + '" y2="' + (mid - amp * f) + '"/><line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + (mid + amp * f) + '" y2="' + (mid + amp * f) + '"/>';
      s += '<text class="sr-ax" x="' + (padL - 6) + '" y="' + (mid - amp * f + 3) + '" text-anchor="end">' + fmt(max * f, 0) + "</text>";
    });
    s += '<line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + mid + '" y2="' + mid + '" style="stroke-opacity:2"/>';
    let d = "";
    const top: number[][] = [];
    data.forEach((v, i) => {
      const x = padL + i * bw + bw / 2;
      const a = Math.max(1.5, (v / max) * amp);
      const half = Math.max(0.6, Math.min(bw / 2 - (bw > 5 ? 1 : 0.2), 7));
      d += "M" + (x - half).toFixed(1) + " " + (mid - a).toFixed(1) + "h" + (half * 2).toFixed(1) + "v" + (a * 2).toFixed(1) + "h" + (-half * 2).toFixed(1) + "Z";
      top.push([x, mid - a]);
    });
    s += '<path fill="url(#' + gradId + ')" d="' + d + '"/><path class="sr-wave-line" d="' + smooth(top) + '"/>';
    const lab = n <= 7 ? 1 : n <= 28 ? 7 : 15;
    for (let i = n - 1; i >= 0; i -= lab) s += '<text class="sr-ax" x="' + (padL + i * bw + bw / 2) + '" y="' + (h - 3) + '" text-anchor="middle">' + (i === n - 1 ? "Today" : "-" + (n - 1 - i) + "d") + "</text>";
    if (state.waveHover >= 0) s += '<line class="sr-hair" x1="' + top[state.waveHover][0] + '" x2="' + top[state.waveHover][0] + '" y1="6" y2="' + (h - 14) + '"/>';
    waveEl.innerHTML = s + "</svg>";
    const total = data.reduce((a, b) => a + b, 0);
    waveEl.setAttribute("aria-label", "Streams per day for the last " + n + " days, " + fmt(total) + " in total. Arrow keys read each day.");
    q(root, "[data-scope-sub]").textContent = REGIONS[state.region] + ", " + SOURCES[state.source] + ", last " + RANGES[state.range].label;
  }
  function waveTip(i: number, kb: boolean) {
    state.waveHover = i;
    renderWave();
    const data = series(0);
    const v = data[i];
    const prev = i > 0 ? data[i - 1] : v;
    const x = 40 + i * waveGeom.bw + waveGeom.bw / 2;
    showTip(host, tip, waveEl, x, waveGeom.h / 2 - (v / (Math.max(...data) * 1.08)) * (waveGeom.h / 2 - 14),
      "<strong>" + ago(i, data.length) + "</strong><div><span>Streams</span><b>" + fmt(v) + "</b></div><div><span>Day on day</span><b>" + signed(v / prev - 1) + "</b></div>");
    if (kb) announce(host, ago(i, data.length) + ", " + Math.round(v) + " streams");
  }
  scrub(waveEl, () => RANGES[state.range].n, (fx) => Math.floor(((fx * waveGeom.w - 40) / (waveGeom.w - 50)) * waveGeom.n), waveTip, () => {
    state.waveHover = -1;
    hideTip(tip);
    renderWave();
  });

  /* ------------------------------------------------ mixer */
  function renderMixer() {
    const list = tracks();
    const top = list[0].streams;
    const total = list.reduce((a, t) => a + t.streams, 0);
    q(root, "[data-mixer]").innerHTML = list.map((t, i) => {
      const pos = 1 - (t.streams / top) * 0.86;
      let ticks = "";
      for (let k = 0; k <= 8; k++) ticks += '<i class="sr-tick" style="top:' + (4 + k * 11.5) + '%"></i>';
      return '<button type="button" class="sr-ch" data-track="' + i + '" aria-label="' + t.name + ", " + fmt(t.streams) + " streams, " + pct(t.streams / total, 0) + ' of total"><span class="sr-slot">' + ticks + '<i class="sr-cap" style="top:calc(8px + (100% - 16px) * ' + pos.toFixed(3) + ')"></i><i class="sr-vu" data-vu style="height:' + ((t.streams / top) * 80).toFixed(0) + '%"></i></span><b>' + t.name + '</b><span class="sr-num">' + fmt(t.streams) + "</span></button>";
    }).join("");
  }
  function mixerTip(btn: HTMLElement) {
    const t = tracks()[Number(btn.dataset.track)];
    const slot = q(btn, ".sr-slot");
    showTip(host, tip, slot, 18, 10, "<strong>" + t.name + "</strong><div><span>Streams</span><b>" + fmt(t.streams) + "</b></div><div><span>Saves</span><b>" + fmt(t.saves) + "</b></div><div><span>Skip rate</span><b>" + pct(t.skip, 0) + "</b></div>");
  }

  /* ------------------------------------------------ sequencer heatmap */
  let seqGeom = { x0: 34, y0: 6, cw: 1, ch: 1 };
  let playCol = -1;
  function renderSeq() {
    const g = grid();
    const [w, h] = size(seqEl);
    const x0 = 34;
    const y0 = 6;
    const cw = (w - x0 - 8) / 24;
    const ch = (h - y0 - 18) / 7;
    seqGeom = { x0, y0, cw, ch };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    if (playCol >= 0) s += '<rect class="sr-play" data-play x="' + (x0 + playCol * cw) + '" y="' + y0 + '" width="' + cw + '" height="' + ch * 7 + '"/>';
    for (let d = 0; d < 7; d++) {
      s += '<text class="sr-ax" x="' + (x0 - 6) + '" y="' + (y0 + d * ch + ch / 2 + 3) + '" text-anchor="end">' + DAYS[d] + "</text>";
      for (let hr = 0; hr < 24; hr++) {
        const v = g[d * 24 + hr];
        const x = x0 + hr * cw + 1;
        const y = y0 + d * ch + 1;
        s += '<rect class="sr-cell-bg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2"/>';
        s += '<rect class="sr-cell" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2" opacity="' + (0.08 + v * 0.92).toFixed(2) + '"/>';
      }
    }
    for (let hr = 0; hr < 24; hr += 3) s += '<text class="sr-ax" x="' + (x0 + hr * cw + cw / 2) + '" y="' + (h - 4) + '" text-anchor="middle">' + String(hr).padStart(2, "0") + "</text>";
    if (state.seqHover >= 0) {
      const d = Math.floor(state.seqHover / 24);
      const hr = state.seqHover % 24;
      s += '<rect class="sr-cur" x="' + (x0 + hr * cw + 0.5) + '" y="' + (y0 + d * ch + 0.5) + '" width="' + (cw - 1) + '" height="' + (ch - 1) + '" rx="2.5"/>';
    }
    seqEl.innerHTML = s + "</svg>";
    seqEl.setAttribute("aria-label", "Listening intensity by weekday and hour. Peak is weekday evenings. Arrow keys move through hours, up and down move through days.");
  }
  function seqTip(i: number, kb: boolean) {
    state.seqHover = i;
    renderSeq();
    const g = grid();
    const d = Math.floor(i / 24);
    const hr = i % 24;
    const label = DAYS[d] + " " + String(hr).padStart(2, "0") + ":00";
    const share = g[i] / g.reduce((a, b) => a + b, 0);
    showTip(host, tip, seqEl, seqGeom.x0 + (hr + 0.5) * seqGeom.cw, seqGeom.y0 + d * seqGeom.ch, "<strong>" + label + "</strong><div><span>Intensity</span><b>" + pct(g[i], 0) + "</b></div><div><span>Share of week</span><b>" + pct(share, 2) + "</b></div>");
    if (kb) announce(host, label + ", intensity " + pct(g[i], 0));
  }
  scrub(seqEl, () => 168, (fx, fy) => {
    const [w, h] = size(seqEl);
    const hr = Math.max(0, Math.min(23, Math.floor((fx * w - seqGeom.x0) / seqGeom.cw)));
    const d = Math.max(0, Math.min(6, Math.floor((fy * h - seqGeom.y0) / seqGeom.ch)));
    return d * 24 + hr;
  }, seqTip, () => {
    state.seqHover = -1;
    hideTip(tip);
    renderSeq();
  });
  seqEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const cur = state.seqHover < 0 ? 0 : state.seqHover;
    seqTip(Math.max(0, Math.min(167, cur + (e.key === "ArrowDown" ? 24 : -24))), true);
  }, true);

  /* ------------------------------------------------ patch cables */
  const CABLES = [["streams", "in1"], ["listeners", "in2"], ["saves", "min"], ["fout", "sin"], ["followers", "in1"]];
  let paths: SVGPathElement[] = [];
  function renderCables() {
    const s = scaleOf(rack);
    const rr = rack.getBoundingClientRect();
    const at = (id: string) => {
      const r = q(root, '[data-jack="' + id + '"]').getBoundingClientRect();
      return [(r.left - rr.left + r.width / 2) / s, (r.top - rr.top + r.height / 2) / s];
    };
    let svg = "";
    CABLES.forEach((c, i) => {
      const a = at(c[0]);
      const b = at(c[1]);
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const sag = Math.min(70, 22 + dist * 0.12);
      const lowest = Math.max(a[1], b[1]) + sag;
      const d = "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "C" + (a[0] + (b[0] - a[0]) * 0.2).toFixed(1) + " " + lowest.toFixed(1) + " " + (b[0] - (b[0] - a[0]) * 0.2).toFixed(1) + " " + lowest.toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
      const col = CABLE_COLORS[i % CABLE_COLORS.length];
      svg += '<path class="sr-cable-shadow" d="' + d + '"/><path class="sr-cable" data-cable="' + i + '" d="' + d + '" stroke="' + col + '"/><path class="sr-cable-hi" d="' + d + '"/>';
      [a, b].forEach((p) => {
        svg += '<circle class="sr-plug" cx="' + p[0] + '" cy="' + p[1] + '" r="7.5" fill="' + col + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="rgba(0,0,0,.45)"/>';
      });
      svg += '<circle class="sr-pulse" data-pulse="' + i + '" r="2.6" opacity="0"/>';
    });
    cablesEl.innerHTML = svg;
    paths = qa(cablesEl, "[data-cable]") as unknown as SVGPathElement[];
  }
  let burst = 0;
  function animateCables(time: number) {
    paths.forEach((p, i) => {
      const dot = cablesEl.querySelector('[data-pulse="' + i + '"]');
      if (!dot) return;
      const len = p.getTotalLength();
      const u = (time * (0.32 + burst * 0.8) + i * 0.27) % 1;
      const pt = p.getPointAtLength(u * len);
      dot.setAttribute("cx", pt.x.toFixed(1));
      dot.setAttribute("cy", pt.y.toFixed(1));
      dot.setAttribute("opacity", (Math.sin(u * Math.PI) * (0.75 + burst * 0.25)).toFixed(2));
    });
  }

  /* ------------------------------------------------ knobs */
  function setKnob(id: string, v: number, announceIt: boolean) {
    const opts = id === "region" ? REGIONS : SOURCES;
    const n = opts.length;
    v = (v + n) % n;
    if (id === "region") state.region = v;
    else state.source = v;
    const k = q(root, '[data-knob="' + id + '"]');
    k.style.setProperty("--a", (-135 + (270 * v) / (n - 1)) + "deg");
    k.setAttribute("aria-valuenow", String(v));
    k.setAttribute("aria-valuetext", opts[v]);
    qa(root, '[data-mark^="' + id + '-"]').forEach((m, i) => m.classList.toggle("on", i === v));
    if (announceIt) {
      burst = 1;
      renderAll();
      announce(host, opts[v] + " selected. All modules now show " + REGIONS[state.region] + ", " + SOURCES[state.source] + ".");
    }
  }
  qa(root, "[data-knob]").forEach((k) => {
    const id = k.dataset.knob || "region";
    let startY = 0;
    let startV = 0;
    let dragged = false;
    k.addEventListener("keydown", (e) => {
      const cur = id === "region" ? state.region : state.source;
      const max = (id === "region" ? REGIONS : SOURCES).length - 1;
      let v = -1;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") v = Math.min(max, cur + 1);
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") v = Math.max(0, cur - 1);
      if (e.key === "Home") v = 0;
      if (e.key === "End") v = max;
      if (v >= 0) {
        e.preventDefault();
        if (v !== cur) setKnob(id, v, true);
      }
    });
    k.addEventListener("pointerdown", (e) => {
      startY = e.clientY;
      startV = id === "region" ? state.region : state.source;
      dragged = false;
      k.setPointerCapture(e.pointerId);
    });
    k.addEventListener("pointermove", (e) => {
      if (!k.hasPointerCapture(e.pointerId)) return;
      const max = (id === "region" ? REGIONS : SOURCES).length - 1;
      const v = Math.max(0, Math.min(max, startV + Math.round((startY - e.clientY) / 22)));
      if (Math.abs(startY - e.clientY) > 4) dragged = true;
      if (v !== (id === "region" ? state.region : state.source)) setKnob(id, v, true);
    });
    k.addEventListener("click", () => {
      if (dragged) return;
      setKnob(id, (id === "region" ? state.region : state.source) + 1, true);
    });
  });

  /* ------------------------------------------------ wiring */
  function renderAll() {
    renderKpis();
    renderWave();
    renderMixer();
    renderSeq();
  }
  function onClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const nav = t.closest("[data-goto]") as HTMLElement | null;
    if (nav) {
      qa(root, "[data-goto]").forEach((b) => b.removeAttribute("aria-current"));
      nav.setAttribute("aria-current", "true");
      const panel = q(root, '[data-panel="' + nav.dataset.goto + '"]');
      panel.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      panel.classList.remove("is-flash");
      void panel.offsetWidth;
      panel.classList.add("is-flash");
      return;
    }
    const range = t.closest("[data-range]") as HTMLElement | null;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      burst = 1;
      renderAll();
      announce(host, "Showing the last " + RANGES[state.range].label);
    }
  }
  function onOver(e: Event) {
    const ch = (e.target as HTMLElement).closest("[data-track]") as HTMLElement | null;
    if (ch) mixerTip(ch);
  }
  function onOut(e: Event) {
    if ((e.target as HTMLElement).closest("[data-track]")) hideTip(tip);
  }
  host.addEventListener("click", onClick);
  host.addEventListener("pointerover", onOver);
  host.addEventListener("focusin", onOver);
  host.addEventListener("pointerout", onOut);
  host.addEventListener("focusout", onOut);

  setKnob("region", 0, false);
  setKnob("source", 0, false);
  renderAll();
  renderCables();
  const stopResize = onResize(host, () => {
    renderWave();
    renderSeq();
    renderCables();
  });

  let demoAt = 1;
  let demoIdx = 0;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    burst = Math.max(0, burst - dt * 0.8);
    animateCables(time);
    const col = Math.floor(time * 4) % 24;
    if (col !== playCol) {
      playCol = col;
      const pl = seqEl.querySelector("[data-play]");
      if (pl) pl.setAttribute("x", String(seqGeom.x0 + col * seqGeom.cw));
      else renderSeq();
    }
    qa(root, "[data-vu]").forEach((v, i) => {
      v.style.transform = "scaleY(" + (0.75 + 0.25 * Math.abs(Math.sin(time * (3 + i) + i))).toFixed(3) + ")";
      v.style.transformOrigin = "bottom";
    });
    if (o.demo && time > demoAt) {
      demoAt = time + 1.5;
      demoIdx = (demoIdx + 3) % RANGES[state.range].n;
      waveTip(demoIdx, false);
    }
  });
  if (still) animateCables(0.35);
  if (o.demo && still) requestAnimationFrame(() => waveTip(18, false));

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    host.removeEventListener("pointerover", onOver);
    host.removeEventListener("focusin", onOver);
    host.removeEventListener("pointerout", onOut);
    host.removeEventListener("focusout", onOut);
    root.innerHTML = "";
  };
}
// </engine>

export default function Preview(props: PreviewProps) {
  return <DashFrame {...props} mount={mountSynthRack} spec={spec} />;
}
