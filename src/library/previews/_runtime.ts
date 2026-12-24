/**
 * Small, framework-light runtime shared by library previews.
 * Not a component module: previews import these helpers from their own
 * "use client" files.
 */
import { useSyncExternalStore } from "react";
import type { ControlValues } from "@/types/catalog";

/* ------------------------------------------------------------ values */

export function num(values: ControlValues, name: string, fallback: number): number {
  const v = values[name];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
export function str(values: ControlValues, name: string, fallback: string): string {
  const v = values[name];
  return typeof v === "string" ? v : fallback;
}
export function bool(values: ControlValues, name: string, fallback: boolean): boolean {
  const v = values[name];
  return typeof v === "boolean" ? v : fallback;
}
export function color(values: ControlValues, name: string, fallback: string): string {
  const v = values[name];
  return typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : fallback;
}

/* ------------------------------------------------------------ reduced motion */

const RM_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** true when the user asked for reduced motion. Server snapshot is false. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

/* ------------------------------------------------------------ loop */

export interface LoopOptions {
  /** Draw a single frame (at `stillTime`) and never animate. */
  still?: boolean;
  stillTime?: number;
}

export interface LoopHandle {
  /** Request one redraw even when paused or still (e.g. after a resize). */
  redraw: () => void;
  stop: () => void;
}

/**
 * Runs `frame(time, dt)` on requestAnimationFrame while `el` is on screen and
 * the document is visible. `time` is accumulated running time in seconds, so a
 * pause never causes a jump. Returns a handle; call `stop()` on cleanup.
 */
export function startLoop(el: Element, frame: (time: number, dt: number) => void, opts: LoopOptions = {}): LoopHandle {
  let raf = 0;
  let onScreen = true;
  let last = 0;
  let time = opts.stillTime ?? 0;
  let stopped = false;

  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (stopped || opts.still || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) run();
    else pause();
  });
  io.observe(el);
  const onVisibility = () => (document.hidden ? pause() : run());
  document.addEventListener("visibilitychange", onVisibility);

  frame(time, 0);
  run();

  return {
    redraw: () => {
      if (!raf) frame(time, 0);
    },
    stop: () => {
      stopped = true;
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}

/* ------------------------------------------------------------ canvas */

export interface CanvasSize {
  width: number;
  height: number;
  dpr: number;
}

/**
 * Keeps a canvas's backing store matched to its CSS size (DPR capped).
 * Calls `onResize` after each change. Returns a disconnect function.
 */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr: number, onResize: (size: CanvasSize) => void): () => void {
  const apply = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    onResize({ width, height, dpr });
  };
  const ro = new ResizeObserver(apply);
  ro.observe(canvas);
  apply();
  return () => ro.disconnect();
}

/* ------------------------------------------------------------ pointer */

export interface PointerState {
  /** Pointer position relative to the element, in CSS pixels. */
  x: number;
  y: number;
  /** true while a pointer is over (or touching) the element. */
  active: boolean;
}

/** Tracks pointer (mouse, pen, touch) position over `el`. Returns a disconnect function. */
export function trackPointer(el: HTMLElement, state: PointerState): () => void {
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    state.x = e.clientX - r.left;
    state.y = e.clientY - r.top;
    state.active = true;
  };
  const leave = () => {
    state.active = false;
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerdown", move);
  el.addEventListener("pointerleave", leave);
  el.addEventListener("pointercancel", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerdown", move);
    el.removeEventListener("pointerleave", leave);
    el.removeEventListener("pointercancel", leave);
  };
}

/* ------------------------------------------------------------ colour */

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const v = parseInt(h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
