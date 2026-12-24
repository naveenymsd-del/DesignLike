"use client";

import { IconCheckCircle, IconWarning } from "@/components/icons";
import { useId, useMemo, useState } from "react";
import { round } from "../_kit/color";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, TextField, ToolWorkspace } from "../_kit/kit";
import { BUTTON_PRESETS, DEFAULT_BUTTON, buttonContrast, buttonCss, buttonHtml, previewCss, type ButtonState } from "./generate";

const STATES = [
  { label: "Default", cls: "" },
  { label: "Hover", cls: "is-hover" },
  { label: "Active", cls: "is-active" },
  { label: "Focus", cls: "is-focus-visible" },
] as const;

export default function ButtonDesignerTool() {
  const [b, setB] = useState<ButtonState>(DEFAULT_BUTTON);
  const [backdrop, setBackdrop] = useState<"light" | "dark">("light");
  const set = <K extends keyof ButtonState>(key: K) => (v: ButtonState[K]) => setB((p) => ({ ...p, [key]: v }));

  // Unique, CSS-safe class for the scoped preview stylesheet.
  const cls = `dlbtn-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const styleSheet = useMemo(() => previewCss(b, cls), [b, cls]);
  const css = useMemo(() => buttonCss(b), [b]);
  const html = useMemo(() => buttonHtml(b), [b]);
  const contrast = buttonContrast(b);
  const label = b.label || "Button";
  const ok = contrast.ratio >= 4.5 && contrast.hoverRatio >= 4.5;

  return (
    <ToolWorkspace
      preview={
        <div className="flex flex-col gap-4">
          <style>{styleSheet}</style>
          <PreviewFrame
            label="Button preview"
            grid={backdrop === "light"}
            className="flex min-h-56 flex-col items-center justify-center gap-3 p-8"
            style={backdrop === "dark" ? { background: "#0d0f1e" } : undefined}
          >
            <button type="button" className={cls}>
              {label}
            </button>
            <p className={backdrop === "dark" ? "text-xs text-stage-muted" : "text-xs text-graphite"}>Live button: hover, press and tab to it.</p>
          </PreviewFrame>
          <div
            className="grid grid-cols-2 gap-3 rounded-panel border border-rule-soft p-4 sm:grid-cols-5"
            style={{ background: backdrop === "dark" ? "#0d0f1e" : "#ffffff" }}
            aria-label="All states"
            role="group"
          >
            {STATES.map((st) => (
              <div key={st.label} className="flex flex-col items-center gap-2">
                <button type="button" tabIndex={-1} aria-hidden className={`${cls} ${st.cls}`}>
                  {label}
                </button>
                <span className={backdrop === "dark" ? "text-xs text-stage-muted" : "text-xs text-graphite"}>{st.label}</span>
              </div>
            ))}
            <div className="flex flex-col items-center gap-2">
              <button type="button" disabled tabIndex={-1} aria-hidden className={cls}>
                {label}
              </button>
              <span className={backdrop === "dark" ? "text-xs text-stage-muted" : "text-xs text-graphite"}>Disabled</span>
            </div>
          </div>
          <p role="status" className={`flex items-start gap-2 rounded-control p-3 text-sm ${ok ? "bg-success-wash text-success" : "bg-warning-wash text-warning"}`}>
            {ok ? <IconCheckCircle aria-hidden className="mt-0.5 size-4 shrink-0" /> : <IconWarning aria-hidden className="mt-0.5 size-4 shrink-0" />}
            <span>
              Text contrast {round(contrast.ratio, 2)}:1 ({contrast.level}), on hover {round(contrast.hoverRatio, 2)}:1 ({contrast.hoverLevel}).
              {ok ? " Passes WCAG AA for normal text." : " Below 4.5:1 — adjust the text or background colour for WCAG AA."}
            </span>
          </p>
        </div>
      }
      controls={
        <ControlsPanel onReset={() => setB(DEFAULT_BUTTON)}>
          <PresetRow presets={BUTTON_PRESETS.map((p) => ({ name: p.name, value: p.value, swatch: p.swatch }))} onApply={(v) => setB({ ...DEFAULT_BUTTON, label: b.label, ...v })} />
          <Segmented
            label="Backdrop"
            value={backdrop}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            onChange={setBackdrop}
          />
          <ControlGroup title="Content and size">
            <TextField label="Label" value={b.label} maxLength={40} onChange={set("label")} />
            <Slider label="Padding x" value={b.padX} min={0} max={64} unit="px" onChange={set("padX")} />
            <Slider label="Padding y" value={b.padY} min={0} max={40} unit="px" onChange={set("padY")} />
            <Slider label="Font size" value={b.fontSize} min={10} max={32} unit="px" onChange={set("fontSize")} />
            <Slider label="Font weight" value={b.fontWeight} min={300} max={800} step={100} onChange={set("fontWeight")} />
            <Slider label="Corner radius" value={b.radius} min={0} max={999} unit="px" onChange={set("radius")} />
          </ControlGroup>
          <ControlGroup title="Colour and border">
            <ColorField label="Background" value={b.bg} onChange={set("bg")} />
            <ColorField label="Text" value={b.text} onChange={set("text")} />
            <Slider label="Border width" value={b.borderWidth} min={0} max={8} unit="px" onChange={set("borderWidth")} />
            <ColorField label="Border colour" value={b.borderColor} onChange={set("borderColor")} />
            <Slider label="Shadow strength" value={b.shadowAlpha} min={0} max={1} step={0.01} onChange={set("shadowAlpha")} />
          </ControlGroup>
          <ControlGroup title="Hover and press">
            <ColorField label="Hover background" value={b.hoverBg} onChange={set("hoverBg")} />
            <Slider label="Hover lift" value={b.hoverLift} min={0} max={8} unit="px" onChange={set("hoverLift")} />
            <Slider label="Hover shadow strength" value={b.hoverShadowAlpha} min={0} max={1} step={0.01} onChange={set("hoverShadowAlpha")} />
            <Slider label="Press scale" value={b.activeScale} min={0.85} max={1} step={0.01} onChange={set("activeScale")} />
            <Slider label="Transition" value={b.duration} min={0} max={600} step={10} unit="ms" onChange={set("duration")} />
          </ControlGroup>
          <ControlGroup title="Focus ring">
            <ColorField label="Ring colour" value={b.ringColor} onChange={set("ringColor")} />
            <Slider label="Ring width" value={b.ringWidth} min={1} max={6} unit="px" onChange={set("ringWidth")} />
            <Slider label="Ring offset" value={b.ringOffset} min={0} max={8} unit="px" onChange={set("ringOffset")} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[
            { id: "css", label: "CSS", code: css },
            { id: "html", label: "HTML", code: html },
          ]}
        />
      }
    />
  );
}
