"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Fraunces } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { KWS_CSS, KWS_TRIGGERS, kwsFit, splitHalves } from "../entries/kinetic-word-split";
import { color, num, str } from "./_runtime";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], display: "swap", preload: false });

// <engine> Generated from entries/kinetic-word-split.ts (KWS_ENGINE): edit it there, then re-sync.
interface WordSplitOptions {
  trigger: "loop" | "hover";
  /** Spring duration in ms. */
  duration: number;
}

function mountWordSplit(root: HTMLElement, el: HTMLElement, o: WordSplitOptions): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (open: boolean) => {
    if (open) el.setAttribute("data-open", "");
    else el.removeAttribute("data-open");
    if (o.trigger === "hover") el.setAttribute("aria-pressed", String(open));
  };
  if (o.trigger === "hover") {
    let hovered = false;
    let pinned = reduced;
    let focused = false;
    const sync = () => set(hovered || pinned || focused);
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      sync();
    };
    const leave = () => {
      hovered = false;
      sync();
    };
    const click = () => {
      pinned = !pinned;
      sync();
    };
    const focus = () => {
      focused = el.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);
    sync();
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", click);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
    };
  }
  // Timed loop. Reduced motion shows the opened title, still.
  if (reduced) {
    set(true);
    return () => {};
  }
  let open = false;
  let id = 0;
  let onScreen = true;
  const next = () => {
    open = !open;
    set(open);
    id = window.setTimeout(next, o.duration + (open ? 2300 : 900));
  };
  const start = () => {
    if (!id && onScreen && !document.hidden) id = window.setTimeout(next, open ? 1200 : 650);
  };
  const stop = () => {
    window.clearTimeout(id);
    id = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);
  set(false);
  start();
  return () => {
    stop();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", "Slow light").trim() || "Slow light";
  const accentText = str(values, "accentText", "Revised").trim() || "Revised";
  const cloth = color(values, "cloth", "#1f3a31");
  const ink = color(values, "color", "#ede3c9");
  const gap = num(values, "gap", 2.4);
  const duration = num(values, "duration", 1100);
  const triggerRaw = str(values, "trigger", "loop");
  const trigger = (KWS_TRIGGERS.includes(triggerRaw) ? triggerRaw : "loop") as "loop" | "hover";
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const el = titleRef.current;
    if (!root || !el) return;
    return mountWordSplit(root, el, { trigger, duration });
  }, [trigger, duration]);

  const [left, right] = splitHalves(text);
  const vars = {
    position: "absolute",
    inset: 0,
    "--cloth": cloth,
    "--ink": ink,
    "--kws-gap": `${gap}em`,
    "--kws-dur": `${duration}ms`,
    "--kws-fit": kwsFit(text, gap),
    "--kws-font": `${fraunces.style.fontFamily}, Georgia, serif`,
  } as CSSProperties;

  const line: ReactNode = (
    <>
      <span className="kws-sr">{`${text}, ${accentText}`}</span>
      <span className="kws-line" aria-hidden="true">
        <span className="kws-side">{left}</span>
        <span className="kws-gap">
          <span className="kws-plate" />
          <span className="kws-accent">{accentText}</span>
        </span>
        <span className="kws-side">{right}</span>
      </span>
    </>
  );
  const setTitle = (el: HTMLElement | null) => {
    titleRef.current = el;
  };

  return (
    <div ref={rootRef} className="kws-stage" style={vars}>
      <style href="dl-kinetic-word-split" precedence="medium">
        {KWS_CSS}
      </style>
      <div className="kws-book">
        <div className="kws-pages" />
        <div className="kws-cover">
          <div className="kws-frame" />
          {trigger === "hover" ? (
            <button key="hover" ref={setTitle} type="button" className="kws" aria-pressed="false">
              {line}
            </button>
          ) : (
            <div key="loop" ref={setTitle} className="kws">
              {line}
            </div>
          )}
          <p className="kws-imprint" aria-hidden="true">
            Halden Press
          </p>
        </div>
      </div>
      {mode === "stage" ? (
        <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#7a6c58]">
          {trigger === "hover" ? "Hover or tap the title to part it" : "Set the trigger to hover to part the title yourself"}
        </p>
      ) : null}
    </div>
  );
}
