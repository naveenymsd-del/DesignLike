/**
 * Small DOM helpers shared by the card engines in this set.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs), so keep each one
 * self-contained and framework-free.
 */

/** Adds a stylesheet once per document (keyed by id) and returns a remover for this user. */
export function addStyle(id: string, text: string): () => void {
  let tag = document.getElementById(id) as HTMLStyleElement | null;
  if (!tag) {
    tag = document.createElement("style");
    tag.id = id;
    tag.textContent = text;
    document.head.appendChild(tag);
  }
  const users = Number(tag.dataset.users || "0") + 1;
  tag.dataset.users = String(users);
  const owned = tag;
  return () => {
    const left = Number(owned.dataset.users || "1") - 1;
    owned.dataset.users = String(left);
    if (left <= 0) owned.remove();
  };
}

/** Creates an element with a class name and optional parent. */
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: Element | null): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (parent) parent.appendChild(node);
  return node;
}

/** true when the visitor asked the OS for reduced motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Deterministic pseudo-random numbers in [0, 1) from a seed (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

/**
 * Runs frame(time, dt) on requestAnimationFrame while `target` is on screen and
 * the tab is visible. With `still` it draws one frame at `stillTime` and stops.
 * `wake()` draws a single frame even while paused (useful after input).
 */
export interface FrameLoop {
  stop: () => void;
  wake: () => void;
}
export function frameLoop(target: Element, frame: (time: number, dt: number) => void, still: boolean, stillTime: number): FrameLoop {
  let raf = 0;
  let last = 0;
  let time = still ? stillTime : 0;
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
    if (stopped || still || raf || !onScreen || document.hidden) return;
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
      if (!raf) frame(time, 0);
    },
  };
}

/** Sizes a canvas backing store to its CSS box with a capped device pixel ratio. Returns the 2D context scale. */
export function sizeCanvas(canvas: HTMLCanvasElement, maxDpr: number): { w: number; h: number; dpr: number } {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  return { w, h, dpr };
}

/** Mixes two #rrggbb colours (t = 0 gives a) and returns rgb(). */
export function mixHex(a: string, b: string, t: number): string {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** Parses #rgb or #rrggbb into [r, g, b] (0-255). */
export function hexRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const v = parseInt(h, 16) || 0;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** rgba() string from a hex colour. */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Reads a CSS custom property font stack if the host page defines it, else the fallback. */
export function fontStack(root: Element, variable: string, fallback: string): string {
  const v = getComputedStyle(root).getPropertyValue(variable).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** The one-line "what to do" hint shown at the bottom-left of the full stage (not in thumbnails). */
export function stageHint(parent: HTMLElement, text: string, color: string): HTMLElement {
  const p = document.createElement("p");
  p.textContent = text;
  p.style.cssText = `position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:${color};pointer-events:none;z-index:5;letter-spacing:.005em;`;
  parent.appendChild(p);
  return p;
}

/** A tiling film-grain image (data URL) at the given strength (0-1). */
export function grainImage(strength: number, seed: number): string {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (!g) return "none";
  const img = g.createImageData(128, 128);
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
