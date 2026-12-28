/**
 * Small DOM, colour and motion helpers shared by the playful motion engines.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs), so keep each one
 * self-contained, framework-free and safe to import on the server (no DOM
 * access at module scope).
 */

/** Escapes text for HTML element content and attribute values. */
export function esc(value: string): string {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Parses #rgb or #rrggbb into [r, g, b] (0-255). */
export function hexRgb(hex: string): [number, number, number] {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const v = parseInt(h, 16) || 0;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** rgba() string from a hex colour. */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Mixes two hex colours (t = 0 gives a) and returns #rrggbb. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** Relative luminance (WCAG) of a hex colour. */
export function luminance(hex: string): number {
  const c = hexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** Ink (near-black or near-white) that reads on the given fill. */
export function onColor(hex: string): string {
  return luminance(hex) > 0.36 ? "#17141c" : "#fffaf3";
}

/** Clamps to [0, 1]. */
export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** Smoothstep between edges a and b. */
export function smooth(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Closed-form damped spring from 0 to 1 over elapsed seconds `x` (overshoots, then settles). */
export function springTo(x: number, stiffness: number, damping: number): number {
  if (x <= 0) return 0;
  return 1 - Math.exp(-damping * x) * Math.cos(stiffness * x);
}

/** Integer hash of two numbers, mapped to [0, 1). */
export function hash2(a: number, b: number): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A damped spring towards `target`. Call step(dt) each frame. */
export interface Spring {
  x: number;
  v: number;
  target: number;
  step: (dt: number) => number;
}
export function spring(initial: number, stiffness: number, damping: number): Spring {
  const s: Spring = {
    x: initial,
    v: 0,
    target: initial,
    step(dt: number) {
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const a = (s.target - s.x) * stiffness - s.v * damping;
        s.v += a * h;
        s.x += s.v * h;
      }
      return s.x;
    },
  };
  return s;
}

/** true when the visitor asked the OS for reduced motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs frame(time, dt) on requestAnimationFrame while `target` is on screen,
 * the tab is visible and the loop is not paused by the visitor. Time only
 * advances while running. `wake()` draws a single frame even while paused.
 */
export interface FrameLoop {
  stop: () => void;
  wake: () => void;
  setPaused: (paused: boolean) => void;
  paused: () => boolean;
}
export function frameLoop(target: Element, frame: (time: number, dt: number) => void, startPaused: boolean): FrameLoop {
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  let stopped = false;
  let userPaused = startPaused;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (stopped || userPaused || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(target);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  frame(time, 0);
  play();
  return {
    stop() {
      stopped = true;
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
    wake() {
      if (!raf && !stopped) frame(time, 0);
    },
    setPaused(p: boolean) {
      userPaused = p;
      if (p) pause();
      else play();
    },
    paused() {
      return userPaused;
    },
  };
}

/**
 * Ratio between the element's on-screen size and its layout size. It is below 1
 * when an ancestor is scaled down with a CSS transform (gallery thumbnails), so
 * canvases can render fewer pixels there.
 */
export function screenScale(el: HTMLElement): number {
  const w = el.offsetWidth;
  return w ? Math.min(1, el.getBoundingClientRect().width / w) || 1 : 1;
}

/** Sizes a 2D canvas to its CSS box with a capped pixel ratio; returns layout size and the scale to draw with. */
export function sizeCanvas(canvas: HTMLCanvasElement, maxDpr: number): { w: number; h: number; k: number } {
  const w = Math.max(1, canvas.offsetWidth);
  const h = Math.max(1, canvas.offsetHeight);
  const k = Math.min(window.devicePixelRatio || 1, maxDpr) * screenScale(canvas);
  const W = Math.max(1, Math.round(w * k));
  const H = Math.max(1, Math.round(h * k));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  return { w, h, k };
}

/** A tiling film-grain image (data URL) at the given strength (0-1). */
export function grainImage(strength: number, seed: number): string {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  if (!g) return "none";
  const img = g.createImageData(160, 160);
  let a = seed >>> 0;
  for (let i = 0; i < img.data.length; i += 4) {
    a = (Math.imul(a ^ (a >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    const v = a & 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.round(255 * strength * 0.35);
  }
  g.putImageData(img, 0, 0);
  return `url(${c.toDataURL()})`;
}

/** Adds the film-grain overlay to a scene element (a pointer-transparent child). */
export function addGrain(parent: HTMLElement, strength: number, seed: number): HTMLElement {
  const d = document.createElement("div");
  d.setAttribute("aria-hidden", "true");
  d.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:40;mix-blend-mode:overlay;opacity:.9;background-image:${grainImage(strength, seed)};background-size:160px 160px;`;
  parent.appendChild(d);
  return d;
}

/** Listener bookkeeping: on() adds a listener; off() removes everything added. */
export function listeners(): { on: (el: EventTarget, type: string, fn: (e: never) => void, opt?: AddEventListenerOptions) => void; off: () => void } {
  const list: [EventTarget, string, EventListener, AddEventListenerOptions | undefined][] = [];
  return {
    on(el, type, fn, opt) {
      el.addEventListener(type, fn as EventListener, opt);
      list.push([el, type, fn as EventListener, opt]);
    },
    off() {
      for (const [el, type, fn, opt] of list) el.removeEventListener(type, fn, opt);
      list.length = 0;
    },
  };
}

/** Saves a Blob as a file through a temporary object URL. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Lowercase, dash-separated file-name slug ("" becomes "file"). */
export function slug(value: string): string {
  return (
    String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "file"
  );
}

/** Font stacks. Google Fonts named first (see the import in the component); local look-alikes follow. */
export const FONTS = {
  sans: `"Inter Tight", var(--font-geist, "Helvetica Neue"), "Segoe UI", system-ui, sans-serif`,
  round: `"Fredoka", "Nunito", "Segoe UI Variable Display", "Arial Rounded MT Bold", system-ui, sans-serif`,
  grotesk: `"Bricolage Grotesque", var(--font-geist, "Helvetica Neue"), "Segoe UI Variable Display", system-ui, sans-serif`,
  serif: `"Instrument Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif`,
  mono: `"Geist Mono", var(--font-geist-mono, "JetBrains Mono"), ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`,
};
