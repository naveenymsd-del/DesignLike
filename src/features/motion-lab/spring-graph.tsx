"use client";

import { useId, useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { normalizeSpring, settleTime, solveSpring, type SpringParams } from "@/lib/motion/spring";

/**
 * Spring curve graph. The handle sits on the first peak; drag it sideways to
 * change how fast the spring arrives (stiffness) and up or down to change how
 * far it overshoots (damping). Arrow keys do the same.
 */

const W = 520;
const H = 260;
const PAD = { l: 34, r: 16, t: 22, b: 30 };
const Y_MIN = -0.1;
const Y_MAX = 1.6;

/** First peak of an underdamped spring started from rest, or null if it never overshoots. */
export function springPeak(p: SpringParams): { t: number; x: number } | null {
  const s = solveSpring({ ...p, velocity: 0 });
  if (s.zeta >= 1) return null;
  const wd = s.omega0 * Math.sqrt(1 - s.zeta * s.zeta);
  const t = Math.PI / wd;
  return { t, x: s.position(t) };
}

/** Inverse of springPeak: spring params whose first peak lands at time t with overshoot o (0..0.6). */
export function springFromPeak(t: number, o: number, mass: number): Required<SpringParams> {
  const os = Math.min(0.6, Math.max(0.002, o));
  const ln = Math.log(os);
  const zeta = -ln / Math.sqrt(Math.PI * Math.PI + ln * ln);
  const wd = Math.PI / Math.max(0.03, t);
  const omega0 = wd / Math.sqrt(1 - zeta * zeta);
  const stiffness = mass * omega0 * omega0;
  const damping = 2 * zeta * Math.sqrt(stiffness * mass);
  return normalizeSpring({ stiffness: Math.round(stiffness), damping: Math.round(damping * 10) / 10, mass, velocity: 0 });
}

export function SpringGraph({
  spring,
  onChange,
  accent = "#16161A",
  className,
  label = "Spring curve",
}: {
  spring: Required<SpringParams>;
  onChange?: (s: Required<SpringParams>) => void;
  accent?: string;
  className?: string;
  label?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const titleId = useId();
  const { path, end, peak, span } = useMemo(() => {
    const sol = solveSpring(spring);
    const settle = settleTime(sol);
    const pk = springPeak(spring);
    // Fixed-ish window so dragging feels stable: at least 1.2 s, or the settle time.
    const spanS = Math.max(1.2, Math.min(4, settle * 1.08));
    const pts: string[] = [];
    const N = 220;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * spanS;
      pts.push(`${i === 0 ? "M" : "L"}${x(t / spanS).toFixed(2)} ${y(sol.position(t)).toFixed(2)}`);
    }
    return { path: pts.join(" "), end: settle, peak: pk, span: spanS };
  }, [spring]);

  const update = (t: number, o: number) => onChange?.(springFromPeak(t, o, spring.mass));

  const onPointer = (e: PointerEvent<SVGCircleElement | SVGSVGElement>) => {
    if (!onChange || e.buttons !== 1) return;
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    const t = ((px - PAD.l) / (W - PAD.l - PAD.r)) * span;
    const v = Y_MAX - ((py - PAD.t) / (H - PAD.t - PAD.b)) * (Y_MAX - Y_MIN);
    update(Math.max(0.04, t), v - 1);
  };

  const onKey = (e: KeyboardEvent<SVGCircleElement>) => {
    if (!onChange) return;
    const pk = peak ?? { t: 0.3, x: 1.002 };
    const big = e.shiftKey ? 4 : 1;
    let t = pk.t;
    let o = pk.x - 1;
    if (e.key === "ArrowRight") t += 0.01 * big;
    else if (e.key === "ArrowLeft") t = Math.max(0.04, t - 0.01 * big);
    else if (e.key === "ArrowUp") o += 0.01 * big;
    else if (e.key === "ArrowDown") o = Math.max(0.002, o - 0.01 * big);
    else return;
    e.preventDefault();
    update(t, o);
  };

  const hx = peak ? x(peak.t / span) : x(Math.min(1, end / span));
  const hy = peak ? y(peak.x) : y(1);
  const overshootPct = peak ? Math.round((peak.x - 1) * 1000) / 10 : 0;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="group"
      aria-labelledby={titleId}
      onPointerMove={onPointer}
      style={{ touchAction: "none", userSelect: "none" }}
    >
      <title id={titleId}>{label}</title>
      {/* grid */}
      {[0, 0.5, 1, 1.5].map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke={v === 1 ? "#16161A" : "#ECECEF"} strokeOpacity={v === 1 ? 0.35 : 1} strokeDasharray={v === 1 ? "4 4" : undefined} />
          <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6E6E78">
            {v}
          </text>
        </g>
      ))}
      {Array.from({ length: Math.floor(span / 0.25) + 1 }, (_, i) => i * 0.25).map((t) => (
        <g key={t}>
          <line x1={x(t / span)} x2={x(t / span)} y1={PAD.t} y2={H - PAD.b} stroke="#ECECEF" />
          <text x={x(t / span)} y={H - PAD.b + 16} textAnchor="middle" fontSize="11" fill="#6E6E78">
            {Math.round(t * 1000)}
          </text>
        </g>
      ))}
      <text x={W - PAD.r} y={H - 4} textAnchor="end" fontSize="11" fill="#6E6E78">
        ms
      </text>
      {/* settle marker */}
      {end <= span && (
        <g>
          <line x1={x(end / span)} x2={x(end / span)} y1={PAD.t} y2={H - PAD.b} stroke={accent} strokeOpacity="0.35" strokeDasharray="2 3" />
          <text x={x(end / span) + (end / span > 0.7 ? -5 : 5)} y={PAD.t + 10} fontSize="11" fill="#6E6E78" textAnchor={end / span > 0.7 ? "end" : "start"}>
            settles {Math.round(end * 1000)} ms
          </text>
        </g>
      )}
      <path d={path} fill="none" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {onChange && (
        <g>
          {peak && <line x1={hx} x2={hx} y1={hy} y2={y(1)} stroke={accent} strokeOpacity="0.4" />}
          <circle
            cx={hx}
            cy={hy}
            r="9"
            fill="#FFFFFF"
            stroke={accent}
            strokeWidth="2.5"
            tabIndex={0}
            role="slider"
            aria-label="Peak: drag sideways for speed, up or down for overshoot"
            aria-valuemin={0}
            aria-valuemax={60}
            aria-valuenow={overshootPct}
            aria-valuetext={`${overshootPct}% overshoot, peak at ${peak ? Math.round(peak.t * 1000) : 0} ms`}
            style={{ cursor: "grab", outline: "none" }}
            className="focus-visible:[stroke:#3D4BFF] focus-visible:[stroke-width:4]"
            onPointerDown={(e) => {
              (e.currentTarget.ownerSVGElement ?? e.currentTarget).setPointerCapture?.(e.pointerId);
            }}
            onKeyDown={onKey}
          />
          <text x={Math.min(hx + 12, W - 120)} y={Math.max(hy - 12, 14)} fontSize="11.5" fill="#16161A">
            {overshootPct > 0 ? `${overshootPct}% overshoot` : "no overshoot"}
          </text>
        </g>
      )}
    </svg>
  );
}

function x(p: number) {
  return PAD.l + p * (W - PAD.l - PAD.r);
}
function y(v: number) {
  return PAD.t + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * (H - PAD.t - PAD.b);
}
