"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { CIR_CSS, CIR_EASINGS, CIR_ORIGINS, cirVars } from "../entries/circular-reveal";
import { color, num, str, useReducedMotion } from "./_runtime";

export default function Preview({ values, mode }: PreviewProps) {
  const base = color(values, "base", "#ffb547");
  const accent = color(values, "accent", "#1f6f86");
  const headline = str(values, "headline", "After dark") || "After dark";
  const originKey = CIR_ORIGINS[str(values, "origin", "center")] ? str(values, "origin", "center") : "center";
  const duration = num(values, "duration", 1100);
  const easing = CIR_EASINGS[str(values, "easing", "spring")] ?? CIR_EASINGS.smooth;
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);

  // Thumbnails toggle on their own: day, night, day.
  useEffect(() => {
    if (mode !== "card") return;
    const id = window.setInterval(() => setOpen((o) => !o), duration + (reduced ? 2400 : 1500));
    return () => window.clearInterval(id);
  }, [mode, duration, reduced]);

  return (
    <div
      data-origin={originKey}
      className={`cir absolute inset-0 font-sans${open ? " is-open" : ""}`}
      style={cirVars(base, accent, CIR_ORIGINS[originKey], duration, easing) as CSSProperties}
    >
      <style href="dl-circular-reveal" precedence="medium">
        {CIR_CSS}
      </style>
      <section className="cir-scene cir-first" aria-hidden={open} inert={open}>
        <span className="cir-sun" aria-hidden="true" />
        <span className="cir-hills" aria-hidden="true" />
        <div>
          <span className="cir-kicker">Golden hour</span>
          <p className="cir-title font-display">First light</p>
        </div>
      </section>
      <section className="cir-scene cir-second" aria-hidden={!open} inert={!open}>
        <span className="cir-stars" aria-hidden="true" />
        <span className="cir-moon" aria-hidden="true" />
        <div>
          <span className="cir-kicker">Night mode</span>
          <p className="cir-title font-display">{headline}</p>
        </div>
      </section>
      <button type="button" className="cir-btn" onClick={() => setOpen((o) => !o)}>
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
          </svg>
        )}
        {open ? "Bring back the sun" : "Draw the night"}
      </button>
      {mode === "stage" && (
        <p aria-hidden="true" className={`pointer-events-none absolute bottom-3 left-4 z-[4] m-0 text-xs ${open ? "text-white/60" : "text-[#6b4a22]"}`}>
          Press the button to turn day into night
        </p>
      )}
    </div>
  );
}
