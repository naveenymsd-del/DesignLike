"use client";

import { IconPlay } from "@/components/icons";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "../_kit/browser";
import { round } from "../_kit/color";
import { ControlGroup, ControlsPanel, OutputPanel, Panel, PresetRow, SelectField, Slider, ToolWorkspace } from "../_kit/kit";
import {
  BEZIER_PRESETS,
  Y_MAX,
  Y_MIN,
  animationCss,
  clampBezier,
  evaluateBezier,
  formatBezier,
  timingFunction,
  transitionCss,
  type Bezier,
} from "./generate";

interface State {
  bezier: Bezier;
  duration: number;
  delay: number;
  compare: string;
  property: string;
  distance: number;
}

const INITIAL: State = {
  bezier: [0.34, 1.56, 0.64, 1],
  duration: 800,
  delay: 0,
  compare: "Ease",
  property: "transform",
  distance: 240,
};

// SVG geometry: the unit square is UNIT px wide, y spans Y_MIN..Y_MAX.
const UNIT = 200;
const PAD = 24;
const W = UNIT + PAD * 2;
const H = (Y_MAX - Y_MIN) * UNIT + PAD * 2;
const sx = (x: number) => PAD + x * UNIT;
const sy = (y: number) => PAD + (Y_MAX - y) * UNIT;

const DOT = 24;

