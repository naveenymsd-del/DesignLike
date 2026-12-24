"use client";

import { IconShuffle } from "@/components/icons";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, ToolWorkspace } from "../_kit/kit";
import { CORNERS, RADIUS_PRESETS, blobFromSeeds, radiusCss, serializeRadius, serializeRadiusLong, type Quad, type RadiusShape } from "./generate";

type Mode = "simple" | "advanced";

interface State {
  shape: RadiusShape;
  mode: Mode;
  width: number;
  height: number;
  color: string;
}

const INITIAL: State = {
  shape: RADIUS_PRESETS[0].value,
  mode: "advanced",
  width: 280,
  height: 280,
  color: "#2433ff",
};

const setAt = (q: Quad, i: number, v: number): Quad => q.map((x, j) => (j === i ? v : x)) as Quad;

export default function RadiusGeneratorTool() {
  const [state, setState] = useState<State>(INITIAL);
  const { shape, mode, width, height, color } = state;
  const value = useMemo(() => serializeRadius(shape), [shape]);
  const css = useMemo(() => radiusCss(shape, width, height), [shape, width, height]);
  const longForm = useMemo(() => `border-radius: ${serializeRadiusLong(shape)};`, [shape]);

  const setShape = (fn: (s: RadiusShape) => RadiusShape) => setState((s) => ({ ...s, shape: fn(s.shape) }));

  const randomise = () =>
    setShape(() => blobFromSeeds([Math.random(), Math.random(), 0, 0], [Math.random(), Math.random(), 0, 0]));

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Shape preview" grid className="grid min-h-80 place-items-center p-6 sm:min-h-[26rem]">
          <div
            className="max-w-full transition-[border-radius] duration-300"
            style={{
              width,
              height,
              borderRadius: value,
              background: `linear-gradient(135deg, ${color}, ${color}aa)`,
            }}
          />
          <p className="absolute bottom-3 left-3 rounded-control bg-sheet/90 px-2.5 py-1 text-xs text-ink-2">
            border-radius: {value}
          </p>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setState(INITIAL)}>
          <PresetRow presets={RADIUS_PRESETS} onApply={(v) => setShape(() => v)} />
          <Button variant="outline" size="sm" className="h-10 self-start" onClick={randomise} icon={<IconShuffle aria-hidden className="size-4" />}>
            Random blob
          </Button>
          <Segmented<Mode>
            label="Mode"
            value={mode}
            options={[
              { value: "simple", label: "4 corners" },
              { value: "advanced", label: "8 values" },
            ]}
            onChange={(m) =>
              setState((s) => ({
                ...s,
                mode: m,
                // Simple mode links each corner's horizontal and vertical radius.
                shape: m === "simple" ? { horizontal: s.shape.horizontal, vertical: s.shape.horizontal } : s.shape,
              }))
            }
          />
          {mode === "simple" ? (
            <ControlGroup title="Corners">
              {CORNERS.map((c, i) => (
                <Slider
                  key={c}
                  label={c}
                  value={shape.horizontal[i]}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => setShape((s) => ({ horizontal: setAt(s.horizontal, i, v), vertical: setAt(s.vertical, i, v) }))}
                />
              ))}
            </ControlGroup>
          ) : (
            <>
              <ControlGroup title="Horizontal radii (% of width)">
                {CORNERS.map((c, i) => (
                  <Slider key={c} label={c} value={shape.horizontal[i]} min={0} max={100} unit="%" onChange={(v) => setShape((s) => ({ ...s, horizontal: setAt(s.horizontal, i, v) }))} />
                ))}
              </ControlGroup>
              <ControlGroup title="Vertical radii (% of height)">
                {CORNERS.map((c, i) => (
                  <Slider key={c} label={c} value={shape.vertical[i]} min={0} max={100} unit="%" onChange={(v) => setShape((s) => ({ ...s, vertical: setAt(s.vertical, i, v) }))} />
                ))}
              </ControlGroup>
            </>
          )}
          <ControlGroup title="Box">
            <Slider label="Width" value={width} min={80} max={480} unit="px" onChange={(v) => setState((s) => ({ ...s, width: v }))} />
            <Slider label="Height" value={height} min={80} max={480} unit="px" onChange={(v) => setState((s) => ({ ...s, height: v }))} />
            <ColorField label="Fill" value={color} onChange={(v) => setState((s) => ({ ...s, color: v }))} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[
            { id: "css", label: "CSS", code: css },
            { id: "long", label: "8-value form", code: longForm },
          ]}
        />
      }
    />
  );
}
