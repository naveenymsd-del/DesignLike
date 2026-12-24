"use client";

import { useEffect, useRef, useState } from "react";
import type { PreviewProps } from "../../../preview-registry";
import { bool, color, str, useReducedMotion } from "../../../previews/_runtime";

export interface FrameOptions {
  accent: string;
  density: "comfortable" | "compact";
  theme: "dark" | "light";
  company: string;
  animate: boolean;
  demo?: boolean;
}

type Mount = (root: HTMLElement, o: FrameOptions) => () => void;

interface FrameSpec {
  defaults: { accent: string; theme: "dark" | "light"; company: string };
  pageBg: string;
  hint: string;
  card: { backdrop: string; focus: { x: number; y: number; w: number; h: number } };
}

/** The dashboard is always laid out as a real 1280x800 screen in cards. */
const SCREEN_W = 1280;
const SCREEN_H = 800;
/** On the stage: never narrower than this layout width, never shorter than this height (scaled to fit instead). */
const STAGE_MIN_W = 1180;
const STAGE_MIN_H = 790;

/** 3% film grain, as a tiny SVG noise tile. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Hosts a dashboard engine inside a preview.
 * Card: a product shot. The live screen sits in a tilted glass window on the piece's own studio
 * backdrop, framing its most telling region, with the engine's slow demo loop running.
 * Stage: the whole screen, live, at real size when there is room and scaled to fit when there isn't.
 */
export function DashFrame({ values, mode, mount, spec }: PreviewProps & { mount: Mount; spec: FrameSpec }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ cw: 400, ch: 250 });
  const reduced = useReducedMotion();
  const d = spec.defaults;

  const accent = color(values, "accent", d.accent);
  const theme = str(values, "theme", d.theme) === "light" ? "light" : "dark";
  const density = str(values, "density", "comfortable") === "compact" ? "compact" : "comfortable";
  const company = str(values, "company", d.company).slice(0, 32);
  const animate = bool(values, "animate", true);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const apply = () => setView({ cw: Math.max(1, el.clientWidth), ch: Math.max(1, el.clientHeight) });
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    apply();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    return mount(el, { accent, theme, density, company, animate, demo: mode === "card" });
  }, [mount, accent, theme, density, company, animate, mode, reduced]);

  if (mode === "stage") {
    const s = Math.min(1, view.cw / STAGE_MIN_W, view.ch / STAGE_MIN_H);
    return (
      <div ref={outer} className="absolute inset-0 overflow-hidden" style={{ background: spec.pageBg }}>
        <div
          ref={inner}
          style={{ position: "absolute", left: 0, top: 0, width: view.cw / s, height: view.ch / s, transform: `scale(${s})`, transformOrigin: "0 0" }}
        />
        <p className="pointer-events-none absolute bottom-2.5 left-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white/80 backdrop-blur">
          {spec.hint}
        </p>
      </div>
    );
  }

  // Card: window 84% wide, rising from below the frame; the screen inside is cropped to the focus region.
  const f = spec.card.focus;
  const winW = view.cw * 0.84;
  const winH = view.ch * 0.92;
  const s = Math.max(winW / f.w, winH / f.h);
  return (
    <div ref={outer} className="absolute inset-0 overflow-hidden" style={{ background: spec.card.backdrop }}>
      <div
        aria-hidden="true"
        className="absolute"
        style={{
          left: view.cw * 0.08,
          top: view.ch * 0.13,
          width: winW,
          height: winH,
          borderRadius: 10,
          overflow: "hidden",
          transform: "perspective(1400px) rotateX(7deg) rotateY(-8deg) rotateZ(.6deg)",
          transformOrigin: "50% 100%",
          boxShadow:
            "0 1px 0 rgba(255,255,255,.35) inset, 0 0 0 1px rgba(0,0,0,.18), -18px 34px 50px -18px rgba(0,0,0,.55), -4px 10px 18px -6px rgba(0,0,0,.35)",
          background: spec.pageBg,
        }}
      >
        <div
          ref={inner}
          inert
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: SCREEN_W,
            height: SCREEN_H,
            transform: `scale(${s}) translate(${-f.x}px, ${-f.y}px)`,
            transformOrigin: "0 0",
          }}
        />
        {/* Glass: a soft key-light reflection across the window. */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(255,255,255,.16), rgba(255,255,255,0) 38%)" }} />
      </div>
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: 0.35, mixBlendMode: "overlay" }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 100% at 30% 20%, transparent 55%, rgba(0,0,0,.28))" }} />
    </div>
  );
}