export default function TimingPlaygroundTool() {
  const [state, setState] = useState<State>(INITIAL);
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<0 | 1 | null>(null);
  const dotA = useRef<HTMLDivElement>(null);
  const dotB = useRef<HTMLDivElement>(null);

  const { bezier, duration, delay } = state;
  const compareCurve = BEZIER_PRESETS.find((p) => p.name === state.compare)?.value ?? BEZIER_PRESETS[0].value;

  const setBezier = (b: Bezier) => setState((s) => ({ ...s, bezier: clampBezier(b) }));
  const setPoint = (i: 0 | 1, x: number, y: number) => {
    const next: Bezier = [...bezier];
    next[i * 2] = round(x, 3);
    next[i * 2 + 1] = round(y, 3);
    setBezier(next);
  };

  const toCurve = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: (pt.x - PAD) / UNIT, y: Y_MAX - (pt.y - PAD) / UNIT };
  };

  const onPointerDown = (i: 0 | 1) => (e: ReactPointerEvent<SVGGElement>) => {
    e.preventDefault();
    dragging.current = i;
    svgRef.current?.setPointerCapture(e.pointerId);
    (e.currentTarget as SVGGElement).focus();
  };
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragging.current === null) return;
    const p = toCurve(e);
    if (p) setPoint(dragging.current, p.x, p.y);
  };
  const endDrag = (e: ReactPointerEvent<SVGSVGElement>) => {
    dragging.current = null;
    if (svgRef.current?.hasPointerCapture(e.pointerId)) svgRef.current.releasePointerCapture(e.pointerId);
  };

  const onKey = (i: 0 | 1) => (e: KeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    let x = bezier[i * 2];
    let y = bezier[i * 2 + 1];
    if (e.key === "ArrowLeft") x -= step;
    else if (e.key === "ArrowRight") x += step;
    else if (e.key === "ArrowUp") y += step;
    else if (e.key === "ArrowDown") y -= step;
    else return;
    e.preventDefault();
    setPoint(i, x, y);
  };

  const play = () => {
    const a = dotA.current;
    const b = dotB.current;
    if (!a || !b || reduced) return;
    setPlaying(true);
    const frames: Keyframe[] = [{ left: "0px" }, { left: `calc(100% - ${DOT}px)` }];
    const run = (el: HTMLElement, curve: Bezier) => {
      el.getAnimations().forEach((an) => an.cancel());
      return el.animate(frames, { duration, delay, easing: formatBezier(curve), fill: "none" });
    };
    const anA = run(a, bezier);
    run(b, compareCurve);
    anA.onfinish = () => {
      setPlaying(false);
      setProgress(1);
    };
  };

  const transition = useMemo(() => transitionCss(state), [state]);
  const animation = useMemo(() => animationCss(state), [state]);

  const curvePath = (b: Bezier) => `M ${sx(0)} ${sy(0)} C ${sx(b[0])} ${sy(b[1])}, ${sx(b[2])} ${sy(b[3])}, ${sx(1)} ${sy(1)}`;
  const handles: Array<{ i: 0 | 1; x: number; y: number; ax: number; ay: number }> = [
    { i: 0, x: bezier[0], y: bezier[1], ax: 0, ay: 0 },
    { i: 1, x: bezier[2], y: bezier[3], ax: 1, ay: 1 },
  ];

  const pos = (curve: Bezier) => `calc((100% - ${DOT}px) * ${evaluateBezier(curve, progress)})`;

  return (
    <ToolWorkspace
      preview={
        <Panel title="Curve and comparison">
          <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-start">
            <div className="mat-grid rounded-control border border-rule-soft p-2">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                className="block h-auto w-full touch-none select-none"
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                role="group"
                aria-label={`Easing curve editor, ${formatBezier(bezier)}`}
              >
                <rect x={sx(0)} y={sy(1)} width={UNIT} height={UNIT} fill="#ffffff" stroke="#c7ccd6" />
                <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="#c7ccd6" strokeDasharray="4 4" />
                <path d={curvePath(compareCurve)} fill="none" stroke="#9ca2c4" strokeWidth={2} strokeDasharray="6 4" />
                <path d={curvePath(bezier)} fill="none" stroke="#2433ff" strokeWidth={3} />
                <text x={sx(0)} y={sy(0) + 16} fontSize={11} fill="#565c6e">
                  0
                </text>
                <text x={sx(1) - 22} y={sy(0) + 16} fontSize={11} fill="#565c6e">
                  time
                </text>
                {handles.map((h) => (
                  <g key={h.i}>
                    <line x1={sx(h.ax)} y1={sy(h.ay)} x2={sx(h.x)} y2={sy(h.y)} stroke="#c8166a" strokeWidth={1.5} />
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label={`Handle ${h.i + 1} at x ${round(h.x, 2)}, y ${round(h.y, 2)}. Drag or use arrow keys; hold Shift for bigger steps.`}
                      className="cursor-grab outline-none focus-visible:[&>circle:last-child]:stroke-[#2433ff]"
                      onPointerDown={onPointerDown(h.i)}
                      onKeyDown={onKey(h.i)}
                    >
                      <circle cx={sx(h.x)} cy={sy(h.y)} r={20} fill="transparent" />
                      <circle cx={sx(h.x)} cy={sy(h.y)} r={9} fill="#c8166a" stroke="#ffffff" strokeWidth={3} />
                    </g>
                  </g>
                ))}
              </svg>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-3">
                {[
                  { label: "Your curve", ref: dotA, curve: bezier, color: "#2433ff" },
                  { label: `Comparison: ${state.compare}`, ref: dotB, curve: compareCurve, color: "#9ca2c4" },
                ].map((t) => (
                  <div key={t.label}>
                    <p className="mb-1 text-sm text-ink-2">{t.label}</p>
                    <div className="relative h-10 rounded-control bg-sheet-2">
                      <div
                        ref={t.ref}
                        aria-hidden
                        className="absolute top-2 rounded-full"
                        style={{ width: DOT, height: DOT, background: t.color, left: pos(t.curve) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {reduced ? (
                <p className="rounded-control bg-warning-wash p-3 text-sm text-ink-2">
                  Reduced motion is on, so playback is off. Drag the progress slider to step through both curves.
                </p>
              ) : (
                <Button onClick={play} icon={<IconPlay aria-hidden className="size-4" />} className="self-start" disabled={playing}>
                  {playing ? "Playing" : "Play comparison"}
                </Button>
              )}
              <Slider label="Progress" value={progress} min={0} max={1} step={0.01} onChange={setProgress} hint="Scrub to compare both curves at any point in time." />
              <p className="text-sm text-graphite">
                Timing function: <code className="font-mono text-ink">{timingFunction(bezier)}</code>
              </p>
            </div>
          </div>
        </Panel>
      }
      controls={
        <ControlsPanel onReset={() => setState(INITIAL)}>
          <PresetRow presets={BEZIER_PRESETS.map((p) => ({ name: p.name, value: p.value }))} onApply={(v) => setBezier([...v])} />
          <ControlGroup title="Control points">
            <Slider label="x1" value={bezier[0]} min={0} max={1} step={0.01} onChange={(v) => setBezier([v, bezier[1], bezier[2], bezier[3]])} />
            <Slider label="y1" value={bezier[1]} min={Y_MIN} max={Y_MAX} step={0.01} onChange={(v) => setBezier([bezier[0], v, bezier[2], bezier[3]])} />
            <Slider label="x2" value={bezier[2]} min={0} max={1} step={0.01} onChange={(v) => setBezier([bezier[0], bezier[1], v, bezier[3]])} />
            <Slider label="y2" value={bezier[3]} min={Y_MIN} max={Y_MAX} step={0.01} onChange={(v) => setBezier([bezier[0], bezier[1], bezier[2], v])} />
          </ControlGroup>
          <ControlGroup title="Timing">
            <Slider label="Duration" value={duration} min={50} max={5000} step={10} unit="ms" onChange={(v) => setState((s) => ({ ...s, duration: v }))} />
            <Slider label="Delay" value={delay} min={0} max={2000} step={10} unit="ms" onChange={(v) => setState((s) => ({ ...s, delay: v }))} />
            <SelectField
              label="Compare with"
              value={state.compare}
              options={BEZIER_PRESETS.map((p) => ({ value: p.name, label: p.name }))}
              onChange={(v) => setState((s) => ({ ...s, compare: v }))}
            />
          </ControlGroup>
          <ControlGroup title="Output">
            <SelectField
              label="Transition property"
              value={state.property}
              options={[
                { value: "transform", label: "transform" },
                { value: "opacity", label: "opacity" },
                { value: "all", label: "all" },
                { value: "background-color", label: "background-color" },
              ]}
              onChange={(v) => setState((s) => ({ ...s, property: v }))}
            />
            <Slider label="Keyframe distance" value={state.distance} min={0} max={800} step={4} unit="px" onChange={(v) => setState((s) => ({ ...s, distance: v }))} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[
            { id: "transition", label: "Transition", code: transition },
            { id: "animation", label: "Animation", code: animation },
          ]}
        />
      }
    />
  );
}
