"use client";

import type { PreviewProps } from "../../../preview-registry";
import { spec } from "../entries/mission-control";
import { DashFrame } from "./_frame";

const STYLES = spec.styles;

// <engine> Generated from entries/mission-control.ts (engine + shared kit): edit it there, then re-sync.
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

/** "#4dff9a", 0.3 -> "rgba(77,255,154,0.3)". */
function rgbaHex(hex: string, a: number): string {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return "rgba(" + ((v >> 16) & 255) + "," + ((v >> 8) & 255) + "," + (v & 255) + "," + a + ")";
}

/** A per-mount id prefix, so SVG gradient and pattern ids never clash between two dashboards on one page. */
function uid(prefix: string): string {
  return prefix + Math.random().toString(36).slice(2, 8);
}

/** "00:05:07" from seconds. */
function hms(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const p = (n: number) => String(n).padStart(2, "0");
  return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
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

/** Mission Control: a launch-operations console. Every number is generated sample data. */
function mountMissionControl(root: HTMLElement, o: DashOptions): () => void {
  injectStyles("dl-mission-control", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const light = o.theme === "light";
  const fadeId = uid("mc-fade-");

  /* ------------------------------------------------ sample data: one fictional ascent */
  const EVENTS = [
    { t: 0, code: "LIFTOFF", label: "Liftoff" },
    { t: 72, code: "MAX-Q", label: "Max-Q" },
    { t: 158, code: "MECO", label: "Main engine cutoff" },
    { t: 205, code: "FAIRING", label: "Fairing separation" },
    { t: 520, code: "SECO", label: "Second engine cutoff" },
    { t: 590, code: "DEPLOY", label: "Payload deploy" },
  ];
  const T_END = 600;
  const TARGET_ALT = 212;
  const SUBS = ["Propulsion", "Avionics", "GNC", "Power", "Comms"];
  const UNITS = [
    ["Turbopump A", "Propulsion"], ["Turbopump B", "Propulsion"], ["Ullage pressure", "Propulsion"],
    ["Flight computer", "Avionics"], ["IMU 1", "Avionics"], ["IMU 2", "Avionics"],
    ["Star tracker", "GNC"], ["Reaction wheels", "GNC"], ["Battery bus", "Power"],
    ["Solar array", "Power"], ["S-band link", "Comms"], ["X-band link", "Comms"],
  ];
  const CHANNELS = [
    { name: "Chamber pressure", unit: "bar", sub: "Propulsion", base: 96, amp: 3.2, digits: 1, k: 0.3 },
    { name: "IMU vibration", unit: "g", sub: "Avionics", base: 1.8, amp: 0.55, digits: 2, k: 1.7 },
    { name: "Attitude rate", unit: "deg/s", sub: "GNC", base: 0.4, amp: 0.32, digits: 2, k: 2.9 },
    { name: "Bus voltage", unit: "V", sub: "Power", base: 28.1, amp: 0.24, digits: 2, k: 4.1 },
    { name: "Downlink SNR", unit: "dB", sub: "Comms", base: 14.5, amp: 2.1, digits: 1, k: 5.3 },
  ];
  const STATIONS = ["Kerrow Bay", "Altamesa", "Nordvik"];
  const RANGES = [
    { id: "24h", label: "24 h", n: 24, unit: "hour" },
    { id: "7d", label: "7 d", n: 28, unit: "6 h block" },
    { id: "30d", label: "30 d", n: 30, unit: "day" },
  ];
  const MESSAGES: Record<string, string[]> = {
    Propulsion: ["Chamber pressure steady at {a} bar", "Ullage {b} psi, inside limits", "Turbopump speed {c} krpm"],
    Avionics: ["Flight computer heartbeat {a} ms", "IMU cross-check delta {b} arcsec", "Voting triplex in agreement"],
    GNC: ["Attitude error {b} deg, converging", "Guidance cycle closed loop", "Steering command within envelope"],
    Power: ["Bus voltage {c} V", "Battery state of charge {a}%", "Load shed list unchanged"],
    Comms: ["Downlink SNR {b} dB via Kerrow Bay", "Frame sync locked, 0 dropped", "Handover to Altamesa queued"],
  };

  const dev = rng(seed ^ 0x9e37);
  const NOISE = Array.from({ length: 64 }, () => dev() - 0.5);

  /** Nominal flight model at mission time t (seconds). */
  function flight(t: number) {
    const u = Math.min(1, Math.max(0, t / T_END));
    const down = 2300 * Math.pow(u, 1.45);
    const alt = TARGET_ALT * (1 - Math.pow(1 - u, 2.4));
    const vel = 0.05 + 7.62 * Math.pow(u, 0.85);
    const prop = t < 158 ? 1 - t / 158 : Math.max(0.04, 1 - Math.max(0, t - 170) / 380);
    return { down, alt, vel, prop };
  }
  /** What the vehicle actually flew: the plan plus a small seeded deviation. */
  function flown(t: number): number[] {
    const f = flight(t);
    const k = NOISE[Math.min(63, Math.round(t / 10))];
    return [f.down * (1 + k * 0.014), f.alt + k * 5 * Math.sin(t / 80)];
  }
  function channel(c: (typeof CHANNELS)[number], t: number): number {
    return c.base + c.amp * (0.55 * Math.sin(t * 1.7 + c.k) + 0.3 * Math.sin(t * 4.3 + c.k * 2.1) + 0.15 * Math.sin(t * 11.7 + c.k * 3.3));
  }
  function statusOf(i: number, t: number): string {
    const name = UNITS[i][0];
    if ((name === "Turbopump A" || name === "Turbopump B") && t > 158) return "off";
    if (name === "Solar array" && t < 590) return "off";
    if (name === "IMU 2" && t > 300 && t < 430) return "watch";
    if (name === "X-band link" && t > 470) return "watch";
    return "ok";
  }
  const STATUS_TEXT: Record<string, string> = { ok: "Nominal", watch: "Watch", off: "Safed", fault: "Fault" };
  function downlink(range: number): number[] {
    const r = RANGES[range];
    const per = range === 0 ? 1 : range === 1 ? 6 : 24;
    return walk(rng(seed + range * 977), r.n, 18 * per, 5 * per, 0.05 * per);
  }

  /* ------------------------------------------------ state */
  const state = { mt: 318, range: 0, sub: "All", trajHover: -1, stripHover: -1, netHover: -1 };
  const rand = rng(seed ^ 0x51ed);
  let log: { t: number; sub: string; msg: string; ms: boolean; fresh: boolean }[] = [];

  let lastSub = 0;
  function routine(t: number) {
    lastSub = (lastSub + 1 + Math.floor(rand() * (SUBS.length - 1))) % SUBS.length;
    const sub = SUBS[lastSub];
    const pool = MESSAGES[sub];
    const msg = pool[Math.floor(rand() * pool.length)]
      .replace("{a}", (40 + rand() * 55).toFixed(0))
      .replace("{b}", (rand() * 18 + 1).toFixed(1))
      .replace("{c}", (27.6 + rand() * 1.2).toFixed(2));
    return { t, sub, msg, ms: false, fresh: false };
  }
  function seedLog() {
    log = [];
    for (let t = 6; t < state.mt; t += 9 + Math.floor(rand() * 8)) log.push(routine(t));
    EVENTS.forEach((e) => {
      if (e.t <= state.mt) log.push({ t: e.t, sub: "Flight", msg: e.code + "  " + e.label, ms: true, fresh: false });
    });
    log.sort((a, b) => b.t - a.t);
  }
  seedLog();

  /* ------------------------------------------------ shell */
  const icon = (d: string) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const NAV = [
    ["traj", "Trajectory", '<path d="M3 20c5-1 10-6 13-14"/><circle cx="17" cy="5" r="2"/><path d="M3 20h18"/>'],
    ["status", "Subsystems", '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'],
    ["strips", "Telemetry", '<path d="M3 12h4l2-6 4 12 2-6h6"/>'],
    ["net", "Ground network", '<path d="M5 19a9 9 0 0 1 14 0"/><path d="M8 15.5a5 5 0 0 1 8 0"/><circle cx="12" cy="12" r="1"/><path d="M12 13v8"/>'],
    ["log", "Event log", '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'],
  ];
  const KPIS = [
    ["alt", "Altitude", "km"],
    ["vel", "Velocity", "km/s"],
    ["down", "Downrange", "km"],
    ["prop", "Propellant, active stage", "%"],
  ];

  root.innerHTML =
    '<div class="mc-host"><div class="mc" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<nav class="mc-rail" aria-label="Console sections">' +
    '<svg class="mc-logo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="70 30"/><path d="M20 8l5 14h-10z" fill="currentColor"/><circle cx="20" cy="26" r="3" fill="currentColor"/></svg>' +
    NAV.map((n, i) => '<button class="mc-nav" type="button" data-goto="' + n[0] + '" aria-label="' + n[1] + '"' + (i === 0 ? ' aria-current="true"' : "") + ">" + icon(n[2]) + "</button>").join("") +
    '<div class="mc-rail-foot"><span class="mc-rec" aria-hidden="true"></span>Live</div></nav>' +
    '<main class="mc-main">' +
    '<header class="mc-head"><div class="mc-title"><h1>' + esc(o.company) + ' launch operations</h1><p>Mission HX-7, orbital insertion <span class="mc-badge">Sample flight replay</span></p></div>' +
    '<div class="mc-clock"><span class="mc-met mc-num" data-met aria-label="Mission elapsed time">T+00:00:00</span><span class="mc-next" data-next></span></div>' +
    '<div class="mc-seg" role="group" aria-label="Ground network window">' + RANGES.map((r, i) => '<button type="button" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + "</button>").join("") + "</div></header>" +
    KPIS.map((k) => '<section class="mc-panel mc-kpi" aria-label="' + k[1] + '"><div class="k-l"><span>' + k[1] + '</span><span data-kd="' + k[0] + '"></span></div><div class="k-v mc-num"><span data-kv="' + k[0] + '">0</span><small>' + k[2] + '</small></div><div class="k-bar"><b data-kb="' + k[0] + '"></b></div></section>').join("") +
    '<section class="mc-panel mc-traj" data-panel="traj"><div class="mc-ph"><h2>Ascent trajectory</h2><span>altitude against downrange</span><div class="mc-legend"><span><i class="is-plan"></i>Planned</span><span><i></i>Flown</span></div></div><div class="mc-plot" data-traj role="img"></div></section>' +
    '<section class="mc-panel mc-status" data-panel="status"><div class="mc-ph"><h2>Subsystems</h2><span data-status-sum></span></div><div class="mc-chips" role="group" aria-label="Filter by subsystem">' +
    ["All"].concat(SUBS).map((s) => '<button type="button" class="mc-chip" data-sub="' + s + '" aria-pressed="' + (s === state.sub) + '">' + s + "</button>").join("") +
    '</div><ul class="mc-lights" data-lights></ul></section>' +
    '<section class="mc-panel mc-strips" data-panel="strips"><div class="mc-ph"><h2>Telemetry strips</h2><span>last 12 seconds</span></div><div class="mc-strip-area" data-strips role="img"><canvas aria-hidden="true"></canvas><div class="mc-strip-labels" data-strip-labels></div></div></section>' +
    '<section class="mc-panel mc-net" data-panel="net"><div class="mc-ph"><h2>Ground network</h2><span data-net-sum></span></div><div><span class="mc-total mc-num" data-net-total></span> <span class="mc-unit" data-net-unit></span></div><div class="mc-plot mc-bars" data-net role="img"></div><ul class="mc-stations" data-stations></ul></section>' +
    '<section class="mc-panel mc-log" data-panel="log"><div class="mc-ph"><h2>Event log</h2><span data-log-sum></span></div><ol class="mc-events" data-log aria-live="off"></ol></section>' +
    '<p class="mc-foot">Sample data for a fictional company. Not a real flight.</p>' +
    "</main>" +
    '<div class="mc-tip" role="tooltip" hidden></div><div class="mc-sr" data-live aria-live="polite"></div>' +
    "</div></div>";

  const host = q(root, ".mc");
  const tip = q(root, ".mc-tip");
  const trajEl = q(root, "[data-traj]");
  const stripEl = q(root, "[data-strips]");
  const netEl = q(root, "[data-net]");
  const canvas = q(stripEl, "canvas") as HTMLCanvasElement;
  const C = {
    ink: light ? "#f4f2ee" : "#d9ffeb",
    line: light ? "rgba(255,255,255,.09)" : "rgba(120,255,190,.10)",
    acc: o.accent,
    trace: o.accent,
  };

  /* ------------------------------------------------ trajectory */
  const traj: { w: number; h: number; pts: number[][] } = { w: 1, h: 1, pts: [] };
  function trajX(down: number) {
    return 44 + (down / 2400) * (traj.w - 60);
  }
  function trajY(alt: number) {
    return traj.h - 52 - (alt / 240) * (traj.h - 76);
  }
  /** Earth curves away from the launch site: every point sinks by the limb's sag at its x. */
  function sag(x: number) {
    const u = (x - 44) / Math.max(1, traj.w - 60);
    return traj.h * 0.085 * u * u;
  }
  function Y(x: number, alt: number) {
    return trajY(alt) + sag(x);
  }
  const starRand = rng(seed ^ 0x51a7);
  const STARS = Array.from({ length: 70 }, () => [starRand(), starRand() * 0.8, 0.25 + starRand() * 0.9, 0.15 + starRand() * 0.6]);
  function renderTraj() {
    const [w, h] = size(trajEl);
    traj.w = w;
    traj.h = h;
    const plan: number[][] = [];
    for (let t = 0; t <= T_END; t += 10) {
      const f = flight(t);
      const x = trajX(f.down);
      plan.push([x, Y(x, f.alt)]);
    }
    const pts: number[][] = [];
    for (let t = 0; t <= state.mt; t += 10) {
      const p = flown(t);
      const x = trajX(p[0]);
      pts.push([x, Y(x, p[1])]);
    }
    const now = flown(state.mt);
    const nx = trajX(now[0]);
    pts.push([nx, Y(nx, now[1])]);
    traj.pts = pts;
    const arc = (alt: number) => {
      let d = "";
      for (let x = -20; x <= w + 20; x += 16) d += (d ? "L" : "M") + x.toFixed(1) + " " + Y(x, alt).toFixed(1);
      return d;
    };
    const limb = arc(0);
    const eg = fadeId + "e";
    const tg = fadeId + "t";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs>' +
      '<linearGradient id="' + fadeId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity="' + (light ? 0.14 : 0.22) + '"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + eg + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (light ? "#c9d9ea" : "#16365e") + '"/><stop offset=".08" stop-color="' + (light ? "#b3c7dd" : "#0d2444") + '"/><stop offset="1" stop-color="' + (light ? "#9fb3c9" : "#03070f") + '"/></linearGradient>' +
      '<linearGradient id="' + tg + '" gradientUnits="userSpaceOnUse" x1="' + (pts.length > 6 ? pts[pts.length - 7][0] : pts[0][0]) + '" y1="0" x2="' + nx + '" y2="0"><stop offset="0" stop-color="' + o.accent + '" stop-opacity="0"/><stop offset=".7" stop-color="' + o.accent + '"/><stop offset="1" stop-color="#fff6e0"/></linearGradient></defs>';
    if (!light) for (const st of STARS) s += '<circle class="mc-star" cx="' + (st[0] * w).toFixed(1) + '" cy="' + (st[1] * h).toFixed(1) + '" r="' + (st[2] * 0.8).toFixed(2) + '" opacity="' + st[3].toFixed(2) + '"/>';
    s += '<path class="mc-atmo" d="' + limb + '"/>';
    s += '<path fill="url(#' + eg + ')" d="' + limb + "L" + (w + 20) + " " + (h + 20) + "L-20 " + (h + 20) + 'Z"/>';
    s += '<path class="mc-limb" d="' + limb + '"/>';
    for (let a = 60; a <= 240; a += 60) s += '<path class="mc-contour" d="' + arc(a) + '"/><text class="mc-axis" x="12" y="' + (Y(12, a) - 4).toFixed(1) + '">' + a + (a === 240 ? " km" : "") + "</text>";
    for (let d = 600; d <= 2400; d += 600) {
      const x = trajX(d);
      s += '<text class="mc-axis" x="' + x + '" y="' + (Y(x, 0) + 16).toFixed(1) + '" text-anchor="' + (d === 2400 ? "end" : "middle") + '" opacity=".8">' + d + (d === 2400 ? " km" : "") + "</text>";
    }
    s += '<path class="mc-plan" d="' + smooth(plan) + '"/>';
    const flownPath = smooth(pts);
    let back = "";
    for (let i = pts.length - 1; i >= 0; i--) back += "L" + pts[i][0].toFixed(1) + " " + Y(pts[i][0], 0).toFixed(1);
    s += '<path fill="url(#' + fadeId + ')" d="' + flownPath + back + 'Z"/>';
    s += '<path class="mc-flown" d="' + flownPath + '"/>';
    if (pts.length > 3) s += '<path class="mc-trail" stroke="url(#' + tg + ')" stroke-width="4.5" d="' + smooth(pts.slice(-7)) + '"/>';
    EVENTS.slice(1).forEach((e, i) => {
      const f = flight(e.t);
      const x = trajX(f.down);
      const y = Y(x, f.alt);
      const done = e.t <= state.mt;
      s += '<rect class="mc-evt' + (done ? " is-done" : "") + '" x="' + (x - 4) + '" y="' + (y - 4) + '" width="8" height="8" transform="rotate(45 ' + x + " " + y + ')"/>';
      s += '<text class="mc-evl" x="' + x + '" y="' + (y + (i % 2 ? 18 : -10)) + '" text-anchor="middle">' + e.code + "</text>";
    });
    const v = pts[pts.length - 1];
    s += '<circle class="mc-ring" cx="' + v[0] + '" cy="' + v[1] + '" r="6"/><circle class="mc-veh" cx="' + v[0] + '" cy="' + v[1] + '" r="4.5"/><circle cx="' + v[0] + '" cy="' + v[1] + '" r="1.8" fill="#fff"/>';
    s += '<text class="mc-direct" x="' + (v[0] + 10) + '" y="' + (v[1] + 4) + '">HX-7</text>';
    if (state.trajHover >= 0 && state.trajHover < pts.length) {
      const p = pts[state.trajHover];
      s += '<line class="mc-cursor" x1="' + p[0] + '" x2="' + p[0] + '" y1="8" y2="' + Y(p[0], 0) + '"/><circle class="mc-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5"/>';
    }
    trajEl.innerHTML = s + "</svg>";
    trajEl.setAttribute("aria-label", "Ascent trajectory over the curve of the Earth. Altitude " + flight(state.mt).alt.toFixed(0) + " km at " + now[0].toFixed(0) + " km downrange. Use arrow keys to read each 10 second sample.");
  }
  function trajTip(i: number, kb: boolean) {
    state.trajHover = i;
    renderTraj();
    const t = Math.min(state.mt, i * 10);
    const p = flown(t);
    const plan = flight(t);
    const d = p[1] - plan.alt;
    const pt = traj.pts[i];
    showTip(host, tip, trajEl, pt[0], pt[1],
      "<strong>T+" + hms(t) + "</strong><div><span>Altitude</span><b>" + p[1].toFixed(1) + " km</b></div><div><span>Downrange</span><b>" + p[0].toFixed(0) + " km</b></div><div><span>Off plan</span><b>" + (d >= 0 ? "+" : "\u2212") + Math.abs(d).toFixed(1) + " km</b></div>");
    if (kb) announce(host, "T plus " + hms(t) + ", altitude " + p[1].toFixed(1) + " kilometres, downrange " + p[0].toFixed(0) + " kilometres");
  }
  scrub(trajEl, () => traj.pts.length, (fx) => Math.round(((fx * traj.w - 44) / (traj.w - 60)) * (traj.pts.length - 1)), trajTip, () => {
    state.trajHover = -1;
    hideTip(tip);
    renderTraj();
  });

  /* ------------------------------------------------ subsystems */
  function renderLights() {
    const lightsEl = q(root, "[data-lights]");
    let watch = 0;
    lightsEl.innerHTML = UNITS.map((u, i) => {
      const s = statusOf(i, state.mt);
      if (s === "watch") watch++;
      if (state.sub !== "All" && u[1] !== state.sub) return "";
      const c = s === "ok" ? "var(--good)" : s === "watch" ? "var(--watch)" : s === "fault" ? "var(--fault)" : "var(--off)";
      return '<li class="mc-light" data-s="' + s + '" style="--c:' + c + '"><i class="mc-lamp" aria-hidden="true"></i><b>' + u[0] + "</b><span>" + u[1] + ", " + STATUS_TEXT[s] + "</span></li>";
    }).join("");
    q(root, "[data-status-sum]").textContent = watch ? watch + " on watch" : "all nominal";
  }

  /* ------------------------------------------------ telemetry strips (canvas) */
  let ctx: CanvasRenderingContext2D | null = null;
  const WINDOW = 12;
  function visibleChannels() {
    return CHANNELS.filter((c) => state.sub === "All" || c.sub === state.sub);
  }
  function renderStripLabels() {
    const chans = visibleChannels();
    q(root, "[data-strip-labels]").innerHTML = chans.map((c) => "<div><span>" + c.name + '</span><b class="mc-num" data-ch="' + c.name + '"></b></div>').join("");
    stripEl.setAttribute("aria-label", "Live telemetry for " + chans.map((c) => c.name).join(", ") + ". Use arrow keys to read past samples.");
  }
  function drawStrips() {
    const g = ctx;
    if (!g) return;
    const [w, h] = size(canvas);
    g.clearRect(0, 0, w, h);
    const chans = visibleChannels();
    const sh = h / chans.length;
    g.fillStyle = C.line;
    for (let x = w; x > 0; x -= w / WINDOW) for (let y = 0; y < h; y += 8) g.fillRect(Math.round(x), y, 1, 1);
    chans.forEach((c, row) => {
      const top = row * sh + 22;
      const span = sh - 30;
      const lo = c.base - c.amp * 1.15;
      const hi = c.base + c.amp * 1.15;
      g.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const t = state.mt - ((w - x) / w) * WINDOW;
        const y = top + span - ((channel(c, t) - lo) / (hi - lo)) * span;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.lineJoin = "round";
      {
        g.strokeStyle = rgbaHex(C.acc, 0.18);
        g.lineWidth = 5;
        g.stroke();
      }
      g.strokeStyle = C.trace;
      g.lineWidth = 1.6;
      g.stroke();
      const lv = channel(c, state.mt);
      const ly = top + span - ((lv - lo) / (hi - lo)) * span;
      g.fillStyle = C.acc;
      g.beginPath();
      g.arc(w - 3, ly, 3, 0, Math.PI * 2);
      g.fill();
    });
    if (state.stripHover >= 0) {
      const x = (state.stripHover / 119) * w;
      g.fillStyle = C.ink;
      g.globalAlpha = 0.5;
      g.fillRect(Math.round(x), 0, 1, h);
      g.globalAlpha = 1;
    }
  }
  function updateStripValues() {
    visibleChannels().forEach((c) => {
      const el = root.querySelector('[data-ch="' + c.name + '"]');
      if (el) el.textContent = channel(c, state.mt).toFixed(c.digits) + " " + c.unit;
    });
  }
  function stripTip(i: number, kb: boolean) {
    state.stripHover = i;
    const t = state.mt - WINDOW + (i / 119) * WINDOW;
    const chans = visibleChannels();
    const rows = chans.map((c) => "<div><span>" + c.name + "</span><b>" + channel(c, t).toFixed(c.digits) + " " + c.unit + "</b></div>").join("");
    showTip(host, tip, stripEl, (i / 119) * size(stripEl)[0], 20, "<strong>T+" + hms(t) + "</strong>" + rows);
    if (kb) announce(host, "T plus " + hms(t) + ". " + chans.map((c) => c.name + " " + channel(c, t).toFixed(c.digits) + " " + c.unit).join(", "));
    drawStrips();
  }
  scrub(stripEl, () => 120, (fx) => Math.round(fx * 119), stripTip, () => {
    state.stripHover = -1;
    hideTip(tip);
    drawStrips();
  });

  /* ------------------------------------------------ ground network */
  function renderNet() {
    const data = downlink(state.range);
    const r = RANGES[state.range];
    const total = data.reduce((a, b) => a + b, 0);
    q(root, "[data-net-total]").textContent = fmt(total) + " GB";
    q(root, "[data-net-unit]").textContent = "received, last " + r.label;
    q(root, "[data-net-sum]").textContent = "per " + r.unit;
    const [w, h] = size(netEl);
    const max = Math.max(...data) * 1.1;
    const bw = w / data.length;
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    for (let g = 1; g <= 2; g++) s += '<line class="mc-gridl" x1="0" x2="' + w + '" y1="' + (h - (g / 2) * (h - 4)) + '" y2="' + (h - (g / 2) * (h - 4)) + '"/>';
    data.forEach((v, i) => {
      const bh = Math.max(2, (v / max) * (h - 4));
      s += '<rect class="mc-bar' + (i === state.netHover ? " is-hot" : "") + '" x="' + (i * bw + 1).toFixed(1) + '" y="' + (h - bh).toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.5"/>';
    });
    netEl.innerHTML = s + "</svg>";
    netEl.setAttribute("aria-label", "Downlink volume per " + r.unit + " over the last " + r.label + ", " + fmt(total) + " gigabytes in total. Use arrow keys to read each bar.");
    const sr = rng(seed + state.range * 31);
    q(root, "[data-stations]").innerHTML = STATIONS.map((name) => {
      const margin = 4 + sr() * 8;
      const passes = Math.round(r.n * (0.6 + sr() * 0.7));
      return "<li><b>" + name + '</b><span class="mc-num">' + passes + " passes, " + margin.toFixed(1) + ' dB</span><span class="mc-meter" aria-hidden="true"><b style="width:' + ((margin / 12) * 100).toFixed(0) + '%"></b></span></li>';
    }).join("");
  }
  function netTip(i: number, kb: boolean) {
    state.netHover = i;
    renderNet();
    const data = downlink(state.range);
    const r = RANGES[state.range];
    const [w, h] = size(netEl);
    const max = Math.max(...data) * 1.1;
    const label = r.unit === "hour" ? "Hour " + (i + 1) : r.unit === "day" ? "Day " + (i + 1) : "Block " + (i + 1);
    showTip(host, tip, netEl, (i + 0.5) * (w / data.length), h - (data[i] / max) * (h - 4), "<strong>" + label + " of " + data.length + "</strong><div><span>Downlink</span><b>" + data[i].toFixed(1) + " GB</b></div>");
    if (kb) announce(host, label + ", " + data[i].toFixed(1) + " gigabytes");
  }
  scrub(netEl, () => RANGES[state.range].n, (fx) => Math.floor(fx * RANGES[state.range].n), netTip, () => {
    state.netHover = -1;
    hideTip(tip);
    renderNet();
  });

  /* ------------------------------------------------ event log */
  function renderLog() {
    const rows = log.filter((e) => state.sub === "All" || e.sub === state.sub || e.ms).slice(0, 40);
    q(root, "[data-log]").innerHTML = rows.map((e) => '<li class="mc-ev' + (e.ms ? " is-ms" : "") + (e.fresh ? " is-new" : "") + '"><time class="mc-num">T+' + hms(e.t) + '</time><span class="t">' + e.sub + '</span><span class="m">' + esc(e.msg) + "</span></li>").join("");
    log.forEach((e) => (e.fresh = false));
    q(root, "[data-log-sum]").textContent = (state.sub === "All" ? "all subsystems" : state.sub) + ", newest first";
  }

  /* ------------------------------------------------ live readouts */
  function renderClock() {
    q(root, "[data-met]").textContent = "T+" + hms(state.mt);
    const next = EVENTS.find((e) => e.t > state.mt);
    q(root, "[data-next]").innerHTML = next ? "<span>" + next.label + ' in</span><b class="mc-num">' + hms(next.t - state.mt).slice(3) + "</b>" : "<span>Status</span><b>Orbit nominal</b>";
  }
  function renderKpis() {
    const f = flight(state.mt);
    const before = flight(state.mt - 10);
    const vals: Record<string, number[]> = {
      alt: [f.alt, f.alt / TARGET_ALT, f.alt - before.alt],
      vel: [f.vel, f.vel / 7.8, f.vel - before.vel],
      down: [f.down, f.down / 2400, f.down - before.down],
      prop: [f.prop * 100, f.prop, (f.prop - before.prop) * 100],
    };
    Object.keys(vals).forEach((k) => {
      const v = vals[k];
      q(root, '[data-kv="' + k + '"]').textContent = k === "vel" ? v[0].toFixed(2) : k === "prop" ? v[0].toFixed(1) : v[0].toFixed(0);
      (q(root, '[data-kb="' + k + '"]')).style.width = Math.max(0, Math.min(100, v[1] * 100)).toFixed(1) + "%";
      q(root, '[data-kd="' + k + '"]').textContent = (v[2] >= 0 ? "+" : "\u2212") + Math.abs(v[2]).toFixed(k === "vel" ? 2 : 1) + " in 10 s";
    });
  }

  /* ------------------------------------------------ interactions */
  function renderCharts() {
    renderTraj();
    ctx = fitCanvas(canvas, o.demo ? 1 : 2);
    drawStrips();
    renderNet();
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
      renderNet();
      announce(host, "Ground network now shows the last " + RANGES[state.range].label);
      return;
    }
    const chip = t.closest("[data-sub]") as HTMLElement | null;
    if (chip) {
      state.sub = chip.dataset.sub || "All";
      qa(root, "[data-sub]").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
      renderLights();
      renderStripLabels();
      updateStripValues();
      drawStrips();
      renderLog();
      announce(host, "Showing " + (state.sub === "All" ? "all subsystems" : state.sub));
    }
  }
  host.addEventListener("click", onClick);

  renderClock();
  renderKpis();
  renderLights();
  renderStripLabels();
  updateStripValues();
  renderLog();
  renderCharts();
  const stopResize = onResize(host, renderCharts);

  /* ------------------------------------------------ clock: mission time advances in real time */
  let lastSecond = Math.floor(state.mt);
  let nextLog = 2.4;
  let demoAt = 0;
  let demoIdx = 8;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    state.mt += dt;
    if (state.mt > T_END + 25) {
      state.mt = 240;
      seedLog();
      renderLog();
    }
    drawStrips();
    const sec = Math.floor(state.mt);
    if (sec !== lastSecond) {
      const crossed = EVENTS.find((e) => e.t > lastSecond && e.t <= sec);
      lastSecond = sec;
      renderClock();
      renderKpis();
      updateStripValues();
      if (sec % 5 === 0) {
        renderLights();
        if (state.trajHover < 0) renderTraj();
      }
      if (crossed) {
        log.unshift({ t: crossed.t, sub: "Flight", msg: crossed.code + "  " + crossed.label, ms: true, fresh: true });
        renderLog();
        announce(host, crossed.label);
      }
    }
    nextLog -= dt;
    if (nextLog <= 0) {
      nextLog = 1.6 + rand() * 2.4;
      const e = routine(state.mt);
      e.fresh = true;
      log.unshift(e);
      log.length = Math.min(log.length, 80);
      renderLog();
    }
    if (o.demo && time > demoAt) {
      demoAt = time + 1.4;
      demoIdx = demoIdx + 3 >= traj.pts.length ? 4 : demoIdx + 3;
      trajTip(demoIdx, false);
    }
  });
  if (o.demo && still) requestAnimationFrame(() => trajTip(Math.floor(traj.pts.length * 0.6), false));

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    root.innerHTML = "";
  };
}
// </engine>

export default function Preview(props: PreviewProps) {
  return <DashFrame {...props} mount={mountMissionControl} spec={spec} />;
}
