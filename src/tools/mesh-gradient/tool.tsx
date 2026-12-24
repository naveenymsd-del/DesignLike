"use client";

import { IconDownload, IconPlus, IconShuffle, IconTrash } from "@/components/icons";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { clamp, hslToHex, readableOn, rgba, round } from "../_kit/color";
import { downloadCanvas } from "../_kit/browser";
import { ActionButton, ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Slider, ToolWorkspace } from "../_kit/kit";
import {
  MAX_POINTS,
  MESH_PRESETS,
  MIN_POINTS,
  meshBackgroundImage,
  meshCss,
  meshLayerGeometry,
  newPoint,
  nudge,
  stateFromMeshPreset,
  type MeshPoint,
  type MeshState,
} from "./generate";

interface State extends MeshState {
  selected: string;
  exportW: number;
  exportH: number;
}

function initialState(): State {
  const m = stateFromMeshPreset(MESH_PRESETS[0]);
  return { ...m, selected: m.points[0].id, exportW: 1920, exportH: 1080 };
}

function paintMesh(canvas: HTMLCanvasElement, m: MeshState) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  const { width: w, height: h } = canvas;
  ctx.fillStyle = m.base;
  ctx.fillRect(0, 0, w, h);
  // CSS paints the first background layer on top, so draw in reverse.
  for (const p of [...m.points].reverse()) {
    const g = meshLayerGeometry(p, m.spread, w, h);
    const grad = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, Math.max(0.001, g.radius));
    grad.addColorStop(0, rgba(p.color, 1));
    grad.addColorStop(1, rgba(p.color, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

export default function MeshGradientTool() {
  const [state, setState] = useState<State>(initialState);
  const { toast } = useToast();
  const areaRef = useRef<HTMLDivElement>(null);
  const selected = state.points.find((p) => p.id === state.selected) ?? state.points[0];

  const backgroundImage = useMemo(() => meshBackgroundImage(state), [state]);
  const css = useMemo(() => meshCss(state), [state]);

  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));
  const updatePoint = (id: string, patch: Partial<MeshPoint>) =>
    setState((s) => ({ ...s, points: s.points.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const pointerToPct = (clientX: number, clientY: number) => {
    const r = areaRef.current?.getBoundingClientRect();
    if (!r || r.width === 0 || r.height === 0) return null;
    return {
      x: round(clamp(((clientX - r.left) / r.width) * 100, 0, 100), 1),
      y: round(clamp(((clientY - r.top) / r.height) * 100, 0, 100), 1),
    };
  };

  const onHandleDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    set({ selected: id });
  };
  const onHandleMove = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const pos = pointerToPct(e.clientX, e.clientY);
    if (pos) updatePoint(id, pos);
  };
  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, p: MeshPoint) => {
    const step = e.shiftKey ? 10 : 1;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    const n = nudge(p, d[0], d[1]);
    updatePoint(p.id, { x: n.x, y: n.y });
  };

  const addPoint = () =>
    setState((s) => {
      if (s.points.length >= MAX_POINTS) return s;
      const p = newPoint({ x: 50, y: 50, color: hslToHex({ h: (s.points.length * 67) % 360, s: 85, l: 60 }) });
      return { ...s, points: [...s.points, p], selected: p.id };
    });

  const removePoint = (id: string) =>
    setState((s) => {
      if (s.points.length <= MIN_POINTS) return s;
      const next = s.points.filter((p) => p.id !== id);
      return { ...s, points: next, selected: next[0].id };
    });

  const shufflePositions = () =>
    setState((s) => ({
      ...s,
      points: s.points.map((p) => ({ ...p, x: round(Math.random() * 100, 1), y: round(Math.random() * 100, 1) })),
    }));

  const exportPng = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = state.exportW;
      canvas.height = state.exportH;
      paintMesh(canvas, state);
      await downloadCanvas(canvas, `mesh-gradient-${state.exportW}x${state.exportH}.png`);
      toast("PNG downloaded");
    } catch {
      toast("Couldn't export the PNG. Try a smaller size.", "error");
    }
  };

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Mesh gradient preview">
          <div
            ref={areaRef}
            className="relative aspect-[4/3] min-h-72 w-full sm:aspect-video"
            style={{ backgroundColor: state.base, backgroundImage }}
          >
            {state.points.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-roledescription="draggable point"
                aria-label={`Point ${i + 1}, ${p.color}, x ${p.x}%, y ${p.y}%. Use arrow keys to move.`}
                aria-pressed={p.id === selected?.id}
                onPointerDown={(e) => onHandleDown(e, p.id)}
                onPointerMove={(e) => onHandleMove(e, p.id)}
                onKeyDown={(e) => onHandleKey(e, p)}
                onFocus={() => set({ selected: p.id })}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab place-items-center rounded-full active:cursor-grabbing"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-7 place-items-center rounded-full border-2 text-[0.7rem] font-semibold shadow-lift-1",
                    p.id === selected?.id ? "border-white ring-2 ring-cobalt" : "border-white/80",
                  )}
                  style={{ background: p.color, color: readableOn(p.color) }}
                >
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setState(initialState())}>
          <PresetRow
            presets={MESH_PRESETS.map((p) => {
              const m = stateFromMeshPreset(p);
              return { name: p.name, value: p, swatch: `${meshBackgroundImage(m).replace(/\n\s*/g, " ")}, ${p.base}` };
            })}
            onApply={(p) =>
              setState((s) => {
                const m = stateFromMeshPreset(p);
                return { ...s, ...m, selected: m.points[0].id };
              })
            }
          />
          <ControlGroup title="Canvas">
            <ColorField label="Base colour" value={state.base} onChange={(base) => set({ base })} />
            <Slider label="Spread" value={state.spread} min={20} max={100} unit="%" onChange={(spread) => set({ spread })} hint="How far each colour reaches before fading out." />
          </ControlGroup>
          <ControlGroup title={`Points (${state.points.length} of ${MAX_POINTS})`}>
            <p className="text-xs text-graphite">Drag the numbered handles, or focus one and use the arrow keys (Shift moves faster).</p>
            <div className="flex flex-wrap gap-2">
              {state.points.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === selected?.id}
                  onClick={() => set({ selected: p.id })}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-control border px-3 text-sm",
                    p.id === selected?.id ? "border-cobalt bg-cobalt-wash text-ink" : "border-rule bg-sheet text-ink-2 hover:border-ink",
                  )}
                >
                  <span aria-hidden className="size-4 rounded-full border border-rule-soft" style={{ background: p.color }} />
                  Point {i + 1}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="h-10" onClick={addPoint} disabled={state.points.length >= MAX_POINTS} icon={<IconPlus aria-hidden className="size-4" />}>
                Add point
              </Button>
              <Button variant="ghost" size="sm" className="h-10" onClick={shufflePositions} icon={<IconShuffle aria-hidden className="size-4" />}>
                Shuffle positions
              </Button>
            </div>
          </ControlGroup>
          {selected && (
            <ControlGroup title={`Point ${state.points.indexOf(selected) + 1}`}>
              <ColorField label="Colour" value={selected.color} onChange={(color) => updatePoint(selected.id, { color })} />
              <Slider label="Position x" value={selected.x} min={0} max={100} step={0.5} unit="%" onChange={(x) => updatePoint(selected.id, { x })} />
              <Slider label="Position y" value={selected.y} min={0} max={100} step={0.5} unit="%" onChange={(y) => updatePoint(selected.id, { y })} />
              <Button
                variant="outline"
                size="sm"
                className="h-10 self-start"
                onClick={() => removePoint(selected.id)}
                disabled={state.points.length <= MIN_POINTS}
                icon={<IconTrash aria-hidden className="size-4" />}
              >
                Remove point
              </Button>
            </ControlGroup>
          )}
          <ControlGroup title="PNG export size">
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
