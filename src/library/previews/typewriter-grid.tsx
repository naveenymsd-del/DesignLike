"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Special_Elite } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { TG_CSS, tgPhrases } from "../entries/typewriter-grid";
import { bool, color, num, str } from "./_runtime";

const elite = Special_Elite({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

// <engine> Generated from entries/typewriter-grid.ts (TG_ENGINE): edit it there, then re-sync.
interface TypewriterOptions {
  phrases: string[];
  /** Characters per line before the carriage returns. */
  columns: number;
  /** Keys per second. */
  speed: number;
  /** Seconds to rest after the last line of a phrase. */
  hold: number;
}

function mountTypewriter(root: HTMLElement, card: HTMLElement, lines: HTMLElement, o: TypewriterOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cols = Math.max(4, Math.round(o.columns));
  // Word-wrap every phrase to the line length; each phrase starts on a fresh line.
  const script: { s: string; last: boolean }[] = [];
  for (const p of o.phrases) {
    const out: string[] = [];
    let cur = "";
    for (const word of p.split(" ")) {
      const next = cur ? cur + " " + word : word;
      if (Array.from(next).length <= cols) cur = next;
      else {
        if (cur) out.push(cur);
        cur = Array.from(word).slice(0, cols).join("");
      }
    }
    if (cur) out.push(cur);
    out.forEach((s, i) => script.push({ s, last: i === out.length - 1 }));
  }
  if (script.length > 9) script.length = 9;
  if (!script.length) script.push({ s: " ", last: true });
  const hash = (i: number) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  let w = 1;
  let h = 1;
  let cw = 10;
  let lh = 16;
  let bail = 1;
  const carriage = { x: 0, v: 0, goal: 0 };
  const feed = { y: 0, v: 0, goal: 0 };
  let knock = 0;
  let li = 0;
  let ci = 0;
  let strokes = 0;
  let lineEl: HTMLElement | null = null;
  function newLine() {
    lineEl = document.createElement("div");
    lineEl.className = "tw-line";
    lines.appendChild(lineEl);
  }
  function strike(ch: string, animate: boolean) {
    if (!lineEl) newLine();
    const k = document.createElement("span");
    k.className = "tw-k";
    k.textContent = ch;
    const a = hash(strokes * 3 + 1);
    const b = hash(strokes * 3 + 2);
    const c = hash(strokes * 3 + 3);
    // Uneven key pressure: some letters print lighter, sit higher or lean.
    k.style.setProperty("--o", (0.74 + 0.26 * a).toFixed(2));
    k.style.setProperty("--j", ((b - 0.5) * 0.08).toFixed(3) + "em");
    k.style.setProperty("--r", ((c - 0.5) * 3.2).toFixed(2) + "deg");
    if (!animate) k.style.animation = "none";
    if (lineEl) lineEl.appendChild(k);
    strokes++;
  }
  function measure() {
    w = Math.max(1, root.clientWidth);
    h = Math.max(1, root.clientHeight);
    const fs = Math.min((w * 0.78) / (0.6 * cols), h * 0.105);
    cw = fs * 0.6;
    lh = fs * 1.6;
    bail = h * 0.76;
    root.style.setProperty("--fs", fs.toFixed(2));
    root.style.setProperty("--cw", cw.toFixed(2) + "px");
    root.style.setProperty("--lh", lh.toFixed(2) + "px");
  }
  // Card position that puts the next cell under the type guide and the current line just above the bail.
  const cardX = (col: number) => w / 2 - (2 + col + 0.5) * cw;
  const cardY = (line: number) => bail - 0.1 * lh - (1.2 + line + 1) * lh;
  function paint() {
    card.style.transform = "translate3d(" + cardX(carriage.x).toFixed(2) + "px, " + (cardY(feed.y) + knock).toFixed(2) + "px, 0)";
  }
  measure();
  if (reduced) {
    // A finished card: every line typed, the carriage resting at the end of the last one.
    script.forEach((line, i) => {
      newLine();
      for (const ch of Array.from(line.s)) strike(ch, false);
      if (i === script.length - 1) {
        carriage.x = Array.from(line.s).length;
        feed.y = i;
      }
    });
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(root);
    return () => {
      ro.disconnect();
      lines.textContent = "";
    };
  }
  // A designed first frame: the salutation is already on the card.
  newLine();
  if (script.length > 1) {
    for (const ch of Array.from(script[0].s)) strike(ch, false);
    li = 1;
    newLine();
  }
  feed.y = feed.goal = li;
  let phase = "type";
  let nextAt = 0.5;
  function step(t: number, dt: number) {
    while (t >= nextAt) {
      const line = script[li];
      if (phase === "type") {
        const chars = Array.from(line.s);
        const ch = chars[ci];
        strike(ch, true);
        ci++;
        carriage.goal = ci;
        knock = Math.min(cw * 0.05, 1.4);
        const base = 1 / o.speed;
        nextAt += base * (0.55 + 0.9 * hash(strokes * 7)) + (/[.,;:!?]/.test(ch) ? 0.22 : 0) - (ch === " " ? base * 0.3 : 0);
        if (ci >= chars.length) {
          phase = "return";
          nextAt = t + (line.last ? o.hold : 0.3);
        }
      } else if (phase === "return") {
        li++;
        ci = 0;
        if (li >= script.length) {
          phase = "eject";
          feed.goal = -14;
          nextAt = t + 1.1;
        } else {
          carriage.goal = 0;
          feed.goal = li;
          newLine();
          phase = "type";
          nextAt = t + 0.55;
        }
      } else {
        // Pull the full card and feed a blank one up from behind the platen.
        lines.textContent = "";
        lineEl = null;
        li = 0;
        newLine();
        carriage.x = carriage.goal = 0;
        carriage.v = 0;
        feed.y = 4;
        feed.v = 0;
        feed.goal = 0;
        phase = "type";
        nextAt = t + 1;
      }
    }
    // The carriage ratchets on a stiff spring; a return swings it home with a small bounce.
    carriage.v += (-620 * (carriage.x - carriage.goal) - 34 * carriage.v) * dt;
    carriage.x += carriage.v * dt;
    feed.v += (-170 * (feed.y - feed.goal) - 22 * feed.v) * dt;
    feed.y += feed.v * dt;
    knock *= Math.pow(0.0005, dt);
    paint();
  }
  const ro = new ResizeObserver(() => {
    measure();
    paint();
  });
  ro.observe(root);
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
  paint();
  play();
  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    lines.textContent = "";
  };
}
// </engine>

const DEFAULT_PHRASES = "Dear Ines,|The plums were perfect.|Back on Thursday with the keys.";

export default function Preview({ values, mode }: PreviewProps) {
  const phrases = tgPhrases(str(values, "phrases", DEFAULT_PHRASES));
  const ink = color(values, "color", "#25252d");
  const cardColor = color(values, "card", "#f6f0e2");
  const speed = Math.max(1, num(values, "speed", 11));
  const hold = num(values, "hold", 1400);
  const columns = num(values, "columns", 22);
  const grid = bool(values, "grid", true);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const key = phrases.join("\u0000");

  useEffect(() => {
    const root = rootRef.current;
    const cardEl = cardRef.current;
    const lines = linesRef.current;
    if (!root || !cardEl || !lines) return;
    return mountTypewriter(root, cardEl, lines, { phrases: key.split("\u0000"), columns, speed, hold: hold / 1000 });
  }, [key, columns, speed, hold]);

  const vars = {
    position: "absolute",
    inset: 0,
    "--ink": ink,
    "--card": cardColor,
    "--cols": columns,
    "--tw-font": `${elite.style.fontFamily}, "Courier New", monospace`,
  } as CSSProperties;

  return (
    <div ref={rootRef} className={grid ? "tw-root tw-grid" : "tw-root"} style={vars}>
      <style href="dl-typewriter-grid" precedence="medium">
        {TG_CSS}
      </style>
      <span className="tw-sr">{phrases.join(" ")}</span>
      <div className="tw-paper" aria-hidden="true">
        <div ref={cardRef} className="tw-card">
          <div ref={linesRef} className="tw-lines" />
        </div>
      </div>
      <div className="tw-bail" aria-hidden="true">
        <span className="tw-guide" />
      </div>
      <div className="tw-platen" aria-hidden="true" />
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#9a9a94]">Edit the lines to type your own note</p> : null}
    </div>
  );
}
