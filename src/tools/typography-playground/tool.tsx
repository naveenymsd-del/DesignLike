"use client";

import { useId, useMemo, useState, type CSSProperties } from "react";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, SelectField, Slider, ToolWorkspace } from "../_kit/kit";
import { DEFAULT_TYPE, FONTS, toStyleObject, typeCss, typeDeclarations, type Align, type Effect, type FontId, type TextCase, type TypeSettings } from "./generate";

const DEFAULT_TEXT = "Design is how it works";

const PRESETS: ReadonlyArray<{ name: string; value: Partial<TypeSettings> }> = [
  { name: "Display", value: { font: "bricolage", size: 80, weight: 800, tracking: -0.03, lineHeight: 1, textCase: "none", effect: "none" } },
  { name: "Editorial", value: { font: "georgia", size: 56, weight: 400, tracking: -0.01, lineHeight: 1.15, textCase: "none", effect: "none" } },
  { name: "Label", value: { font: "plex", size: 20, weight: 600, tracking: 0.08, lineHeight: 1.3, textCase: "uppercase", effect: "none" } },
  { name: "Outline", value: { font: "bricolage", size: 96, weight: 800, tracking: -0.02, lineHeight: 1, effect: "outline" } },
  { name: "Retro shadow", value: { font: "bricolage", size: 80, weight: 800, tracking: 0, lineHeight: 1.05, effect: "shadow", color: "#141620", accent: "#ff5ea8" } },
  { name: "Gradient", value: { font: "plex", size: 80, weight: 700, tracking: -0.02, lineHeight: 1.05, effect: "gradient", color: "#2433ff", accent: "#c8166a" } },
];

export default function TypographyPlaygroundTool() {
  const [t, setT] = useState<TypeSettings>(DEFAULT_TYPE);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [dark, setDark] = useState<"light" | "dark">("light");
  const textId = useId();
  const set = <K extends keyof TypeSettings>(k: K, v: TypeSettings[K]) => setT((s) => ({ ...s, [k]: v }));

  const css = useMemo(() => typeCss(t), [t]);
  const style = useMemo(() => toStyleObject(typeDeclarations(t, true)) as CSSProperties, [t]);

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame
          label="Type preview"
          grid={dark === "light"}
          className="flex min-h-80 items-center p-6 sm:min-h-96 sm:p-10"
          style={dark === "dark" ? { background: "#0d0f1e" } : undefined}
        >
          <p className="w-full break-words whitespace-pre-wrap" style={style}>
            {text || " "}
          </p>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel
          onReset={() => {
            setT(DEFAULT_TYPE);
            setText(DEFAULT_TEXT);
            setDark("light");
          }}
        >
          <PresetRow presets={PRESETS} onApply={(p) => setT((s) => ({ ...s, ...p }))} />
          <div className="flex flex-col gap-1">
            <label htmlFor={textId} className="text-sm font-medium text-ink">
              Text
            </label>
            <textarea
              id={textId}
              value={text}
              maxLength={400}
              onChange={(e) => setText(e.target.value)}
              className="min-h-20 w-full rounded-control border border-rule bg-sheet px-3 py-2 text-sm text-ink hover:border-graphite focus-visible:border-cobalt"
            />
          </div>
          <SelectField<FontId> label="Font" value={t.font} options={FONTS.map((f) => ({ value: f.id, label: f.label }))} onChange={(v) => set("font", v)} />
          <ControlGroup title="Metrics">
            <Slider label="Size" value={t.size} min={10} max={200} unit="px" onChange={(v) => set("size", v)} />
            <Slider label="Weight" value={t.weight} min={100} max={900} step={100} onChange={(v) => set("weight", v)} />
            <Slider label="Tracking" value={t.tracking} min={-0.1} max={0.4} step={0.005} unit="em" onChange={(v) => set("tracking", v)} />
            <Slider label="Line height" value={t.lineHeight} min={0.8} max={2.4} step={0.05} onChange={(v) => set("lineHeight", v)} />
          </ControlGroup>
          <Segmented<TextCase>
            label="Case"
            value={t.textCase}
            options={[
              { value: "none", label: "As typed" },
              { value: "uppercase", label: "AB" },
              { value: "lowercase", label: "ab" },
              { value: "capitalize", label: "Ab" },
            ]}
            onChange={(v) => set("textCase", v)}
          />
          <Segmented<Align>
            label="Alignment"
            value={t.align}
            options={[
              { value: "left", label: "Left" },
              { value: "center", label: "Centre" },
              { value: "right", label: "Right" },
            ]}
            onChange={(v) => set("align", v)}
          />
          <Segmented<Effect>
            label="Effect"
            value={t.effect}
            options={[
              { value: "none", label: "None" },
              { value: "outline", label: "Outline" },
              { value: "shadow", label: "Shadow" },
              { value: "gradient", label: "Gradient" },
            ]}
            onChange={(v) => set("effect", v)}
          />
          <ColorField label={t.effect === "gradient" ? "Gradient start" : t.effect === "outline" ? "Stroke colour" : "Text colour"} value={t.color} onChange={(v) => set("color", v)} />
          {(t.effect === "shadow" || t.effect === "gradient") && (
            <ColorField label={t.effect === "gradient" ? "Gradient end" : "Shadow colour"} value={t.accent} onChange={(v) => set("accent", v)} />
          )}
          <Segmented
            label="Preview background"
            value={dark}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            onChange={setDark}
          />
        </ControlsPanel>
      }
      output={<OutputPanel blocks={[{ id: "css", label: "CSS", code: css }]} />}
    />
  );
}
