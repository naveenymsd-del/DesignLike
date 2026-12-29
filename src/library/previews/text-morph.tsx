"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { inkFilter, parseWords, TM_CSS } from "../entries/text-morph";
import { color, num, str } from "./_runtime";

// <engine> Generated from entries/text-morph.ts (ENGINE): edit it there, then re-sync.
interface TextMorphOptions {
  words: string[];
  /** Seconds the ink spends bleeding from one word into the next. */
  morph: number;
  /** Seconds each word rests. */
  hold: number;
}

function mountTextMorph(root: HTMLElement, a: HTMLElement, b: HTMLElement, ticks: HTMLElement[], o: TextMorphOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const list = o.words.length ? o.words : ["Inked"];
  const cycle = o.hold + o.morph;
  let index = -1;
  let time = 0;
  let raf = 0;
  let last = 0;
  let onScreen = true;
  // Fresh ink is glossy; it dries (loses its sheen) while each word rests.
  const sheen = root.querySelector("feSpecularLighting");
  let wetShown = -1;
  function paint(f: number) {
    const g = 1 - f;
    b.style.filter = "blur(" + Math.min(8 / f - 8, 100).toFixed(2) + "px)";
    b.style.opacity = (Math.pow(f, 0.4) * 100).toFixed(1) + "%";
    a.style.filter = "blur(" + Math.min(8 / g - 8, 100).toFixed(2) + "px)";
    a.style.opacity = (Math.pow(g, 0.4) * 100).toFixed(1) + "%";
  }
  function render() {
    const k = Math.floor(time / cycle);
    const i = k % list.length;
    if (i !== index) {
      index = i;
      a.textContent = list[i];
      b.textContent = list[(i + 1) % list.length];
      for (let t = 0; t < ticks.length; t++) ticks[t].classList.toggle("is-on", t <= i);
    }
    // Ease the bleed so ink spreads fast and settles slowly.
    const raw = Math.min(1, Math.max(0, (time - k * cycle - o.hold) / o.morph));
    const f = reduced ? 0 : 1 - Math.pow(1 - raw, 2.2);
    paint(f);
    // A small spring settle as each word lands.
    const since = time - k * cycle;
    const s = reduced ? 1 : 1 + 0.035 * Math.exp(-since * 5) * Math.cos(since * 11);
    a.style.scale = s.toFixed(4);
    const wet = reduced ? 0.25 : f > 0 ? 1 : 0.04 + 0.96 * Math.exp(-since * 1.8);
    if (sheen && Math.abs(wet - wetShown) > 0.01) {
      wetShown = wet;
      sheen.setAttribute("specularConstant", (wet * 1.1).toFixed(3));
    }
  }
  function tick(now: number) {
    time += last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    render();
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || list.length < 2 || raf || !onScreen || document.hidden) return;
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
  // Reduced motion and single words: the first word rests, fully inked.
  time = reduced ? 0 : 0.6;
  render();
  play();
  return () => {
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const words = parseWords(str(values, "words", "Drafted,Inked,Signed,Sealed"));
  const ink = color(values, "color", "#17213b");
  const paper = color(values, "paper", "#f2ece1");
  const fontSize = num(values, "fontSize", 148);
  const morph = Math.max(0.1, num(values, "morphTime", 1.2));
  const hold = Math.max(0, num(values, "holdTime", 1.8));
  const weight = str(values, "fontWeight", "600");
  const filterId = "tm-ink-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLSpanElement>(null);
  const bRef = useRef<HTMLSpanElement>(null);
  const ticksRef = useRef<HTMLDivElement>(null);
  const key = words.join("\u0000");

  useEffect(() => {
    const root = rootRef.current;
    const a = aRef.current;
    const b = bRef.current;
    if (!root || !a || !b) return;
    const ticks = Array.from(ticksRef.current?.children ?? []) as HTMLElement[];
    return mountTextMorph(root, a, b, ticks, { words: key.split("\u0000"), morph, hold });
  }, [key, morph, hold]);

  const vars = { position: "absolute", inset: 0, "--ink": ink, "--paper": paper, "--fs": fontSize, "--fw": Number(weight) || 600 } as CSSProperties;

  return (
    <div ref={rootRef} className="tm-root" style={vars}>
      <style href="dl-text-morph" precedence="medium">
        {TM_CSS}
      </style>
      <svg aria-hidden="true" width="0" height="0" className="absolute" dangerouslySetInnerHTML={{ __html: inkFilter(filterId, false) }} />
      <span className="sr-only">{words.join(", ")}</span>
      <div className="tm-stack" aria-hidden="true">
        <div className="tm-word" style={{ filter: `url(#${filterId})` }}>
          <span ref={aRef}>{words[0]}</span>
          <span ref={bRef} style={{ opacity: 0 }}>
            {words[1 % words.length]}
          </span>
        </div>
        <div ref={ticksRef} className="tm-ticks">
          {words.map((w, i) => (
            <span key={`${i}-${w}`} className="tm-tick" />
          ))}
        </div>
      </div>
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 m-0 font-sans text-xs text-[#7a6a55]">Edit the words to write your own sequence</p> : null}
    </div>
  );
}
