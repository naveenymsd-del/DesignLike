"use client";

import { IconArrowDown, IconArrowUp, IconPlus, IconTrash } from "@/components/icons";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, Toggle, ToolWorkspace } from "../_kit/kit";
import { SHADOW_PRESETS, newLayer, presetLayers, serializeShadow, shadowCss, type ShadowLayer } from "./generate";

interface State {
  layers: ShadowLayer[];
  selected: string;
  radius: number;
  surface: "light" | "dark" | "brand";
}

function initialState(): State {
  const layers = presetLayers(SHADOW_PRESETS[0].layers);
  return { layers, selected: layers[layers.length - 1].id, radius: 18, surface: "light" };
}

const SURFACES = {
  light: { bg: "#e8ebf0", card: "#ffffff" },
  dark: { bg: "#1b1e2e", card: "#2a2f45" },
  brand: { bg: "#dfe3ff", card: "#ffffff" },
} as const;

export default function ShadowGeneratorTool() {
  const [state, setState] = useState<State>(initialState);
  const { layers, radius, surface } = state;
  const selected = layers.find((l) => l.id === state.selected) ?? layers[0];

  const css = useMemo(() => shadowCss(layers, radius), [layers, radius]);
  const boxShadow = useMemo(() => serializeShadow(layers), [layers]);

  const update = (id: string, patch: Partial<ShadowLayer>) =>
    setState((s) => ({ ...s, layers: s.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));

  const addLayer = () =>
    setState((s) => {
      const l = newLayer();
      return { ...s, layers: [...s.layers, l], selected: l.id };
    });

  const removeLayer = (id: string) =>
    setState((s) => {
      const next = s.layers.filter((l) => l.id !== id);
      return { ...s, layers: next, selected: next[next.length - 1]?.id ?? "" };
    });

  const move = (id: string, dir: -1 | 1) =>
    setState((s) => {
      const i = s.layers.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= s.layers.length) return s;
      const next = [...s.layers];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...s, layers: next };
    });

  const surf = SURFACES[surface];

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Shadow preview" className="grid min-h-80 place-items-center p-10 sm:min-h-96" style={{ background: surf.bg }}>
          <div
            className="grid size-44 place-items-center text-sm font-medium sm:size-56"
            style={{ background: surf.card, borderRadius: radius, boxShadow, color: surface === "dark" ? "#e9ebff" : "#33384a" }}
          >
            {layers.length} {layers.length === 1 ? "layer" : "layers"}
          </div>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setState(initialState())}>
          <PresetRow
            presets={SHADOW_PRESETS.map((p) => ({ name: p.name, value: p.layers }))}
            onApply={(spec) =>
              setState((s) => {
                const next = presetLayers(spec);
                return { ...s, layers: next, selected: next[next.length - 1].id };
              })
            }
          />
          <ControlGroup title="Layers">
            <ul className="flex flex-col gap-1.5" aria-label="Shadow layers">
              {layers.map((l, i) => (
                <li key={l.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={l.id === selected?.id}
                    onClick={() => setState((s) => ({ ...s, selected: l.id }))}
                    className={cn(
                      "flex h-10 min-w-0 flex-1 items-center gap-2 rounded-control border px-3 text-left text-sm",
                      l.id === selected?.id ? "border-cobalt bg-cobalt-wash text-ink" : "border-rule bg-sheet text-ink-2 hover:border-ink",
                    )}
                  >
                    <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-rule" style={{ background: l.color, opacity: Math.max(0.25, l.alpha) }} />
                    <span className="truncate">
                      Layer {i + 1}
                      {l.inset ? " (inset)" : ""}
                    </span>
                  </button>
                  <Button variant="ghost" size="sm" className="size-10 px-0" aria-label={`Move layer ${i + 1} up`} disabled={i === 0} onClick={() => move(l.id, -1)}>
                    <IconArrowUp aria-hidden className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-10 px-0"
                    aria-label={`Move layer ${i + 1} down`}
                    disabled={i === layers.length - 1}
                    onClick={() => move(l.id, 1)}
                  >
                    <IconArrowDown aria-hidden className="size-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="size-10 px-0" aria-label={`Remove layer ${i + 1}`} onClick={() => removeLayer(l.id)}>
                    <IconTrash aria-hidden className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" className="h-10 self-start" onClick={addLayer} icon={<IconPlus aria-hidden className="size-4" />} disabled={layers.length >= 8}>
              Add layer
            </Button>
          </ControlGroup>
          {selected && (
            <ControlGroup title={`Layer ${layers.indexOf(selected) + 1}`}>
              <Slider label="Offset x" value={selected.x} min={-100} max={100} unit="px" onChange={(x) => update(selected.id, { x })} />
              <Slider label="Offset y" value={selected.y} min={-100} max={100} unit="px" onChange={(y) => update(selected.id, { y })} />
              <Slider label="Blur" value={selected.blur} min={0} max={150} unit="px" onChange={(blur) => update(selected.id, { blur })} />
              <Slider label="Spread" value={selected.spread} min={-60} max={60} unit="px" onChange={(spread) => update(selected.id, { spread })} />
              <ColorField label="Colour" value={selected.color} onChange={(color) => update(selected.id, { color })} />
              <Slider label="Opacity" value={selected.alpha} min={0} max={1} step={0.01} onChange={(alpha) => update(selected.id, { alpha })} />
              <Toggle label="Inset" checked={selected.inset} onChange={(inset) => update(selected.id, { inset })} />
            </ControlGroup>
          )}
          <ControlGroup title="Preview">
            <Slider label="Corner radius" value={radius} min={0} max={80} unit="px" onChange={(r) => setState((s) => ({ ...s, radius: r }))} />
            <Segmented
              label="Surface"
              value={surface}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "brand", label: "Tinted" },
              ]}
              onChange={(v) => setState((s) => ({ ...s, surface: v }))}
            />
          </ControlGroup>
        </ControlsPanel>
      }
      output={<OutputPanel blocks={[{ id: "css", label: "CSS", code: css }]} />}
    />
  );
}
