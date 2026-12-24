import type { Frame, TargetRole } from "@/content/motion/types";
import { springEasing } from "@/lib/motion/easing";
import { staggerIndex, totalDuration, withOffsets, type CompiledPreset } from "./compile";

/**
 * Runs a compiled preset on a specimen in the page with the Web Animations API.
 * Specimens mark their parts with data-m="subject|shadow|item|…".
 */

type Part = HTMLElement;

const parts = (root: HTMLElement, target: TargetRole): Part[] => Array.from(root.querySelectorAll<Part>(`[data-m="${target}"]`));

function toKeyframes(frames: Frame[]): Keyframe[] {
  return withOffsets(frames).map((f) => {
    const k: Keyframe = { offset: f.offset };
    if (f.transform !== undefined) k.transform = f.transform;
    if (f.opacity !== undefined) k.opacity = f.opacity;
    if (f.filter !== undefined) k.filter = f.filter;
    if (f.clipPath !== undefined) k.clipPath = f.clipPath;
    if (f.letterSpacing !== undefined) k.letterSpacing = f.letterSpacing;
    if (f.easing !== undefined) k.easing = f.easing;
    return k;
  });
}

/** Stop every preset animation on a specimen and clear inline origins. */
export function resetSpecimen(root: HTMLElement): void {
  for (const el of root.querySelectorAll<HTMLElement>("[data-m]")) {
    for (const a of el.getAnimations()) a.cancel();
    el.style.transformOrigin = "";
  }
}

export interface PlayHandle {
  cancel: () => void;
}

/**
 * Play a "play" preset from its first frame. With `reduced`, jump to the last frame and stay there.
 * `onDone` fires after the choreography (and any restore) finishes.
 */
