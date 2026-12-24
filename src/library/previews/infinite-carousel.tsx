"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { CAROUSEL_CSS, IC_BRANDS, IC_ROWS, icGlow, icTile } from "../entries/infinite-carousel";
import { bool, color, num, str, startLoop, useReducedMotion } from "./_runtime";

export default function Preview({ values, mode }: PreviewProps) {
  const speed = num(values, "speed", 45);
  const sign = str(values, "direction", "left") === "right" ? -1 : 1;
  const gap = num(values, "gap", 16);
  const accent = color(values, "accent", "#e4572e");
  const tileRaw = str(values, "tileStyle", "solid");
  const tileStyle = ["solid", "outline", "plain"].includes(tileRaw) ? tileRaw : "solid";
  const tilt = num(values, "tilt", 16);
  const fade = bool(values, "fadeEdges", true);

  const reduced = useReducedMotion();
  // null = follow the reduced-motion default; a boolean = the user's explicit choice.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? reduced;
  const viewRef = useRef<HTMLDivElement>(null);
  const holds = useRef({ hover: false, focus: false, paused });

  useEffect(() => {
    holds.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const tracks = Array.from(view.querySelectorAll<HTMLElement>(".ic-track"));
    const offsets = tracks.map((_, r) => r * 97);
    const loop = startLoop(view, (_t, dt) => {
      const h = holds.current;
      const moving = !(h.hover || h.focus || h.paused);
      tracks.forEach((track, r) => {
        const period = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
        if (moving) offsets[r] += speed * IC_ROWS[r][1] * IC_ROWS[r][2] * sign * dt;
        if (period > 0) offsets[r] = ((offsets[r] % period) + period) % period;
        track.style.transform = `translate3d(${(-offsets[r]).toFixed(2)}px,0,0)`;
      });
    });
    return () => loop.stop();
  }, [speed, sign]);

  const brands = IC_BRANDS.map((b, i) => ({ ...b, ...icTile(accent, i) }));

  const list = (offset: number, hidden: boolean, key: number) => (
    <ul key={key} className="ic-list" aria-hidden={hidden || undefined}>
      {brands.map((_, i) => {
        const b = brands[(i + offset) % brands.length];
        return (
          <li key={i} className={`ic-tile ic-${tileStyle}`} style={{ "--a": b.a, "--b": b.b } as CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={b.glyph} fillRule="evenodd" />
            </svg>
            <span>
              <span className="ic-name font-display">{b.name}</span>
              <span className="ic-tag font-sans">{b.tag}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className="ic-root absolute inset-0"
      style={{ "--ic-gap": `${gap}px`, "--ic-tilt": `${tilt}deg`, "--ic-glow": icGlow(accent) } as CSSProperties}
    >
      <style href="dl-infinite-carousel" precedence="medium">
        {CAROUSEL_CSS}
      </style>
      <div
        ref={viewRef}
        role="region"
        aria-label="Studios we work with"
        className={`ic-view${fade ? " is-faded" : ""}`}
        onPointerEnter={() => {
          holds.current.hover = true;
        }}
        onPointerLeave={() => {
          holds.current.hover = false;
        }}
        onFocus={() => {
          holds.current.focus = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) holds.current.focus = false;
        }}
      >
        <div className="ic-plane">
          {IC_ROWS.map(([offset], r) => (
            <div key={r} className="ic-track">
              {[0, 1, 2].map((c) => list(offset, r > 0 || c > 0, c))}
            </div>
          ))}
        </div>
      </div>
      <div className="ic-shade" aria-hidden="true" />
      {mode === "stage" ? (
        <button type="button" className="ic-pause font-sans" onClick={() => setUserPaused(!paused)}>
          {paused ? "Play carousel" : "Pause carousel"}
        </button>
      ) : null}
      {mode === "stage" ? (
        <p aria-hidden="true" className="pointer-events-none absolute bottom-3 left-4 z-[2] m-0 text-xs text-[#6e6457]">
          Hover a card to lift it and hold the wall
        </p>
      ) : null}
    </div>
  );
}
