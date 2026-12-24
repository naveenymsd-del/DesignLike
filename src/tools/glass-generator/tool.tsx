"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { readableOn, rgba } from "../_kit/color";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, Toggle, ToolWorkspace } from "../_kit/kit";
import { DEFAULT_GLASS, GLASS_PRESETS, glassCss, type GlassSettings } from "./generate";

type Backdrop = "blobs" | "landscape" | "text";

const BACKDROPS: Record<Exclude<Backdrop, "text">, string> = {
  blobs:
    "radial-gradient(circle at 20% 25%, #ff5ea8 0 18%, transparent 19%), radial-gradient(circle at 78% 30%, #ffd23f 0 14%, transparent 15%), radial-gradient(circle at 60% 78%, #2433ff 0 22%, transparent 23%), radial-gradient(circle at 30% 80%, #19c39c 0 12%, transparent 13%), linear-gradient(135deg, #1b1e3a, #3b1f5c)",
  landscape:
    "radial-gradient(circle at 70% 32%, #fff4c2 0 7%, transparent 8%), linear-gradient(to top, #1d2b4f 0 22%, transparent 22%), linear-gradient(170deg, transparent 55%, #2f4b7c 55% 70%, transparent 70%), linear-gradient(to bottom, #ff9a5a, #ff5e7e 45%, #7b3fa0)",
};

export default function GlassGeneratorTool() {
  const [g, setG] = useState<GlassSettings>(DEFAULT_GLASS);
  const [backdrop, setBackdrop] = useState<Backdrop>("blobs");
  const set = <K extends keyof GlassSettings>(k: K, v: GlassSettings[K]) => setG((s) => ({ ...s, [k]: v }));

  const css = useMemo(() => glassCss(g), [g]);
  const filter = `blur(${g.blur}px) saturate(${g.saturation}%)`;
  const glassStyle: CSSProperties = {
    background: rgba(g.tint, g.tintAlpha),
    WebkitBackdropFilter: filter,
    backdropFilter: filter,
    border: `1px solid ${rgba("#ffffff", g.borderAlpha)}`,
    borderRadius: g.radius,
    boxShadow: g.shadow ? "0 8px 32px rgba(0, 0, 0, 0.18)" : undefined,
  };
  const darkTint = g.tintAlpha >= 0.3 && readableOn(g.tint) === "#ffffff";

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame
          label="Glass preview"
          className="grid min-h-80 place-items-center p-6 sm:min-h-[26rem]"
          style={backdrop === "text" ? { background: "linear-gradient(120deg, #ffe066, #ff6b9a 50%, #6a5cff)" } : { background: BACKDROPS[backdrop] }}
        >
          {backdrop === "text" && (
            <div aria-hidden className="absolute inset-0 flex flex-col justify-center overflow-hidden p-4 font-display text-[clamp(2.5rem,9vw,6rem)] leading-[0.9] font-extrabold text-[#141620]">
              <span>LIGHT</span>
              <span className="self-end">TABLE</span>
              <span>GLASS</span>
            </div>
          )}
          <div className="relative w-full max-w-sm p-6" style={glassStyle}>
            <p className="text-lg font-semibold" style={{ color: darkTint ? "#ffffff" : "#141620" }}>
              Frosted card
            </p>
            <p className="mt-1 text-sm" style={{ color: darkTint ? "rgba(255,255,255,0.85)" : "rgba(20,22,32,0.8)" }}>
              Backdrop blur picks up whatever sits behind this panel.
            </p>
          </div>
        </PreviewFrame>
      }
      controls={
        <ControlsPanel
          onReset={() => {
            setG(DEFAULT_GLASS);
            setBackdrop("blobs");
          }}
        >
          <PresetRow presets={GLASS_PRESETS.map((p) => ({ ...p, swatch: rgba(p.value.tint, Math.max(0.4, p.value.tintAlpha)) }))} onApply={setG} />
          <ControlGroup title="Glass">
            <Slider label="Blur" value={g.blur} min={0} max={60} unit="px" onChange={(v) => set("blur", v)} />
            <Slider label="Saturation" value={g.saturation} min={0} max={300} unit="%" onChange={(v) => set("saturation", v)} />
            <ColorField label="Tint" value={g.tint} onChange={(v) => set("tint", v)} />
            <Slider label="Tint opacity" value={g.tintAlpha} min={0} max={1} step={0.01} onChange={(v) => set("tintAlpha", v)} />
            <Slider label="Border opacity" value={g.borderAlpha} min={0} max={1} step={0.01} onChange={(v) => set("borderAlpha", v)} />
            <Slider label="Corner radius" value={g.radius} min={0} max={60} unit="px" onChange={(v) => set("radius", v)} />
            <Toggle label="Drop shadow" checked={g.shadow} onChange={(v) => set("shadow", v)} />
          </ControlGroup>
          <Segmented<Backdrop>
            label="Backdrop"
            value={backdrop}
            options={[
              { value: "blobs", label: "Blobs" },
              { value: "landscape", label: "Scene" },
              { value: "text", label: "Text" },
            ]}
            onChange={setBackdrop}
          />
        </ControlsPanel>
      }
      output={<OutputPanel blocks={[{ id: "css", label: "CSS", code: css }]} />}
    />
  );
}
