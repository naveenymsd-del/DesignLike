"use client";

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { PreviewProps } from "../preview-registry";
import { XG_CSS, XG_KINDS, XG_NAMES, xgArt, xgTemplate } from "../entries/expandable-grid";
import { color, num, useReducedMotion } from "./_runtime";

export default function Preview({ values, mode }: PreviewProps) {
  const columns = Math.max(2, Math.min(4, Math.round(num(values, "columns", 3))));
  const tiles = Math.max(2, Math.min(XG_NAMES.length, Math.round(num(values, "tiles", 6))));
  const gap = num(values, "gap", 10);
  const ratio = num(values, "ratio", 2.6);
  const accent = color(values, "accent", "#e0a43a");
  const duration = num(values, "duration", 760);
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(mode === "card" ? 0 : null);

  // Card thumbnails cycle through tiles on a slow loop.
  useEffect(() => {
    if (mode !== "card" || reduced) return;
    const id = window.setInterval(() => setActive((a) => (a === null ? 0 : a + 1 < tiles ? a + 1 : null)), 2000);
    return () => window.clearInterval(id);
  }, [mode, reduced, tiles]);

  const current = active !== null && active < tiles ? active : null;
  const rows = Math.ceil(tiles / columns);
  const ac = current === null ? -1 : current % columns;
  const ar = current === null ? -1 : Math.floor(current / columns);
  const ease = "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)";
  const t = reduced ? 0 : duration;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && current !== null) {
      e.preventDefault();
      setActive(null);
    }
  };

  return (
    <div className="absolute inset-0 font-sans">
      <style href="dl-expandable-grid" precedence="medium">
        {XG_CSS}
      </style>
      <div
        role="group"
        aria-label="Studies"
        onKeyDown={onKeyDown}
        className={`xg grid h-full w-full${current !== null ? " has-active" : ""}`}
        style={
          {
            gap,
            gridTemplateColumns: xgTemplate(columns, ac, ratio),
            gridTemplateRows: xgTemplate(rows, ar, ratio),
            transition: `grid-template-columns ${t}ms ${ease}, grid-template-rows ${t}ms ${ease}`,
            "--xg-t": `${t}ms`,
          } as CSSProperties
        }
      >
        {XG_NAMES.slice(0, tiles).map((name, i) => {
          const open = i === current;
          return (
            <button
              key={name}
              type="button"
              className="xg-tile"
              aria-expanded={open}
              onClick={() => setActive(open ? null : i)}
              style={{ background: xgArt(i, accent) }}
            >
              <span className="xg-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="xg-text">
                <span className="xg-kind">{XG_KINDS[i % XG_KINDS.length]}</span>
                <span className="xg-title font-display">{name}</span>
                <span className="xg-cap">
                  Card {i + 1} of {tiles}: two coats over a primed wall. Press again or Escape to close.
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {mode === "stage" ? (
        <p aria-hidden="true" className="pointer-events-none absolute bottom-1 left-4 m-0 text-[11px] text-[#b7c7bd]">
          Click a paint card to open it
        </p>
      ) : null}
    </div>
  );
}