export function playPreset(root: HTMLElement, compiled: CompiledPreset, opts: { reduced: boolean; onDone?: () => void }): PlayHandle {
  resetSpecimen(root);
  // Reduced motion and an exit: leave the object in place rather than blanking the specimen.
  if (opts.reduced && compiled.preset.restore) return { cancel: () => undefined };
  const anims: Animation[] = [];
  let timer: number | undefined;
  let maxItems = 1;
  for (const track of compiled.tracks) {
    const els = parts(root, track.target);
    maxItems = Math.max(maxItems, els.length);
    els.forEach((el, i) => {
      if (track.origin) el.style.transformOrigin = track.origin;
      const frames = track.evenKeyframes && i % 2 === 1 ? track.evenKeyframes : track.keyframes;
      const kf = toKeyframes(frames);
      if (opts.reduced) {
        const last = kf[kf.length - 1];
        anims.push(el.animate([{ ...last, offset: 0 }, { ...last, offset: 1 }], { duration: 1, fill: "forwards" }));
        return;
      }
      const delay = track.delay + track.stagger * staggerIndex(i, els.length, track.staggerFrom);
      anims.push(el.animate(kf, { duration: track.duration, easing: track.easing, delay, fill: "both" }));
    });
  }
  const total = opts.reduced ? 0 : totalDuration(compiled, maxItems);
  if (compiled.preset.restore && !opts.reduced) {
    // Hold the empty frame for a beat, then bring the object back gently so the card is never left blank.
    timer = window.setTimeout(() => {
      for (const a of anims) a.cancel();
      const back = springEasing({ stiffness: 200, damping: 24, mass: 1 });
      for (const el of [...parts(root, "subject"), ...parts(root, "shadow")]) {
        el.style.transformOrigin = "";
        el.animate([{ opacity: 0, transform: "translateY(10px) scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: back.duration, easing: back.easing });
      }
      timer = window.setTimeout(() => opts.onDone?.(), back.duration);
    }, total + 650);
  } else {
    timer = window.setTimeout(() => opts.onDone?.(), total);
  }
  return {
    cancel: () => {
      window.clearTimeout(timer);
      for (const a of anims) a.cancel();
    },
  };
}

export type InteractionState = "rest" | "hover" | "press";

/**
 * Move an interaction specimen to a state with a spring, starting from wherever
 * each part currently is (so fast taps retarget instead of jumping).
 */
export function setInteractionState(root: HTMLElement, compiled: CompiledPreset, state: InteractionState, reduced: boolean): void {
  const states = compiled.preset.states ?? {};
  const targets: TargetRole[] = ["subject", "shadow"];
  for (const target of targets) {
    const goal: Frame =
      state === "press" ? { ...states.hover?.[target], ...states.press?.[target] } : state === "hover" ? { ...states.hover?.[target] } : {};
    for (const el of parts(root, target)) {
      const cs = getComputedStyle(el);
      const from: Keyframe = { transform: cs.transform === "none" ? "none" : cs.transform, opacity: cs.opacity, filter: cs.filter };
      const to: Keyframe = { transform: goal.transform ?? "none", opacity: goal.opacity ?? 1, filter: goal.filter ?? "none" };
      for (const a of el.getAnimations()) a.cancel();
      el.animate([from, to], { duration: reduced ? 1 : compiled.transition.duration, easing: reduced ? "linear" : compiled.transition.easing, fill: "forwards" });
    }
  }
}

/** Scripted hover → press → release → leave, for replaying an interaction preset without a pointer. */
export function demoInteraction(root: HTMLElement, compiled: CompiledPreset, reduced: boolean): PlayHandle {
  const steps: Array<[number, InteractionState]> = [
    [0, "hover"],
    [620, "press"],
    [900, "hover"],
    [1700, "rest"],
  ];
  if (reduced) {
    setInteractionState(root, compiled, "rest", true);
    return { cancel: () => undefined };
  }
  const timers = steps.map(([at, s]) => window.setTimeout(() => setInteractionState(root, compiled, s, false), at));
  return { cancel: () => timers.forEach((t) => window.clearTimeout(t)) };
}

/**
 * Bind a scroll preset to a scroll container inside the specimen. Each target gets a paused
 * animation whose currentTime follows scroll position: the same model as CSS scroll/view
 * timelines, and the fallback the WAAPI export uses.
 */
export function bindScroll(root: HTMLElement, compiled: CompiledPreset, reduced: boolean): () => void {
  const scroller = root.querySelector<HTMLElement>("[data-scroller]");
  const spec = compiled.preset.scroll;
  if (!scroller || !spec) return () => undefined;
  resetSpecimen(root);
  // Reduced motion: no scroll-linked movement; every part rests in its natural, finished layout.
  if (reduced) return () => undefined;
  const [s, e] = [compiled.settings.rangeStart / 100, compiled.settings.rangeEnd / 100];
  const entries: Array<{ el: HTMLElement; anim: Animation }> = [];
  for (const track of compiled.tracks) {
    for (const el of parts(root, track.target)) {
      if (track.origin) el.style.transformOrigin = track.origin;
      const anim = el.animate(toKeyframes(track.keyframes), { duration: 1000, easing: track.easing, fill: "both" });
      anim.pause();
      entries.push({ el, anim });
    }
  }
  const update = () => {
    const box = scroller.getBoundingClientRect();
    const max = scroller.scrollHeight - scroller.clientHeight;
    for (const { el, anim } of entries) {
      let p: number;
      if (spec.timeline === "scroll") p = max > 0 ? scroller.scrollTop / max : 1;
      else {
        const r = el.getBoundingClientRect();
        p = (box.bottom - r.top) / (box.height + r.height);
      }
      const local = Math.min(1, Math.max(0, (p - s) / (e - s)));
      anim.currentTime = local * 999.9;
    }
  };
  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  };
  update();
  scroller.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    scroller.removeEventListener("scroll", onScroll);
    for (const { anim } of entries) anim.cancel();
  };
}

/** Glide a specimen's scroll container down and part-way back, so a scroll preset can be watched. */
export function demoScroll(root: HTMLElement): PlayHandle {
  const scroller = root.querySelector<HTMLElement>("[data-scroller]");
  if (!scroller) return { cancel: () => undefined };
  const max = scroller.scrollHeight - scroller.clientHeight;
  const legs: Array<[number, number, number]> = [
    [scroller.scrollTop, max, 2600],
    [max, max * 0.45, 1300],
  ];
  const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
  let raf = 0;
  let leg = 0;
  let start = performance.now();
  const tick = (now: number) => {
    const [from, to, dur] = legs[leg];
    const t = Math.min(1, (now - start) / dur);
    scroller.scrollTop = from + (to - from) * ease(t);
    if (t >= 1) {
      leg += 1;
      start = now;
      if (leg >= legs.length) return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { cancel: () => cancelAnimationFrame(raf) };
}
