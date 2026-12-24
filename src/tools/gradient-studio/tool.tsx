"use client";

import { IconArrowsSwap, IconDownload, IconPlus, IconTrash } from "@/components/icons";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { clamp, rgba, round } from "../_kit/color";
import { downloadCanvas } from "../_kit/browser";
import {
  ActionButton,
  ColorField,
  ControlGroup,
  ControlsPanel,
  OutputPanel,
  PresetRow,
  PreviewFrame,
  Segmented,
  Slider,
  ToolWorkspace,
  checkerboard,
} from "../_kit/kit";
import {
  GRADIENT_PRESETS,
  colorAt,
  conicStartAngle,
  farthestCorner,
  gradientCss,
  gradientValue,
  linearGradientPoints,
  newStop,
  sortStops,
  stateFromPreset,
  type GradientState,
  type GradientStop,
  type GradientType,
} from "./generate";

interface State extends GradientState {
  selected: string;
  exportW: number;
  exportH: number;
}

function initialState(): State {
  const g = stateFromPreset(GRADIENT_PRESETS[0]);
  return { ...g, selected: g.stops[0].id, exportW: 1920, exportH: 1080 };
}

const EXPORT_SIZES: ReadonlyArray<{ name: string; value: readonly [number, number] }> = [
  { name: "1920 × 1080", value: [1920, 1080] },
  { name: "1080 × 1080", value: [1080, 1080] },
  { name: "1080 × 1350", value: [1080, 1350] },
  { name: "3840 × 2160", value: [3840, 2160] },
];

