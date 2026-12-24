"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { CURTAIN_CSS, curtainTiming, curtainVars } from "../entries/curtain-reveal";
import { color, num, str, useReducedMotion } from "./_runtime";

export default function Preview({ values, mode }: PreviewProps) {
  const headline = str(values, "headline", "The lark ascends") || "The lark ascends";
  const panels = Math.max(1, Math.round(num(values, "panels", 7)));
  const panelColor = color(values, "panelColor", "#8c1c2b");
  const accent = color(values, "accent", "#d9a441");
  const direction = str(values, "direction", "up");
  const duration = num(values, "duration", 1050);
  const stagger = num(values, "stagger", 65);
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const { total, contentDelay } = curtainTiming(panels, duration, stagger);

  // Cards replay on their own so the thumbnail stays alive.
  useEffect(() => {
    if (mode !== "card" || reduced) return;
    const id = window.setInterval(() => setRun((r) => r + 1), total + 2200);
    return () => window.clearInterval(id);
  }, [mode, reduced, total]);

  return (
    <div
      className="cr absolute inset-0 font-sans"
      style={{ ...curtainVars(panelColor, accent), "--cr-total": `${total + 600}ms` } as CSSProperties}
    >
      <style href="dl-curtain-reveal" precedence="medium">
        {CURTAIN_CSS}
      </style>
      <div key={run} className="cr-stage">
        <div className="cr-scene">
          <div className="cr-bg" aria-hidden="true" />
          <div className="cr-content" style={{ animationDelay: `${contentDelay}ms` }}>
            <span className="cr-kicker">Opening night</span>
            <p className="cr-title font-display">{headline}</p>
            <span className="cr-rule" aria-hidden="true" />
          </div>
        </div>
        <div className="cr-panels" aria-hidden="true">
          {Array.from({ length: panels }, (_, i) => {
            const down = direction === "down" || (direction === "split" && i % 2 === 1);
            return (
              <div
                key={i}
                className={`cr-panel${down ? " is-down" : ""}`}
                style={{ animationDuration: `${duration}ms`, animationDelay: `${i * stagger}ms` }}
              />
            );
          })}
        </div>
      </div>
      {mode === "stage" && (
        <button type="button" className="cr-replay" onClick={() => setRun((r) => r + 1)}>
          Raise the curtain again
        </button>
      )}
      {mode === "stage" && (
        <p aria-hidden="true" className="pointer-events-none absolute bottom-3 left-4 z-[2] m-0 text-xs text-[#7a5a3a]">
          Press the button to raise the curtain again
        </p>
      )}
    </div>
  );
}
