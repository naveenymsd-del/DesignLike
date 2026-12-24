"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import type { PreviewProps } from "../preview-registry";
import { LIQUID_CSS, liquidVars } from "../entries/liquid-button";
import { color, num, str, startLoop, useReducedMotion, type LoopHandle } from "./_runtime";

const POOL = 5;
/** Seconds per self-running demo cycle (used until a real pointer arrives). */
const DEMO = 5.2;

interface Liquid {
  tx: number;
  ty: number;
  hot: boolean;
  pressed: boolean;
}

const HINT: CSSProperties = { position: "absolute", left: 16, bottom: 12, margin: 0, zIndex: 3, fontSize: 12, color: "rgba(40,32,24,.62)", pointerEvents: "none" };

export default function Preview({ values, mode }: PreviewProps) {
  const label = str(values, "label", "Pour the colour") || "Pour the colour";
  const background = color(values, "background", "#1b2a3f");
  const liquid = color(values, "liquid", "#e8452c");
  const textColor = color(values, "textColor", "#fbf1e2");
  const goo = num(values, "goo", 9);
  const wobble = num(values, "wobble", 1);
  const radius = num(values, "radius", 36);
  const surface = color(values, "surface", "#e7ddcd");

  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `lb-goo-${uid}`;
  const gradId = `lb-grad-${uid}`;
  const btnRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<SVGCircleElement>(null);
  const poolRefs = useRef<(SVGCircleElement | null)[]>([]);
  const state = useRef<Liquid>({ tx: 0, ty: 0, hot: false, pressed: false });
  /** true once a real pointer or keyboard user has touched the button: the demo then stops. */
  const touched = useRef(false);
  const loopRef = useRef<LoopHandle | null>(null);
  const [flags, setFlags] = useState({ hot: false, pressed: false });

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;
    let w = btn.clientWidth;
    let h = btn.clientHeight;
    let mx = w / 2;
    let my = h * 1.2;
    let mr = h * 0.3;
    let vx = 0;
    let vy = 0;
    let shown = { hot: false, pressed: false };

    const demo = (t: number) => {
      const p = t % DEMO;
      const s = state.current;
      s.hot = p > 0.7 && p < 4.4;
      s.pressed = p > 3.2 && p < 4.1;
      const k = Math.min(1, Math.max(0, (p - 0.7) / 2.4));
      s.tx = w * (0.12 + 0.76 * (0.5 - 0.5 * Math.cos(k * Math.PI)));
      s.ty = h * (0.55 + 0.18 * Math.sin(p * 3.1));
    };

    const frame = (t: number, dt: number) => {
      if (!touched.current && !reduced) demo(t);
      const s = state.current;
      if (s.hot !== shown.hot || s.pressed !== shown.pressed) {
        shown = { hot: s.hot, pressed: s.pressed };
        setFlags(shown);
      }
      const targetX = s.hot ? s.tx : w / 2;
      const targetY = s.hot ? s.ty : h * 1.15;
      const targetR = s.pressed ? Math.hypot(w, h) : s.hot ? h * 0.85 : h * 0.3;
      if (dt === 0) {
        mx = targetX;
        my = targetY;
        mr = targetR;
      } else {
        vx = (vx + (targetX - mx) * 180 * dt) * Math.pow(0.0015, dt);
        vy = (vy + (targetY - my) * 180 * dt) * Math.pow(0.0015, dt);
        mx += vx * dt;
        my += vy * dt;
        mr += (targetR - mr) * Math.min(1, dt * 7);
      }
      const main = mainRef.current;
      if (main) {
        main.setAttribute("cx", mx.toFixed(1));
        main.setAttribute("cy", my.toFixed(1));
        main.setAttribute("r", Math.max(0, mr).toFixed(1));
      }
      const level = s.hot ? 0.86 : 1;
      poolRefs.current.forEach((c, i) => {
        if (!c) return;
        c.setAttribute("cx", (((i + 0.5) / POOL) * w).toFixed(1));
        c.setAttribute("cy", (h * level + Math.sin(t * 2.2 * wobble + i * 1.3) * h * 0.1).toFixed(1));
        c.setAttribute("r", Math.max(0, h * 0.44 + Math.sin(t * 1.7 * wobble + i) * h * 0.05).toFixed(1));
      });
    };

    const loop = startLoop(btn, frame, { still: reduced, stillTime: 1 });
    loopRef.current = loop;
    const ro = new ResizeObserver(() => {
      w = btn.clientWidth;
      h = btn.clientHeight;
      loop.redraw();
    });
    ro.observe(btn);
    return () => {
      loop.stop();
      ro.disconnect();
      loopRef.current = null;
    };
  }, [reduced, wobble]);

  const update = (patch: Partial<Liquid>) => {
    touched.current = true;
    Object.assign(state.current, patch);
    setFlags({ hot: state.current.hot, pressed: state.current.pressed });
    loopRef.current?.redraw();
  };

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    update({ tx: e.clientX - r.left, ty: e.clientY - r.top, hot: true });
  };

  return (
    <div className="lb-stage absolute inset-0" style={liquidVars(background, liquid, textColor, radius, surface) as CSSProperties}>
      <style href="dl-liquid-button" precedence="medium">
        {LIQUID_CSS}
      </style>
      <button
        ref={btnRef}
        type="button"
        onPointerEnter={onMove}
        onPointerMove={onMove}
        onPointerLeave={() => update({ hot: false, pressed: false })}
        onPointerDown={() => update({ pressed: true })}
        onPointerUp={() => update({ pressed: false })}
        onPointerCancel={() => update({ pressed: false, hot: false })}
        onFocus={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) return;
          const b = e.currentTarget;
          update({ hot: true, tx: b.clientWidth / 2, ty: b.clientHeight / 2 });
        }}
        onBlur={() => update({ hot: false, pressed: false })}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") update({ pressed: true });
        }}
        onKeyUp={() => update({ pressed: false })}
        className={`lb-btn font-display${flags.hot ? " is-hot" : ""}${flags.pressed ? " is-pressed" : ""}`}
      >
        <svg aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--lb-liq-hi)" }} />
              <stop offset="0.7" style={{ stopColor: "var(--lb-liq)" }} />
            </linearGradient>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={goo} result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
            </filter>
          </defs>
          <g filter={`url(#${filterId})`} fill={`url(#${gradId})`}>
            <circle ref={mainRef} cx="50%" cy="120%" r="0" />
            {Array.from({ length: POOL }, (_, i) => (
              <circle
                key={i}
                ref={(el) => {
                  poolRefs.current[i] = el;
                }}
                cx={`${((i + 0.5) / POOL) * 100}%`}
                cy="102%"
                r="0"
              />
            ))}
          </g>
        </svg>
        <span className="lb-gloss" aria-hidden="true" />
        <span className="lb-label">{label}</span>
      </button>
      {mode === "stage" && <p aria-hidden="true" style={HINT}>Hover to tip the paint, press to flood it</p>}
    </div>
  );
}