function paintGradient(canvas: HTMLCanvasElement, g: GradientState) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  const cx = (g.centerX / 100) * w;
  const cy = (g.centerY / 100) * h;
  let grad: CanvasGradient;
  if (g.type === "linear") {
    const p = linearGradientPoints(g.angle, w, h);
    grad = ctx.createLinearGradient(p.x0, p.y0, p.x1, p.y1);
  } else if (g.type === "radial") {
    grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, farthestCorner(cx, cy, w, h));
  } else {
    grad = ctx.createConicGradient(conicStartAngle(g.angle), cx, cy);
  }
  for (const s of sortStops(g.stops)) grad.addColorStop(clamp(s.position, 0, 100) / 100, rgba(s.color, s.alpha));
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export default function GradientStudioTool() {
  const [state, setState] = useState<State>(initialState);
  const { toast } = useToast();
  const trackRef = useRef<HTMLDivElement>(null);
  const stops = useMemo(() => sortStops(state.stops), [state.stops]);
  const selected = state.stops.find((s) => s.id === state.selected) ?? stops[0];

  const background = useMemo(() => gradientValue(state), [state]);
  const css = useMemo(() => gradientCss(state), [state]);
  const trackBg = useMemo(() => gradientValue({ ...state, type: "linear", angle: 90 }), [state]);

  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));
  const updateStop = (id: string, patch: Partial<GradientStop>) =>
    setState((s) => ({ ...s, stops: s.stops.map((st) => (st.id === id ? { ...st, ...patch } : st)) }));

  const addStopAt = (position: number) =>
    setState((s) => {
      if (s.stops.length >= 10) return s;
      const c = colorAt(s.stops, position);
      const st = newStop({ color: c.color, alpha: c.alpha, position: round(position, 1) });
      return { ...s, stops: [...s.stops, st], selected: st.id };
    });

  const addStop = () => {
    // Insert halfway between the selected stop and its right-hand neighbour (or left at the end).
    const i = stops.findIndex((s) => s.id === selected?.id);
    const a = stops[i] ?? stops[0];
    const b = stops[i + 1] ?? stops[i - 1] ?? a;
    addStopAt((a.position + b.position) / 2);
  };

  const removeStop = (id: string) =>
    setState((s) => {
      if (s.stops.length <= 2) return s;
      const next = s.stops.filter((st) => st.id !== id);
      return { ...s, stops: next, selected: sortStops(next)[0].id };
    });

  const posFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return round(clamp(((clientX - rect.left) / rect.width) * 100, 0, 100), 1);
  };

  const onMarkerPointerDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    set({ selected: id });
  };
  const onMarkerPointerMove = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateStop(id, { position: posFromPointer(e.clientX) });
  };
  const onMarkerKey = (e: KeyboardEvent<HTMLButtonElement>, st: GradientStop) => {
    const step = e.shiftKey ? 10 : 1;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = st.position - step;
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = st.position + step;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      removeStop(st.id);
      return;
    }
    if (next === null) return;
    e.preventDefault();
    updateStop(st.id, { position: round(clamp(next, 0, 100), 1) });
  };

  const exportPng = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = state.exportW;
      canvas.height = state.exportH;
      paintGradient(canvas, state);
      await downloadCanvas(canvas, `gradient-${state.exportW}x${state.exportH}.png`);
      toast("PNG downloaded");
    } catch {
      toast("Couldn't export the PNG. Try a smaller size.", "error");
    }
  };

  const typeOptions: ReadonlyArray<{ value: GradientType; label: string }> = [
    { value: "linear", label: "Linear" },
    { value: "radial", label: "Radial" },
    { value: "conic", label: "Conic" },
  ];

  return (
    <ToolWorkspace
      preview={
        <>
          <PreviewFrame label="Gradient preview" checker className="min-h-80 sm:min-h-[26rem]">
            <div aria-hidden className="absolute inset-0" style={{ backgroundImage: background }} />
          </PreviewFrame>
          <div className="rounded-panel border border-rule-soft bg-sheet p-4 shadow-lift-0 sm:p-5">
            <p id="gs-track-label" className="mb-1 text-sm font-medium text-ink">
              Colour stops
            </p>
            <p className="mb-3 text-xs text-graphite">Drag a marker or use the arrow keys to move it. Click the bar to add a stop.</p>
            <div className="relative mx-3 pb-6">
              <div
                ref={trackRef}
                className="h-10 cursor-copy overflow-hidden rounded-control border border-rule"
                style={checkerboard}
                onPointerDown={(e) => {
                  if (e.target === e.currentTarget || e.target === e.currentTarget.firstChild) addStopAt(posFromPointer(e.clientX));
                }}
              >
                <div className="h-full w-full" style={{ backgroundImage: trackBg }} />
              </div>
              {stops.map((st, i) => (
                <button
                  key={st.id}
                  type="button"
                  role="slider"
                  aria-label={`Stop ${i + 1} position`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={st.position}
                  aria-valuetext={`${st.color} at ${st.position}%`}
                  onPointerDown={(e) => onMarkerPointerDown(e, st.id)}
                  onPointerMove={(e) => onMarkerPointerMove(e, st.id)}
                  onKeyDown={(e) => onMarkerKey(e, st)}
                  onFocus={() => set({ selected: st.id })}
                  className={cn(
                    "absolute top-7 flex h-10 w-7 -translate-x-1/2 touch-none cursor-grab items-start justify-center",
                    st.id === selected?.id ? "z-10" : "z-0",
                  )}
                  style={{ left: `${st.position}%` }}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-1 size-6 rounded-full border-2 shadow-lift-1",
                      st.id === selected?.id ? "border-cobalt ring-2 ring-cobalt/30" : "border-sheet",
                    )}
                    style={{ background: rgba(st.color, st.alpha) }}
                  />
                </button>
              ))}
            </div>
          </div>
        </>
      }
      controls={
        <ControlsPanel onReset={() => setState(initialState())}>
          <PresetRow
            presets={GRADIENT_PRESETS.map((p) => ({ name: p.name, value: p, swatch: gradientValue({ ...stateFromPreset(p) }) }))}
            onApply={(p) =>
              setState((s) => {
                const g = stateFromPreset(p);
                return { ...s, ...g, selected: g.stops[0].id };
              })
            }
          />
          <ControlGroup title="Shape">
            <Segmented label="Type" value={state.type} options={typeOptions} onChange={(type) => set({ type })} />
            {state.type !== "radial" && (
              <Slider
                label={state.type === "conic" ? "Start angle" : "Angle"}
                value={state.angle}
                min={0}
                max={360}
                unit="deg"
                onChange={(angle) => set({ angle })}
              />
            )}
            {state.type !== "linear" && (
              <>
                <Slider label="Centre x" value={state.centerX} min={0} max={100} unit="%" onChange={(centerX) => set({ centerX })} />
                <Slider label="Centre y" value={state.centerY} min={0} max={100} unit="%" onChange={(centerY) => set({ centerY })} />
              </>
            )}
          </ControlGroup>
          {selected && (
            <ControlGroup title={`Selected stop (${stops.findIndex((s) => s.id === selected.id) + 1} of ${stops.length})`}>
              <ColorField label="Colour" value={selected.color} onChange={(color) => updateStop(selected.id, { color })} />
              <Slider label="Opacity" value={selected.alpha} min={0} max={1} step={0.01} onChange={(alpha) => updateStop(selected.id, { alpha })} />
              <Slider label="Position" value={selected.position} min={0} max={100} step={0.5} unit="%" onChange={(position) => updateStop(selected.id, { position })} />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="h-10" onClick={addStop} disabled={state.stops.length >= 10} icon={<IconPlus aria-hidden className="size-4" />}>
                  Add stop
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10"
                  onClick={() => removeStop(selected.id)}
                  disabled={state.stops.length <= 2}
                  icon={<IconTrash aria-hidden className="size-4" />}
                >
                  Remove stop
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10"
                  onClick={() => setState((s) => ({ ...s, stops: s.stops.map((st) => ({ ...st, position: round(100 - st.position, 2) })) }))}
                  icon={<IconArrowsSwap aria-hidden className="size-4" />}
                >
                  Reverse
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10"
                  onClick={() =>
                    setState((s) => {
                      const sorted = sortStops(s.stops);
                      const n = sorted.length - 1;
                      const pos = new Map(sorted.map((st, i) => [st.id, round((i / n) * 100, 2)]));
                      return { ...s, stops: s.stops.map((st) => ({ ...st, position: pos.get(st.id) ?? st.position })) };
                    })
                  }
                >
                  Space evenly
                </Button>
              </div>
            </ControlGroup>
          )}
          <ControlGroup title="PNG export size">
            <PresetRow label="Common sizes" presets={EXPORT_SIZES} onApply={([exportW, exportH]) => set({ exportW, exportH })} />
            <Slider label="Width" value={state.exportW} min={16} max={4096} unit="px" onChange={(exportW) => set({ exportW: Math.round(exportW) })} />
            <Slider label="Height" value={state.exportH} min={16} max={4096} unit="px" onChange={(exportH) => set({ exportH: Math.round(exportH) })} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[{ id: "css", label: "CSS", code: css }]}
          actions={
            <ActionButton onClick={exportPng} icon={<IconDownload aria-hidden className="size-4" />}>
              Download PNG
            </ActionButton>
          }
        />
      }
    />
  );
}
