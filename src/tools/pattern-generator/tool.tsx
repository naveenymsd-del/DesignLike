"use client";

import { IconDownload } from "@/components/icons";
import { useMemo, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { downloadSvgAsPng, downloadText } from "../_kit/browser";
import { ActionButton, ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, SelectField, Slider, ToolWorkspace } from "../_kit/kit";
import { PATTERN_KINDS, PATTERN_PRESETS, USES_ANGLE, USES_THICKNESS, patternCss, patternStyle, patternSvg, type PatternState } from "./generate";

interface State extends PatternState {
  exportW: number;
  exportH: number;
}

const initialState = (): State => ({ ...PATTERN_PRESETS[0].value, exportW: 1200, exportH: 800 });

const THICKNESS_LABEL: Partial<Record<PatternState["kind"], string>> = {
  dots: "Dot radius",
  polka: "Dot radius",
  grid: "Line width",
  stripes: "Stripe width",
};

export default function PatternGeneratorTool() {
  const [state, setState] = useState<State>(initialState);
  const { toast } = useToast();
  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));

  const css = useMemo(() => patternCss(state), [state]);
  const style = useMemo(() => patternStyle(state), [state]);
  const svg = useMemo(() => patternSvg(state, state.exportW, state.exportH), [state]);

  const exportPng = async () => {
    try {
      await downloadSvgAsPng(svg, state.exportW, state.exportH, `pattern-${state.kind}-${state.exportW}x${state.exportH}.png`);
      toast("PNG downloaded");
    } catch {
      toast("Couldn't export the PNG. Try the SVG download instead.", "error");
    }
  };

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label={`${state.kind} pattern preview`} className="min-h-80 sm:min-h-[26rem]">
          <div aria-hidden className="absolute inset-0" style={style} />
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setState(initialState())}>
          <PresetRow
            presets={PATTERN_PRESETS.map((p) => ({ name: p.name, value: p.value, swatch: p.value.bg }))}
            onApply={(v) => setState((s) => ({ ...s, ...v }))}
          />
          <ControlGroup title="Pattern">
            <SelectField label="Type" value={state.kind} options={PATTERN_KINDS} onChange={(kind) => set({ kind })} />
            <Slider label="Tile size" value={state.size} min={4} max={160} unit="px" onChange={(size) => set({ size })} />
            {USES_THICKNESS.has(state.kind) && (
              <Slider
                label={THICKNESS_LABEL[state.kind] ?? "Thickness"}
                value={state.thickness}
                min={0.5}
                max={Math.max(1, state.kind === "polka" ? state.size / 4 : state.kind === "dots" ? state.size / 2 : state.size)}
                step={0.5}
                unit="px"
                onChange={(thickness) => set({ thickness })}
              />
            )}
            {USES_ANGLE.has(state.kind) && <Slider label="Angle" value={state.angle} min={0} max={180} unit="deg" onChange={(angle) => set({ angle })} />}
          </ControlGroup>
          <ControlGroup title="Colours">
            <ColorField label="Pattern colour" value={state.fg} onChange={(fg) => set({ fg })} />
            <Slider label="Pattern opacity" value={state.fgAlpha} min={0.05} max={1} step={0.01} onChange={(fgAlpha) => set({ fgAlpha })} />
            <ColorField label="Background colour" value={state.bg} onChange={(bg) => set({ bg })} />
          </ControlGroup>
          <ControlGroup title="Image export size">
            <Slider label="Width" value={state.exportW} min={16} max={4096} unit="px" onChange={(exportW) => set({ exportW: Math.round(exportW) })} />
            <Slider label="Height" value={state.exportH} min={16} max={4096} unit="px" onChange={(exportH) => set({ exportH: Math.round(exportH) })} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[
            { id: "css", label: "CSS", code: css },
            { id: "svg", label: "SVG", code: svg },
          ]}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  downloadText(svg, `pattern-${state.kind}.svg`, "image/svg+xml;charset=utf-8");
                  toast("SVG downloaded");
                }}
                icon={<IconDownload aria-hidden className="size-4" />}
              >
                Download SVG
              </ActionButton>
              <ActionButton onClick={exportPng} icon={<IconDownload aria-hidden className="size-4" />}>
                Download PNG
              </ActionButton>
            </>
          }
        />
      }
    />
  );
}
