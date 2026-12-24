"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Alfa_Slab_One } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { CW_CSS, CW_PALETTES } from "../entries/character-wave";
import { color, num, str } from "./_runtime";

const slab = Alfa_Slab_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

// <engine> Generated from entries/character-wave.ts (CW_ENGINE): edit it there, then re-sync.
interface BuntingOptions {
  text: string;
  palette: string[];
  /** Peak swing of each flag in the gust, in degrees. */
  amplitude: number;
  /** Length of one gust wave, in flags. */
  wavelength: number;
  /** Gusts per second. */
  speed: number;
}

function mountBunting(root: HTMLElement, rig: HTMLElement, o: BuntingOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "cw-string");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  svg.appendChild(path);
  rig.appendChild(svg);
  const chars = Array.from(o.text);
  const flags: { el: HTMLElement; slot: number; a: number; v: number; base: number; x: number; y: number }[] = [];
  let k = 0;
  chars.forEach((ch, slot) => {
    if (ch.trim() === "") return;
    const el = document.createElement("div");
    el.className = "cw-flag";
    el.setAttribute("aria-hidden", "true");
    const c = o.palette[k % o.palette.length];
    const rgb = parseInt(c.slice(1), 16);
    const lum = (0.299 * ((rgb >> 16) & 255) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255)) / 255;
    el.style.setProperty("--c", c);
    el.style.setProperty("--t", lum > 0.62 ? "#2b2622" : "#f7f1e3");
    const cloth = document.createElement("div");
    cloth.className = "cw-cloth";
    const t = document.createElement("span");
    t.className = "cw-ch";
    t.textContent = ch;
    el.append(cloth, t);
    rig.appendChild(el);
    flags.push({ el, slot, a: 0, v: 0, base: 0, x: 0, y: 0 });
    k++;
  });
  const slots = Math.max(1, chars.length);
  let w = 1;
  let h = 1;
  let x0 = 0;
  let x1 = 1;
  let top = 0;
  let sag = 0;
  let fw = 10;
  const stringY = (x: number) => {
    const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2);
    return top + sag * (1 - u * u);
  };
  function layout() {
    w = Math.max(1, root.clientWidth);
    h = Math.max(1, root.clientHeight);
    x0 = -0.03 * w;
    x1 = 1.03 * w;
    top = 0.25 * h;
    sag = 0.19 * h;
    path.setAttribute("d", "M" + x0.toFixed(1) + " " + top.toFixed(1) + " Q" + (w / 2).toFixed(1) + " " + (top + 2 * sag).toFixed(1) + " " + x1.toFixed(1) + " " + top.toFixed(1));
    const span = w * 0.96;
    const pitch = span / slots;
    fw = Math.min(pitch * 0.97, h * 0.3);
    const fh = fw * 1.55;
    for (const f of flags) {
      f.x = w * 0.02 + pitch * (f.slot + 0.5);
      f.y = stringY(f.x);
      const slope = (stringY(f.x + 1) - stringY(f.x - 1)) / 2;
      // Pennants hang from a sloped string, so they start tilted with it.
      f.base = Math.atan(slope) * 57.3 * 0.55;
      f.el.style.width = fw.toFixed(1) + "px";
      f.el.style.height = fh.toFixed(1) + "px";
      f.el.style.fontSize = (fw * 0.46).toFixed(1) + "px";
    }
  }
  function paint() {
    for (const f of flags) {
      const twist = Math.max(-0.35, Math.min(0.35, f.v * 0.004));
      f.el.style.transform =
        "translate(" + (f.x - fw / 2).toFixed(1) + "px, " + (f.y - 1).toFixed(1) + "px) rotate(" + (f.base + f.a).toFixed(2) + "deg) scaleX(" + (1 - Math.abs(twist)).toFixed(3) + ") skewY(" + (twist * 12).toFixed(2) + "deg)";
    }
  }
  const kx = (Math.PI * 2) / Math.max(1, o.wavelength);
  const pointer = { x: 0, vx: 0, last: 0, active: false };
  function step(t: number, dt: number) {
    for (const f of flags) {
      // A gust travels along the string; its strength breathes so the bunting has calm moments too.
      const breath = 0.55 + 0.45 * Math.sin(t * o.speed * 0.9 + 1.3);
      const goal = o.amplitude * breath * Math.sin(f.slot * kx - t * o.speed * Math.PI * 2);
      f.v += (-36 * (f.a - goal) - 3.2 * f.v) * dt;
      if (pointer.active) {
        const d = Math.abs(f.x - pointer.x) / (fw * 1.6);
        if (d < 1) f.v += pointer.vx * 0.9 * (1 - d) * dt;
      }
      f.a += f.v * dt;
      f.a = Math.max(-70, Math.min(70, f.a));
    }
    pointer.vx *= Math.pow(0.02, dt);
    paint();
  }
  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    const x = e.clientX - r.left;
    const now = performance.now();
    if (pointer.active && now > pointer.last) pointer.vx = Math.max(-4000, Math.min(4000, ((x - pointer.x) / (now - pointer.last)) * 1000));
    pointer.x = x;
    pointer.last = now;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  const ro = new ResizeObserver(() => {
    layout();
    paint();
  });
  ro.observe(root);
  layout();
  const cleanupDom = () => {
    svg.remove();
    flags.forEach((f) => f.el.remove());
  };
  if (reduced || o.speed <= 0) {
    // A held moment of the gust: flags caught mid-swing.
    for (const f of flags) f.a = o.amplitude * 0.5 * Math.sin(f.slot * kx - 0.6);
    paint();
    return () => {
      ro.disconnect();
      cleanupDom();
    };
  }
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  let raf = 0;
  let last = 0;
  let time = 0.8;
  let onScreen = true;
  for (let i = 0; i < 120; i++) step(time - (120 - i) / 60, 1 / 60);
  function tick(now: number) {
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt);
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
    root.removeEventListener("pointerleave", onLeave);
    cleanupDom();
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", "Summer fair").trim() || "Summer fair";
  const paletteRaw = str(values, "palette", "seaside");
  const paletteKey = CW_PALETTES[paletteRaw] ? paletteRaw : "seaside";
  const wall = color(values, "wall", "#efe3cf");
  const amplitude = num(values, "amplitude", 14);
  const wavelength = num(values, "wavelength", 8);
  const speed = num(values, "speed", 0.55);
  const rootRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const rig = rigRef.current;
    if (!root || !rig) return;
    return mountBunting(root, rig, { text, palette: CW_PALETTES[paletteKey], amplitude, wavelength, speed });
  }, [text, paletteKey, amplitude, wavelength, speed]);

  const vars = {
    position: "absolute",
    inset: 0,
    "--wall": wall,
    "--cw-font": `${slab.style.fontFamily}, Rockwell, Georgia, serif`,
  } as CSSProperties;

  return (
    <div ref={rootRef} className="cw-root" style={vars}>
      <style href="dl-character-wave" precedence="medium">
        {CW_CSS}
      </style>
      <span className="cw-sr">{text}</span>
      <div ref={rigRef} className="cw-rig" aria-hidden="true" />
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#7d6a52]">Sweep the pointer along the string to push the flags</p> : null}
    </div>
  );
}
