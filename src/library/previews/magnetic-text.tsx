"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Fredoka } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { MT_CSS, MT_MAGNET_SVG, MT_PALETTES, MT_SPRINGS, mtFit } from "../entries/magnetic-text";
import { bool, color, num, str } from "./_runtime";

const fredoka = Fredoka({ weight: "600", subsets: ["latin"], display: "swap", preload: false });

// <engine> Generated from entries/magnetic-text.ts (MT_ENGINE): edit it there, then re-sync.
interface MagnetOptions {
  text: string;
  /** Enamel colours, cycled letter by letter. */
  palette: string[];
  /** 0 to 1: how far letters slide toward the magnet. */
  strength: number;
  /** Field radius in px at a 900px-wide door. */
  radius: number;
  spring: { k: number; c: number };
  /** A magnet drifts across the door when no pointer is present. */
  idle: boolean;
  magnetSvg: string;
}

function mountMagnets(root: HTMLElement, line: HTMLElement, o: MagnetOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters: HTMLElement[] = [];
  const rest: number[] = [];
  let i = 0;
  for (const word of o.text.split(/\s+/).filter(Boolean)) {
    const wordEl = document.createElement("span");
    wordEl.className = "mt-word";
    for (const ch of Array.from(word)) {
      const el = document.createElement("span");
      el.className = "mt-letter";
      el.textContent = ch;
      el.setAttribute("data-ch", ch);
      el.style.setProperty("--c", o.palette[i % o.palette.length]);
      // Letters are never stuck on straight: a fixed, hand-placed tilt per letter.
      const tilt = (((i * 37 + 11) % 9) - 4) * 1.15;
      rest.push(tilt);
      el.style.transform = "rotate(" + tilt.toFixed(2) + "deg)";
      wordEl.appendChild(el);
      letters.push(el);
      i++;
    }
    line.appendChild(wordEl);
  }
  const magnet = document.createElement("div");
  magnet.className = "mt-magnet";
  magnet.innerHTML = o.magnetSvg;
  root.appendChild(magnet);
  const cleanupDom = () => {
    line.textContent = "";
    magnet.remove();
  };
  if (reduced) return cleanupDom;

  const s = letters.map(() => ({ hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
  const pointer = { x: 0, y: 0, active: false };
  const m = { x: 0, y: 0, vx: 0, vy: 0 };
  let w = 1;
  let h = 1;
  let field = o.radius;
  let mw = 30;
  let mh = 35;
  function measure() {
    const base = root.getBoundingClientRect();
    w = Math.max(1, base.width);
    h = Math.max(1, base.height);
    field = o.radius * Math.min(1.2, Math.max(0.4, w / 900));
    mw = magnet.offsetWidth;
    mh = magnet.offsetHeight;
    letters.forEach((el, j) => {
      const r = el.getBoundingClientRect();
      s[j].hx = r.left + r.width / 2 - base.left - s[j].x;
      s[j].hy = r.top + r.height / 2 - base.top - s[j].y;
    });
  }
  function step(t: number, dt: number) {
    let tx = 0;
    let ty = 0;
    let on = false;
    if (pointer.active) {
      tx = pointer.x;
      ty = pointer.y;
      on = true;
    } else if (o.idle) {
      // The magnet drifts along a slow figure-of-eight across the note.
      tx = w * (0.5 + 0.36 * Math.sin(t * 0.42));
      ty = h * (0.56 + 0.2 * Math.sin(t * 0.84 + 0.8));
      on = true;
    }
    if (on) {
      // The magnet itself trails the hand a little.
      m.vx += (-140 * (m.x - tx) - 18 * m.vx) * dt;
      m.vy += (-140 * (m.y - ty) - 18 * m.vy) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      magnet.setAttribute("data-on", "");
      const tiltM = Math.max(-18, Math.min(18, m.vx * 0.03));
      magnet.style.transform = "translate(" + (m.x - mw / 2).toFixed(1) + "px, " + (m.y - mh * 0.85).toFixed(1) + "px) rotate(" + tiltM.toFixed(2) + "deg)";
    } else {
      magnet.removeAttribute("data-on");
    }
    const reach = field * 0.28 * o.strength;
    for (let j = 0; j < s.length; j++) {
      const p = s[j];
      let gx = 0;
      let gy = 0;
      let gr = rest[j];
      let lift = 0;
      if (on) {
        const dx = m.x - p.hx;
        const dy = m.y - p.hy;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / field);
        lift = f * f;
        const pull = Math.min(d * 0.55, reach) * lift;
        gx = (dx / d) * pull;
        gy = (dy / d) * pull;
        gr = rest[j] * (1 - lift) + Math.max(-14, Math.min(14, dx * 0.09)) * lift;
      }
      const k = o.spring.k;
      const c = o.spring.c;
      p.vx += (-k * (p.x - gx) - c * p.vx) * dt;
      p.vy += (-k * (p.y - gy) - c * p.vy) * dt;
      p.vr += (-k * (p.r - gr) - c * p.vr) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      const lifted = Math.min(1, Math.hypot(p.x, p.y) / Math.max(1, reach));
      letters[j].style.transform =
        "translate(" + p.x.toFixed(2) + "px, " + p.y.toFixed(2) + "px) rotate(" + p.r.toFixed(2) + "deg) scale(" + (1 + lifted * 0.06).toFixed(3) + ")";
      letters[j].style.filter = "drop-shadow(" + (lifted * 0.05).toFixed(3) + "em " + (0.05 + lifted * 0.1).toFixed(3) + "em " + (0.04 + lifted * 0.1).toFixed(3) + "em rgba(20, 36, 28, " + (0.3 - lifted * 0.1).toFixed(3) + "))";
    }
  }
  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerdown", onMove);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointercancel", onLeave);
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  measure();
  if (document.fonts) void document.fonts.ready.then(measure);
  m.x = w * 0.5;
  m.y = h * 0.56;
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  function tick(now: number) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt / 2);
    step(time, dt / 2);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerdown", onMove);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointercancel", onLeave);
    cleanupDom();
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", "Back by six").trim() || "Back by six";
  const door = color(values, "door", "#d3e2d6");
  const paletteRaw = str(values, "palette", "primary");
  const paletteKey = MT_PALETTES[paletteRaw] ? paletteRaw : "primary";
  const strength = num(values, "strength", 0.6);
  const radius = num(values, "radius", 240);
  const springRaw = str(values, "spring", "wobbly");
  const springKey = MT_SPRINGS[springRaw] ? springRaw : "wobbly";
  const idle = bool(values, "idle", true);
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const line = lineRef.current;
    if (!root || !line) return;
    return mountMagnets(root, line, {
      text,
      palette: MT_PALETTES[paletteKey],
      strength,
      radius,
      spring: MT_SPRINGS[springKey],
      idle,
      magnetSvg: MT_MAGNET_SVG,
    });
  }, [text, paletteKey, strength, radius, springKey, idle]);

  const vars = {
    position: "absolute",
    inset: 0,
    "--door": door,
    "--fit": mtFit(text),
    "--mt-font": `${fredoka.style.fontFamily}, "Arial Rounded MT Bold", system-ui, sans-serif`,
  } as CSSProperties;

  return (
    <div ref={rootRef} className="mt-root" style={vars}>
      <style href="dl-magnetic-text" precedence="medium">
        {MT_CSS}
      </style>
      <div className="mt-slip" aria-hidden="true" />
      <div className="mt-handle" aria-hidden="true" />
      <span className="mt-sr">{text}</span>
      <div ref={lineRef} className="mt-line" aria-hidden="true" />
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#5d6e62]">Move the magnet over the letters</p> : null}
    </div>
  );
}
