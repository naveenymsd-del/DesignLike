"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { MAGNET_PATH, MOB_CSS, MOB_SIZES, MOB_STAGE_CSS } from "../entries/magnetic-orbit-button";
import { color, num, str } from "./_runtime";

// <engine> Generated from entries/magnetic-orbit-button.ts (ENGINE): edit it there, then re-sync.
interface MagneticOrbitOptions {
  /** 0 – 1: how far the button leans toward the pointer. */
  strength: number;
  /** Milliseconds for one lap of the bearing at rest. */
  lap: number;
  /** Self-demonstrate with a virtual pointer until a real one arrives. */
  demo: boolean;
}
function mountMagneticOrbit(zone: HTMLElement, btn: HTMLElement, content: HTMLElement, bead: HTMLElement, shadow: HTMLElement, o: MagneticOrbitOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ptr = { x: 0, y: 0, inside: false };
  // Spring state: button x, vx, y, vy; label x, vx, y, vy; orbit tightness, v.
  const st = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0];
  const TILT = -8 * Math.PI / 180;
  let focused = false;
  let hot = false;
  let idle = 99;
  let clock = 0;
  let phase = 0.6;
  let rate = 1;
  let raf = 0;
  let last = 0;
  let onScreen = true;

  function setHot(v: boolean) {
    if (v === hot) return;
    hot = v;
    btn.classList.toggle("is-hot", v);
  }
  function spring(i: number, target: number, dt: number, k: number, c: number) {
    st[i + 1] += (k * (target - st[i]) - c * st[i + 1]) * dt;
    st[i] += st[i + 1] * dt;
  }
  // Places the bearing on its tilted orbit, behind the button on the far half and in front on the near half.
  function placeBead() {
    const W = btn.offsetWidth;
    const H = btn.offsetHeight;
    const b = bead.offsetWidth;
    const rx = W * 0.6 * st[8];
    const ry = H * 0.8 * st[8];
    const sx = Math.cos(phase) * rx;
    const sy = Math.sin(phase) * ry;
    const x = sx * Math.cos(TILT) - sy * Math.sin(TILT);
    const y = sx * Math.sin(TILT) + sy * Math.cos(TILT);
    const near = Math.sin(phase);
    bead.style.translate = (W / 2 + x - b / 2).toFixed(2) + "px " + (H / 2 + y - b / 2).toFixed(2) + "px";
    bead.style.scale = (0.84 + 0.2 * (near + 1) / 2).toFixed(3);
    bead.style.zIndex = near > 0 ? "3" : "-1";
    btn.style.setProperty("--tight", st[8].toFixed(4));
  }
  function step(dt: number) {
    clock += dt;
    idle += dt;
    const cx = btn.offsetLeft + btn.offsetWidth / 2;
    const cy = btn.offsetTop + btn.offsetHeight / 2;
    let dx = 0;
    let dy = 0;
    let near = false;
    const demo = o.demo && !ptr.inside && idle > 2.5;
    zone.classList.toggle("is-demo", demo);
    if (ptr.inside) {
      dx = ptr.x - cx;
      dy = ptr.y - cy;
      near = Math.abs(dx) < btn.offsetWidth * 1.3 && Math.abs(dy) < btn.offsetHeight * 2.6;
    } else if (demo) {
      // A calm loop: drift in from the side, hover the button, drift away.
      const u = (clock % 6) / 6;
      const close = Math.pow(Math.sin(Math.PI * u), 1.8);
      const reach = Math.max(zone.clientWidth, zone.clientHeight) * 0.55;
      const r = reach * (1 - close) + btn.offsetWidth * 0.18 * close;
      const th = 0.5 + u * Math.PI * 1.5;
      dx = Math.cos(th) * r;
      dy = Math.sin(th) * r * 0.5 + btn.offsetHeight * 0.25 * close;
      near = close > 0.45;
      zone.style.setProperty("--cx", (cx + dx).toFixed(1) + "px");
      zone.style.setProperty("--cy", (cy + dy).toFixed(1) + "px");
    }
    setHot(near || focused);
    // Soft limit: the pull grows with distance but stays in the button's neighbourhood.
    const mx = btn.offsetWidth * 0.3;
    const my = btn.offsetHeight * 0.5;
    const k = near ? o.strength * 0.5 : 0;
    const tx = mx * Math.tanh((dx * k) / Math.max(1, mx));
    const ty = my * Math.tanh((dy * k) / Math.max(1, my));
    spring(0, tx, dt, 170, 13);
    spring(2, ty, dt, 170, 13);
    spring(4, tx * 0.35, dt, 120, 9);
    spring(6, ty * 0.35, dt, 120, 9);
    spring(8, hot ? 0.9 : 1, dt, 90, 7);
    btn.style.translate = st[0].toFixed(2) + "px " + st[2].toFixed(2) + "px";
    content.style.translate = st[4].toFixed(2) + "px " + st[6].toFixed(2) + "px";
    // The contact shadow stays on the floor: it moves less than the button.
    shadow.style.translate = (-st[0] * 0.55).toFixed(2) + "px " + (-st[2] * 0.8).toFixed(2) + "px";
    rate += ((hot ? 2.8 : 1) - rate) * Math.min(1, dt * 3);
    phase = (phase + (dt * Math.PI * 2 * rate) / Math.max(0.2, o.lap / 1000)) % (Math.PI * 2);
    placeBead();
  }
  function tick(now: number) {
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    step(dt);
    raf = requestAnimationFrame(tick);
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
  function move(e: PointerEvent) {
    const r = zone.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.inside = true;
    idle = 0;
    if (reduced) setHot(true);
  }
  function leave() {
    ptr.inside = false;
    idle = 0;
    if (reduced) setHot(focused);
  }
  function focus() {
    focused = true;
    setHot(true);
  }
  function blur() {
    focused = false;
    if (reduced || !ptr.inside) setHot(false);
  }
  function press() {
    btn.classList.add("is-pressed");
  }
  function release() {
    btn.classList.remove("is-pressed");
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(zone);
  const ro = new ResizeObserver(() => {
    if (!raf) placeBead();
  });
  ro.observe(btn);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  zone.addEventListener("pointermove", move);
  zone.addEventListener("pointerdown", move);
  zone.addEventListener("pointerleave", leave);
  zone.addEventListener("pointercancel", leave);
  btn.addEventListener("focus", focus);
  btn.addEventListener("blur", blur);
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  placeBead();
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    zone.removeEventListener("pointermove", move);
    zone.removeEventListener("pointerdown", move);
    zone.removeEventListener("pointerleave", leave);
    zone.removeEventListener("pointercancel", leave);
    btn.removeEventListener("focus", focus);
    btn.removeEventListener("blur", blur);
    btn.removeEventListener("pointerdown", press);
    btn.removeEventListener("pointerup", release);
    btn.removeEventListener("pointerleave", release);
  };
}
// </engine>

