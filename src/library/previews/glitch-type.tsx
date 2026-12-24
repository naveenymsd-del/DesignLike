"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { Anton, Instrument_Serif } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { MR_CSS, MR_PRESSES, mrFit, mrInkFilter } from "../entries/glitch-type";
import { color, num, str } from "./_runtime";

const anton = Anton({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const serif = Instrument_Serif({ weight: "400", style: "italic", subsets: ["latin"], display: "swap", preload: false });

// <engine> Generated from entries/glitch-type.ts (MR_ENGINE): edit it there, then re-sync.
interface MisprintOptions {
  text: string;
  /** Largest offset of the second plate, in px at a 760px-wide sheet. */
  slip: number;
  press: "worn" | "taut";
}

function mountMisprint(root: HTMLElement, sheet: HTMLElement, o: MisprintOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mark =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="10.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M20 1v38M1 20h38" stroke="currentColor" stroke-width="1.7"/></svg>';
  const plates: HTMLElement[] = [];
  for (const name of ["a", "b"]) {
    const plate = document.createElement("div");
    plate.className = "mr-plate mr-" + name;
    plate.setAttribute("aria-hidden", "true");
    plate.innerHTML = '<span class="mr-reg mr-tl">' + mark + '</span><span class="mr-reg mr-tr">' + mark + "</span>";
    const word = document.createElement("div");
    word.className = "mr-word";
    word.textContent = o.text;
    plate.appendChild(word);
    sheet.insertBefore(plate, sheet.firstChild);
    plates.unshift(plate);
  }
  // Worn presses overshoot and wobble; taut ones snap home with a single small bounce.
  const press = o.press === "taut" ? { k: 360, c: 21 } : { k: 150, c: 8 };
  const s = [
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
  ];
  const pointer = { x: 0, y: 0, active: false };
  let scale = 1;
  function measure() {
    scale = Math.min(1.5, Math.max(0.42, sheet.clientWidth / 760));
  }
  function paint() {
    for (let i = 0; i < 2; i++) {
      const p = s[i];
      const r = p.x * 0.02 - p.y * 0.012;
      plates[i].style.transform = "translate3d(" + p.x.toFixed(2) + "px, " + p.y.toFixed(2) + "px, 0) rotate(" + r.toFixed(3) + "deg)";
    }
  }
  // Where the second plate wants to be. A real two-colour pull is never perfectly in register.
  function target(t: number): [number, number] {
    const slip = o.slip * scale;
    if (pointer.active) {
      const nx = Math.max(-1, Math.min(1, (pointer.x / Math.max(1, root.clientWidth)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (pointer.y / Math.max(1, root.clientHeight)) * 2 - 1));
      return [nx * slip * 1.4, ny * slip * 0.9];
    }
    const cycle = 3.4;
    const k = Math.floor(t / cycle);
    const phase = t - k * cycle;
    if (phase > 1.5 && phase < 2.35) {
      const angle = k * 2.39996 + 0.6;
      return [Math.cos(angle) * slip, Math.sin(angle) * slip * 0.6];
    }
    return [slip * 0.12, slip * 0.08];
  }
  function step(t: number, dt: number) {
    const [tx, ty] = target(t);
    // The first plate is the key plate: it drifts a little against the second, on a stiffer spring.
    const goals = [
      [-tx * 0.22, -ty * 0.22, 1.8],
      [tx, ty, 1],
    ];
    const h = dt / 2;
    for (let sub = 0; sub < 2; sub++) {
      for (let i = 0; i < 2; i++) {
        const p = s[i];
        const g = goals[i];
        const k = press.k * g[2];
        p.vx += (-k * (p.x - g[0]) - press.c * p.vx) * h;
        p.vy += (-k * (p.y - g[1]) - press.c * p.vy) * h;
        p.x += p.vx * h;
        p.y += p.vy * h;
      }
    }
    paint();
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
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(sheet);
  if (reduced) {
    // A still proof, printed slightly out of register.
    s[1].x = o.slip * scale * 0.4;
    s[1].y = o.slip * scale * 0.24;
    paint();
    return () => {
      ro.disconnect();
      plates.forEach((p) => p.remove());
    };
  }
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  let raf = 0;
  let last = 0;
  let time = 1.05;
  let onScreen = true;
  function tick(now: number) {
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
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
  step(time, 0);
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    plates.forEach((p) => p.remove());
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", "Off register").trim() || "Off register";
  const plateA = color(values, "plateA", "#e0412c");
  const plateB = color(values, "plateB", "#1f3d86");
  const paper = color(values, "paper", "#f0e8d9");
  const slip = num(values, "slip", 18);
  const pressRaw = str(values, "press", "worn");
  const press = (MR_PRESSES.includes(pressRaw) ? pressRaw : "worn") as "worn" | "taut";
  const filterId = "mr-ink-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const sheet = sheetRef.current;
    if (!root || !sheet) return;
    return mountMisprint(root, sheet, { text, slip, press });
  }, [text, slip, press]);

  const vars = {
    position: "absolute",
    inset: 0,
    "--paper": paper,
    "--a": plateA,
    "--b": plateB,
    "--fs": 220,
    "--fit": mrFit(text),
    "--mr-filter": `url(#${filterId})`,
    "--mr-display": `${anton.style.fontFamily}, Impact, "Arial Narrow", sans-serif`,
    "--mr-serif": `${serif.style.fontFamily}, Georgia, serif`,
  } as CSSProperties;

  return (
    <div ref={rootRef} className="mr-root" style={vars}>
      <style href="dl-misregistered-print" precedence="medium">
        {MR_CSS}
      </style>
      <svg aria-hidden="true" width="0" height="0" className="absolute" dangerouslySetInnerHTML={{ __html: mrInkFilter(filterId, false) }} />
      <div ref={sheetRef} className="mr-sheet">
        <span className="mr-sr">{text}</span>
        <p className="mr-note mr-note-l" aria-hidden="true">
          Proof, second state
        </p>
        <p className="mr-note mr-note-r" aria-hidden="true">
          7/40
        </p>
      </div>
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#6f6a60]">Move across the sheet to slip the second plate</p> : null}
    </div>
  );
}
