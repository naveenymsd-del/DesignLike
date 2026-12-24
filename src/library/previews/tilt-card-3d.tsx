"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { TC_ART, TC_CAPTION, TC_CSS, TC_FOILS, tcVars } from "../entries/tilt-card-3d";
import { color, num, str, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/tilt-card-3d.ts (ENGINE): edit it there, then re-sync.
interface TiltCardOptions {
  /** Degrees of tilt at the edge of the card. */
  maxTilt: number;
  /** 0 – 1: strength of the moving light sheen. */
  glare: number;
  /** Sway on a slow loop until a pointer or key arrives. */
  demo: boolean;
}

function mountTiltCard(set: HTMLElement, card: HTMLElement, o: TiltCardOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limit = reduced ? o.maxTilt * 0.35 : o.maxTilt;
  const target = { x: 0, y: 0 };
  // x, vx, y, vy
  const st = [0, 0, 0, 0];
  let active = false;
  let idle = o.demo ? 99 : 0;
  let clock = 1.2;
  let raf = 0;
  let last = 0;
  let onScreen = true;

  function apply() {
    const x = st[0];
    const y = st[2];
    card.style.setProperty("--rx", (-y * limit).toFixed(2) + "deg");
    card.style.setProperty("--ry", (x * limit).toFixed(2) + "deg");
    card.style.setProperty("--lx", (30 - x * 42).toFixed(1) + "%");
    card.style.setProperty("--ly", (20 - y * 34).toFixed(1) + "%");
    card.style.setProperty("--fx", (50 + x * 60 + y * 28).toFixed(1) + "%");
    card.style.setProperty("--shine", (o.glare * (0.45 + 0.55 * Math.min(1, Math.hypot(x, y)))).toFixed(3));
    set.style.setProperty("--sx", (-x * 12).toFixed(1) + "px");
    set.style.setProperty("--sy", (y * 6).toFixed(1) + "px");
  }
  function demoing() {
    return o.demo && !active && idle > 2.5 && !reduced;
  }
  function step(dt: number) {
    clock += dt;
    idle += dt;
    let tx = active ? target.x : 0;
    let ty = active ? target.y : 0;
    if (demoing()) {
      // A slow figure-of-eight that pauses near the corners, like a hand turning the card to the light.
      tx = Math.sin(clock * 0.62) * 0.8;
      ty = Math.sin(clock * 1.24 + 0.6) * 0.42;
    }
    for (let i = 0; i < 4; i += 2) {
      const goal = i === 0 ? tx : ty;
      st[i + 1] += (140 * (goal - st[i]) - 11 * st[i + 1]) * dt;
      st[i] += st[i + 1] * dt;
    }
    apply();
    const settled = Math.abs(st[1]) + Math.abs(st[3]) < 0.002 && Math.abs(st[0] - tx) + Math.abs(st[2] - ty) < 0.002;
    return !settled || demoing() || (o.demo && !active);
  }
  function tick(now: number) {
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    raf = step(dt) ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function aim(x: number, y: number) {
    target.x = Math.max(-1, Math.min(1, x));
    target.y = Math.max(-1, Math.min(1, y));
    active = true;
    idle = 0;
    if (reduced) {
      st[0] = target.x;
      st[2] = target.y;
      apply();
    } else play();
  }
  function release() {
    active = false;
    idle = 0;
    if (reduced) {
      st[0] = 0;
      st[2] = 0;
      apply();
    } else play();
  }
  function move(e: PointerEvent) {
    const r = set.getBoundingClientRect();
    const span = Math.max(40, card.offsetWidth * 0.8);
    aim((e.clientX - (r.left + r.width / 2)) / span, (e.clientY - (r.top + r.height / 2)) / (span * 1.3));
  }
  function key(e: KeyboardEvent) {
    const k = 0.35;
    if (e.key === "ArrowLeft") aim(target.x - k, target.y);
    else if (e.key === "ArrowRight") aim(target.x + k, target.y);
    else if (e.key === "ArrowUp") aim(target.x, target.y - k);
    else if (e.key === "ArrowDown") aim(target.x, target.y + k);
    else if (e.key === "Escape" || e.key === "Home") {
      target.x = 0;
      target.y = 0;
      release();
    } else return;
    e.preventDefault();
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(set);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  set.addEventListener("pointermove", move);
  set.addEventListener("pointerdown", move);
  set.addEventListener("pointerleave", release);
  set.addEventListener("pointercancel", release);
  card.addEventListener("keydown", key);
  card.addEventListener("blur", release);
  if (reduced && o.demo) {
    // A composed still: turned a little toward the light.
    st[0] = 0.45;
    st[2] = -0.25;
  }
  apply();
  play();
  return () => {
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    set.removeEventListener("pointermove", move);
    set.removeEventListener("pointerdown", move);
    set.removeEventListener("pointerleave", release);
    set.removeEventListener("pointercancel", release);
    card.removeEventListener("keydown", key);
    card.removeEventListener("blur", release);
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const title = str(values, "title", "Atlas of light") || "Atlas of light";
  const ink = color(values, "accent", "#1e3f36");
  const foilRaw = str(values, "foil", "gold");
  const foil = TC_FOILS[foilRaw] ? foilRaw : "gold";
  const maxTilt = num(values, "maxTilt", 18);
  const depth = num(values, "depth", 46);
  const glare = num(values, "glare", 0.7);
  const radius = num(values, "radius", 14);
  const reduced = useReducedMotion();
  const setRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const set = setRef.current;
    const card = cardRef.current;
    if (!set || !card) return;
    return mountTiltCard(set, card, { maxTilt, glare, demo: true });
  }, [maxTilt, glare, reduced, mode]);

  // First paint is already a composed pose, so the thumbnail never shows a flat card.
  const pose = { "--rx": "4deg", "--ry": "14deg", "--lx": "18%", "--ly": "12%", "--fx": "72%", "--shine": String(glare * 0.7), "--sx": "-7px" };

  return (
    <div
      ref={setRef}
      className="tc-set font-display"
      style={{ position: "absolute", inset: 0, ...tcVars(ink, foil, depth, radius), ...pose } as CSSProperties}
    >
      <style href="dl-tilt-card-3d" precedence="medium">
        {TC_CSS}
      </style>
      <div className="tc-cast" aria-hidden="true" />
      <div className="tc-contact" aria-hidden="true" />
      <div
        ref={cardRef}
        className="tc-card"
        tabIndex={mode === "stage" ? 0 : -1}
        role="group"
        aria-label={`${title} card. Use the arrow keys to tilt it and Escape to level it.`}
        style={pose as CSSProperties}
      >
        <div className="tc-edge" aria-hidden="true" />
        <div className="tc-face" aria-hidden="true" />
        <div className="tc-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TC_ART }} />
        <div className="tc-seal" aria-hidden="true" />
        <div className="tc-copy">
          <span className="tc-rule" aria-hidden="true" />
          <p className="tc-title">{title}</p>
          <p className="tc-caption font-sans">{TC_CAPTION}</p>
        </div>
        <div className="tc-glare" aria-hidden="true" />
      </div>
      {mode === "stage" ? (
        <p className="pointer-events-none absolute bottom-4 left-5 z-[4] m-0 font-sans text-xs" style={{ color: "rgba(60,46,32,.62)" }}>
          Tilt the card with the pointer or the arrow keys
        </p>
      ) : null}
    </div>
  );
}