const PREVIEW_CSS = `.mob-preview { position: absolute; inset: 0; }
.mob-preview .mob-zone { position: absolute; inset: 0; padding: 0; display: grid; place-items: center; }
.mob-cursor { position: absolute; left: 0; top: 0; width: 20px; height: 20px; pointer-events: none; translate: var(--cx, -40px) var(--cy, -40px); opacity: 0; transition: opacity .5s; filter: drop-shadow(0 2px 3px rgba(40,20,10,.35)); }
.mob-zone.is-demo .mob-cursor { opacity: 1; }`;

export default function Preview({ values, mode }: PreviewProps) {
  const label = str(values, "label", "Feel the pull") || "Feel the pull";
  const bg = color(values, "background", "#b8361f");
  const fg = color(values, "textColor", "#fbf0e2");
  const radius = num(values, "radius", 40);
  const sizeKey = str(values, "size", "lg");
  const size = MOB_SIZES[sizeKey] ?? MOB_SIZES.md;
  const strength = num(values, "strength", 0.6);
  const lap = num(values, "duration", 3200);
  const effect = str(values, "hoverEffect", "glow");

  const rootRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const beadRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(mode === "card" ? 1.2 : 1.5);

  // Enlarge the button with its frame so it reads at thumbnail and stage sizes alike.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const s = mode === "card" ? Math.min(width / 300, height / 165) : Math.min(width / 560, height / 300);
      setScale(Math.round(Math.max(0.85, Math.min(mode === "card" ? 1.9 : 1.8, s)) * 100) / 100);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [mode]);

  useEffect(() => {
    const zone = zoneRef.current;
    const btn = btnRef.current;
    const content = contentRef.current;
    const bead = beadRef.current;
    const shadow = shadowRef.current;
    if (!zone || !btn || !content || !bead || !shadow) return;
    return mountMagneticOrbit(zone, btn, content, bead, shadow, { strength, lap, demo: true });
  }, [strength, lap]);

  const vars = { "--c": bg, "--fg": fg, "--r": radius, "--h": size.height, "--px": size.padX, "--fs": size.font, "--s": scale } as CSSProperties;

  return (
    <div ref={rootRef} className="mob-preview mob-stage font-sans">
      <style href="dl-magnetic-orbit-button" precedence="medium">
        {MOB_CSS + "\n" + MOB_STAGE_CSS + "\n" + PREVIEW_CSS}
      </style>
      <div ref={zoneRef} className="mob-zone">
        <button ref={btnRef} type="button" className="mob-btn" data-effect={effect} style={vars}>
          <span ref={shadowRef} className="mob-shadow" aria-hidden="true" />
          <span className="mob-orbit" aria-hidden="true" />
          <span className="mob-face" aria-hidden="true" />
          <span ref={beadRef} className="mob-bead" aria-hidden="true" />
          <span ref={contentRef} className="mob-content">
            {label}
            <span className="mob-icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
                <path d={MAGNET_PATH} />
              </svg>
            </span>
          </span>
        </button>
        <svg className="mob-cursor" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 2l13 7.2-5.6 1.3L8 16z" fill="#1d1714" stroke="#fbf6ee" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 m-0 text-xs text-[#6b5d4f]">Move toward the button</p> : null}
    </div>
  );
}
