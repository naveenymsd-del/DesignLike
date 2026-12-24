"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { SPOT_CSS, spotVars } from "../entries/spotlight-card";
import { color, num, str, startLoop, useReducedMotion } from "./_runtime";

const BARS = [42, 64, 50, 78, 58, 90, 70, 96, 62, 84, 74, 100];

const HINT: CSSProperties = { position: "absolute", left: 16, bottom: 12, margin: 0, zIndex: 3, fontSize: 12, color: "rgba(243,233,216,.55)", pointerEvents: "none" };

export default function Preview({ values, mode }: PreviewProps) {
  const title = str(values, "title", "Night exposures") || "Night exposures";
  const accent = color(values, "accent", "#ffb25c");
  const size = num(values, "size", 340);
  const intensity = num(values, "intensity", 0.8);
  const radius = num(values, "radius", 22);
  const borderWidth = num(values, "borderWidth", 1.5);
  const reduced = useReducedMotion();
  const [saved, setSaved] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const redrawRef = useRef<() => void>(() => {});
  const sparkId = `sc-spark-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const root = rootRef.current;
    const grid = gridRef.current;
    if (!root || !grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".sc-card"));
    const pointer = { x: 0, y: 0, active: false };
    let w = grid.offsetWidth;
    let h = grid.offsetHeight;
    let x = w * 0.3;
    let y = h * 0.3;
    let o = 0.8;
    let vx = 0;
    let vy = 0;
    const frame = (t: number, dt: number) => {
      let tx: number;
      let ty: number;
      let to = 1;
      if (pointer.active) {
        tx = pointer.x;
        ty = pointer.y;
      } else if (focused.current) {
        tx = w * 0.3;
        ty = h * 0.5;
      } else if (reduced) {
        tx = w * 0.3;
        ty = h * 0.3;
        to = 0.85;
      } else {
        tx = w * (0.5 + Math.cos(t * 0.45 + 2.2) * 0.4);
        ty = h * (0.5 + Math.sin(t * 0.73 - 0.5) * 0.36);
        to = 0.9;
      }
      const k = reduced || dt === 0 ? 1 : 1 - Math.exp(-dt * 7);
      if (k === 1) {
        x = tx;
        y = ty;
        vx = 0;
        vy = 0;
      } else {
        vx += ((tx - x) * 70 - vx * 12) * dt;
        vy += ((ty - y) * 70 - vy * 12) * dt;
        x += vx * dt;
        y += vy * dt;
      }
      o += (to - o) * k;
      root.style.setProperty("--gx", `${(grid.offsetLeft + x).toFixed(1)}px`);
      root.style.setProperty("--gy", `${(grid.offsetTop + y).toFixed(1)}px`);
      root.style.setProperty("--o", o.toFixed(3));
      for (const card of cards) {
        card.style.setProperty("--x", `${(x - card.offsetLeft).toFixed(1)}px`);
        card.style.setProperty("--y", `${(y - card.offsetTop).toFixed(1)}px`);
        card.style.setProperty("--o", o.toFixed(3));
      }
    };
    const loop = startLoop(root, frame, { still: reduced, stillTime: 0 });
    redrawRef.current = loop.redraw;
    const move = (e: PointerEvent) => {
      const r = grid.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
      loop.redraw();
    };
    const leave = () => {
      pointer.active = false;
      loop.redraw();
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerdown", move);
    root.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(() => {
      w = grid.offsetWidth;
      h = grid.offsetHeight;
      loop.redraw();
    });
    ro.observe(grid);
    return () => {
      loop.stop();
      ro.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", move);
      root.removeEventListener("pointerleave", leave);
      redrawRef.current = () => {};
    };
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      className="sc-root absolute inset-0 font-sans"
      style={spotVars(accent, size, intensity, radius, borderWidth) as CSSProperties}
    >
      <style href="dl-spotlight-card" precedence="medium">
        {SPOT_CSS}
      </style>
      <div
        ref={gridRef}
        className="sc-grid"
        onFocus={() => {
          focused.current = true;
          redrawRef.current();
        }}
        onBlur={() => {
          focused.current = false;
          redrawRef.current();
        }}
      >
        <article className="sc-card sc-main">
          <div className="sc-inner">
            <span className="sc-orb" aria-hidden="true" />
            <span className="sc-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round">
                <path d="M5 18 12 5l7 13Z" />
                <circle cx="12" cy="14" r="1.6" fill="#fff" />
              </svg>
            </span>
            <h3 className="sc-title font-display">{title}</h3>
            <p className="sc-body">A tungsten torch sweeps over brushed-metal plates and catches the edge of every one it passes.</p>
            <button type="button" className="sc-btn" aria-pressed={saved} onClick={() => setSaved((s) => !s)}>
              {saved ? "Pinned to the wall" : "Pin this frame"}
            </button>
          </div>
        </article>
        <article className="sc-card">
          <div className="sc-inner">
            <p className="sc-label">Shutter speed</p>
            <p className="sc-stat font-display">1/250</p>
            <div className="sc-bars" aria-hidden="true">
              {BARS.map((v, i) => (
                <i key={i} style={{ height: `${v}%` }} />
              ))}
            </div>
          </div>
        </article>
        <article className="sc-card">
          <div className="sc-inner">
            <p className="sc-label">Colour temperature</p>
            <p className="sc-stat font-display">3200 K</p>
            <svg className="sc-spark" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={sparkId} x1="0" x2="1">
                  <stop offset="0" style={{ stopColor: "rgb(var(--sc-acc2))" }} />
                  <stop offset="1" style={{ stopColor: "rgb(var(--sc-acc))" }} />
                </linearGradient>
              </defs>
              <path
                d="M0 30 C12 28 16 12 28 16 S44 34 58 24 S78 6 90 12 S108 20 120 4"
                fill="none"
                stroke={`url(#${sparkId})`}
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </article>
      </div>
      {mode === "stage" && <p aria-hidden="true" style={HINT}>Sweep the torch across the plates</p>}
    </div>
  );
}
