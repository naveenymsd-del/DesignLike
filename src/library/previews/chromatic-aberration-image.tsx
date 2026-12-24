"use client";

import { createElement, useEffect, useRef, type CSSProperties } from "react";
import type { PreviewProps } from "../preview-registry";
import { CAI_CSS, CHANNELS, SUBJECTS, caiVars, mixHex, slip, stepPlates, type PlateSprings } from "../entries/chromatic-aberration-image";
import { bool, color, num, str, startLoop, trackPointer, useReducedMotion, type PointerState } from "./_runtime";

const HINT: CSSProperties = { position: "absolute", left: 16, bottom: 12, margin: 0, zIndex: 3, fontSize: 12, color: "rgba(52,42,32,.62)", pointerEvents: "none" };

export default function Preview({ values, mode }: PreviewProps) {
  const strength = num(values, "strength", 9);
  const speed = num(values, "speed", 0.8);
  const chKey = str(values, "channels", "riso") === "rgb" ? "rgb" : "riso";
  const ch = CHANNELS[chKey];
  const shapes = SUBJECTS[str(values, "subject", "still")] ?? SUBJECTS.still;
  const grain = bool(values, "grain", true);
  const paper = color(values, "paper", "#f5efe3");
  const reduced = useReducedMotion();
  const imgRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<SVGSVGElement>(null);
  const bRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const s: PlateSprings = { ax: 0, ay: 0, avx: 0, avy: 0, bx: 0, by: 0, bvx: 0, bvy: 0 };
    const place = () => {
      if (aRef.current) aRef.current.style.translate = `${s.ax}px ${s.ay}px`;
      if (bRef.current) bRef.current.style.translate = `${s.bx}px ${s.by}px`;
    };
    if (reduced) {
      Object.assign(s, { ax: strength * 0.5, ay: strength * 0.15, bx: -strength * 0.5, by: -strength * 0.15 });
      place();
      return;
    }
    const pointer: PointerState = { x: 0, y: 0, active: false };
    const untrack = trackPointer(img, pointer);
    const loop = startLoop(img, (t, dt) => {
      const r = img.getBoundingClientRect();
      const [tx, ty] = pointer.active
        ? [((pointer.x - r.width / 2) / (r.width / 2)) * strength, ((pointer.y - r.height / 2) / (r.height / 2)) * strength]
        : slip(t, speed, strength);
      stepPlates(s, tx, ty, Math.min(0.033, dt));
      place();
    });
    return () => {
      loop.stop();
      untrack();
    };
  }, [strength, speed, reduced]);

  const refs = [aRef, null, bRef];

  return (
    <div className="cai-wall absolute inset-0">
      <style href="dl-chromatic-aberration-image" precedence="medium">
        {CAI_CSS}
      </style>
      <figure className={"cai-print" + (chKey === "rgb" ? " is-light" : "")} style={{ ...(caiVars(chKey, paper) as CSSProperties), margin: 0 }}>
        <div ref={imgRef} className="cai-img">
          {ch.inks.map((ink, i) => (
            <svg
              key={ink}
              ref={refs[i] ?? undefined}
              className="cai-layer"
              aria-hidden="true"
              viewBox="0 0 400 300"
              preserveAspectRatio="xMidYMid slice"
              style={{ mixBlendMode: ch.blend }}
            >
              <rect width="400" height="300" fill={ch.ground} />
              {shapes.map((sh, k) => createElement(sh.el, { key: k, ...sh.a, fill: mixHex(ch.ground, ink, ch.invert ? 1 - sh.tone[i] : sh.tone[i]) }))}
            </svg>
          ))}
          {grain && <div className="cai-grain" aria-hidden="true" />}
        </div>
      </figure>
      {mode === "stage" && <p aria-hidden="true" style={HINT}>Move across the print to shift the plates</p>}
    </div>
  );
}
