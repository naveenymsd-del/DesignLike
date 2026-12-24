"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Slider, Toggle, ToolWorkspace } from "../_kit/kit";
import { IDENTITY, TRANSFORM_PRESETS, originValue, transformCss, transformValue, type TransformState } from "./generate";

const ORIGINS: ReadonlyArray<{ x: number; y: number; label: string }> = [
  { x: 0, y: 0, label: "Top left" },
  { x: 50, y: 0, label: "Top" },
  { x: 100, y: 0, label: "Top right" },
  { x: 0, y: 50, label: "Left" },
  { x: 50, y: 50, label: "Centre" },
  { x: 100, y: 50, label: "Right" },
  { x: 0, y: 100, label: "Bottom left" },
  { x: 50, y: 100, label: "Bottom" },
  { x: 100, y: 100, label: "Bottom right" },
];

export default function TransformPlaygroundTool() {
  const [s, setS] = useState<TransformState>(IDENTITY);
  const set = <K extends keyof TransformState>(key: K) => (v: TransformState[K]) => setS((p) => ({ ...p, [key]: v }));

  const transform = transformValue(s);
  const css = useMemo(() => transformCss(s), [s]);

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Transform preview" grid className="grid min-h-96 place-items-center p-10">
          <div className="relative" style={{ perspective: s.perspective > 0 ? `${s.perspective}px` : undefined }}>
            <div aria-hidden className="absolute inset-0 rounded-[18px] border-2 border-dashed border-graphite/50" />
            <div
              className="relative grid size-40 place-items-center rounded-[18px] text-white shadow-lift-2 sm:size-48"
              style={{
                transform,
                transformOrigin: originValue(s),
                backfaceVisibility: s.backface ? "visible" : "hidden",
                background: "linear-gradient(135deg, #2433ff, #c8166a)",
              }}
            >
              <span className="font-display text-2xl font-semibold">Aa</span>
              <span
                aria-hidden
                className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink"
                style={{ left: `${s.originX}%`, top: `${s.originY}%` }}
              />
            </div>
          </div>
          <p className="absolute bottom-3 left-4 text-xs text-graphite">Dashed outline: original position. Dark dot: transform origin.</p>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setS(IDENTITY)}>
          <PresetRow presets={TRANSFORM_PRESETS} onApply={(v) => setS({ ...IDENTITY, ...v })} />
          <ControlGroup title="Translate">
            <Slider label="Translate x" value={s.translateX} min={-200} max={200} unit="px" onChange={set("translateX")} />
            <Slider label="Translate y" value={s.translateY} min={-200} max={200} unit="px" onChange={set("translateY")} />
            <Slider label="Translate z" value={s.translateZ} min={-300} max={300} unit="px" onChange={set("translateZ")} />
          </ControlGroup>
          <ControlGroup title="Rotate">
            <Slider label="Rotate x" value={s.rotateX} min={-180} max={180} unit="deg" onChange={set("rotateX")} />
            <Slider label="Rotate y" value={s.rotateY} min={-180} max={180} unit="deg" onChange={set("rotateY")} />
            <Slider label="Rotate z" value={s.rotateZ} min={-180} max={180} unit="deg" onChange={set("rotateZ")} />
          </ControlGroup>
          <ControlGroup title="Scale and skew">
            <Slider label="Scale x" value={s.scaleX} min={0} max={3} step={0.01} onChange={set("scaleX")} />
            <Slider label="Scale y" value={s.scaleY} min={0} max={3} step={0.01} onChange={set("scaleY")} />
            <Slider label="Skew x" value={s.skewX} min={-60} max={60} unit="deg" onChange={set("skewX")} />
            <Slider label="Skew y" value={s.skewY} min={-60} max={60} unit="deg" onChange={set("skewY")} />
          </ControlGroup>
          <ControlGroup title="3D">
            <Slider
              label="Perspective"
              value={s.perspective}
              min={0}
              max={2000}
              step={10}
              unit="px"
              onChange={set("perspective")}
              hint="Set on the parent element. 0 turns perspective off (flat 3D)."
            />
            <Toggle label="Show back face" checked={s.backface} onChange={set("backface")} hint="Off hides the element when it is rotated away from you." />
          </ControlGroup>
          <ControlGroup title="Transform origin">
            <div role="group" aria-label="Origin presets" className="grid w-fit grid-cols-3 gap-1.5 rounded-control bg-sheet-2 p-1.5">
              {ORIGINS.map((o) => {
                const active = s.originX === o.x && s.originY === o.y;
                return (
                  <button
                    key={o.label}
                    type="button"
                    aria-label={`Origin ${o.label.toLowerCase()}`}
                    aria-pressed={active}
                    onClick={() => setS((p) => ({ ...p, originX: o.x, originY: o.y }))}
                    className={cn("grid size-10 place-items-center rounded-[8px] hover:bg-sheet", active && "bg-sheet shadow-lift-0")}
                  >
                    <span aria-hidden className={cn("size-2.5 rounded-full", active ? "bg-cobalt" : "bg-rule")} />
                  </button>
                );
              })}
            </div>
            <Slider label="Origin x" value={s.originX} min={-50} max={150} unit="%" onChange={set("originX")} />
            <Slider label="Origin y" value={s.originY} min={-50} max={150} unit="%" onChange={set("originY")} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={<OutputPanel blocks={[{ id: "css", label: "CSS", code: css }]} />}
    />
  );
}
