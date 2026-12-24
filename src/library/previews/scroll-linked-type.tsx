"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Newsreader } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { SLT_CSS, SLT_DEFAULT_TEXT } from "../entries/scroll-linked-type";
import { color, num, str } from "./_runtime";

const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], display: "swap", preload: false });

const RUNWAY = 3; // scroll length, in panel heights

// <engine> Generated from entries/scroll-linked-type.ts (SLT_ENGINE): edit it there, then re-sync.
interface ReadingOptions {
  base: string;
  accent: string;
  fill: string;
  effect: string;
  spread: number;
  /** true: loop until the reader scrolls. "always": loop and never hand over. false: follow scroll only. */
  autoplay: boolean | "always";
}

function mountReading(stage: HTMLElement, scroller: HTMLElement, o: ReadingOptions): () => void {
  const words: HTMLElement[] = [];
  for (const el of Array.from(stage.querySelectorAll(".slt-word"))) if (el instanceof HTMLElement) words.push(el);
  const rgb = (hex: string) => {
    const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
    const v = parseInt(s, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const cBase = rgb(o.base);
  const cFill = rgb(o.fill);
  const hl = rgb(o.accent).join(",");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = !reduced;
  const mix = (t: number) =>
    "rgb(" + Math.round(cBase[0] + (cFill[0] - cBase[0]) * t) + "," + Math.round(cBase[1] + (cFill[1] - cBase[1]) * t) + "," + Math.round(cBase[2] + (cFill[2] - cBase[2]) * t) + ")";
  const apply = (progress: number) => {
    const total = words.length + o.spread;
    words.forEach((el, i) => {
      const p = Math.min(1, Math.max(0, (progress * total - i) / o.spread));
      const e = 1 - Math.pow(1 - p, 3);
      // Rising words overshoot their baseline a touch and settle, like a word dropped onto the page.
      const q = p - 1;
      const back = 1 + 2.4 * q * q * q + 1.4 * q * q;
      el.style.color = mix(e);
      el.style.transform = motion && o.effect === "rise" ? "translateY(" + ((1 - back) * 0.3).toFixed(3) + "em)" : "none";
      el.style.filter = motion && o.effect === "blur" && p < 1 ? "blur(" + ((1 - e) * 0.12).toFixed(3) + "em)" : "none";
      el.style.opacity = o.effect === "fill" ? "1" : (0.62 + 0.38 * e).toFixed(3);
      // The marker swipes across while a word is being read, then fades to a faint stain.
      const width = Math.min(1, p * 2.4);
      const alpha = p <= 0 ? 0 : p < 0.55 ? 0.85 : 0.85 - 0.6 * Math.min(1, (p - 0.55) / 0.45);
      el.style.backgroundImage =
        alpha > 0 ? "linear-gradient(100deg, rgba(" + hl + "," + (alpha * 0.7).toFixed(3) + ") 0, rgba(" + hl + "," + alpha.toFixed(3) + ") .25em, rgba(" + hl + "," + alpha.toFixed(3) + ") calc(100% - .2em), rgba(" + hl + "," + (alpha * 0.6).toFixed(3) + "))" : "none";
      el.style.backgroundSize = (width * 100).toFixed(1) + "% 46%";
    });
    stage.style.setProperty("--slt-p", progress.toFixed(4));
  };
  // A slow read forward, a pause, then the page quietly resets.
  const loop = (t: number) => {
    const phase = (t % 11) / 11;
    const tri = phase < 0.62 ? phase / 0.62 : phase < 0.8 ? 1 : 1 - (phase - 0.8) / 0.2;
    const eased = tri * tri * (3 - 2 * tri);
    return Math.min(1, Math.max(0, eased * 1.12 - 0.04));
  };
  let auto = !!o.autoplay;
  let raf = 0;
  let last = 0;
  let time = 3.4;
  let onScreen = true;
  const fromScroll = () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    apply(max > 0 ? scroller.scrollTop / max : 0);
  };
  const tick = (now: number) => {
    time += last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    apply(loop(time));
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (!auto || reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  // Any real scroll hands control to the reader (unless autoplay is "always").
  const takeOver = () => {
    if (o.autoplay === "always" || !auto) return;
    auto = false;
    pause();
  };
  let scrollRaf = 0;
  const onScroll = () => {
    if (auto || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      fromScroll();
    });
  };
  const onIntent = () => {
    takeOver();
    onScroll();
  };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("wheel", onIntent, { passive: true });
  scroller.addEventListener("touchstart", onIntent, { passive: true });
  scroller.addEventListener("keydown", onIntent);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(stage);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  // First frame: the passage is already half read, mid-sentence.
  if (auto) apply(reduced ? 0.62 : loop(time));
  else fromScroll();
  play();
  return () => {
    pause();
    cancelAnimationFrame(scrollRaf);
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    scroller.removeEventListener("scroll", onScroll);
    scroller.removeEventListener("wheel", onIntent);
    scroller.removeEventListener("touchstart", onIntent);
    scroller.removeEventListener("keydown", onIntent);
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", SLT_DEFAULT_TEXT).trim() || SLT_DEFAULT_TEXT;
  const base = color(values, "baseColor", "#bdb09a");
  const accent = color(values, "accent", "#f4d64e");
  const fill = color(values, "fillColor", "#1d1a16");
  const effect = str(values, "effect", "rise");
  const spread = num(values, "spread", 4);
  const size = num(values, "size", 54);
  const stageMode = mode === "stage";
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scroller = scrollerRef.current;
    if (!stage || !scroller) return;
    // Cards loop forever; the stage loops until the visitor scrolls the page.
    return mountReading(stage, scroller, { base, accent, fill, effect, spread, autoplay: stageMode ? true : "always" });
  }, [text, base, accent, fill, effect, spread, stageMode]);

  const words = text.split(/\s+/).filter(Boolean);
  const vars = {
    position: "absolute",
    inset: 0,
    "--slt-base": base,
    "--slt-accent": accent,
    "--slt-fill": fill,
    "--slt-size": `${size}px`,
    "--slt-len": RUNWAY,
    "--slt-font": `${newsreader.style.fontFamily}, Georgia, serif`,
  } as CSSProperties;

  return (
    <div ref={stageRef} className="slt-stage" data-auto={stageMode ? undefined : ""} style={vars}>
      <style href="dl-scroll-linked-type" precedence="medium">
        {SLT_CSS}
      </style>
      <p className="slt-head" aria-hidden="true">
        Notes from the estuary
      </p>
      <div
        ref={scrollerRef}
        className="slt-scroll"
        tabIndex={stageMode ? 0 : undefined}
        role={stageMode ? "region" : undefined}
        aria-label={stageMode ? "Scroll to read the passage" : undefined}
      >
        <div className="slt-track">
          <div className="slt-pin">
            <p className="slt-text">
              {words.map((w, i) => (
                <span key={i}>
                  {i > 0 ? " " : null}
                  <span className="slt-word">{w}</span>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
      <div className="slt-rail" aria-hidden="true" />
      <p className="slt-folio" aria-hidden="true">
        41
      </p>
      {stageMode ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#8a7c66]">Scroll inside the page to read it in</p> : null}
    </div>
  );
}
