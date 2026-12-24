import { springEasing } from "./easing";
import type { SpringParams } from "./spring";

/** Helpers for running springs through the Web Animations API. Client-only at call time. */

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface SpringTiming {
  delay?: number;
  fill?: FillMode;
  iterations?: number;
}

/** KeyframeAnimationOptions for a spring: its linear() easing and settle duration. */
export function springTiming(params: SpringParams, timing: SpringTiming = {}): KeyframeAnimationOptions {
  const { easing, duration } = springEasing(params);
  return { duration, easing, delay: timing.delay ?? 0, fill: timing.fill ?? "both", iterations: timing.iterations ?? 1 };
}

/**
 * Animate an element with a spring. Under reduced motion the element jumps to the
 * last keyframe (a zero-length animation with fill), so layout and state stay correct.
 */
export function animateSpring(el: Element, keyframes: Keyframe[], params: SpringParams, timing: SpringTiming = {}): Animation | null {
  if (typeof (el as HTMLElement).animate !== "function") return null;
  if (prefersReducedMotion()) {
    const last = keyframes[keyframes.length - 1] ?? {};
    return (el as HTMLElement).animate([last, last], { duration: 1, fill: "both" });
  }
  return (el as HTMLElement).animate(keyframes, springTiming(params, timing));
}

/** Cancel everything running on these elements (used before replaying a choreography). */
export function cancelAll(elements: Iterable<Element>): void {
  for (const el of elements) for (const a of (el as HTMLElement).getAnimations?.() ?? []) a.cancel();
}
