"use client";

import { IconShuffle } from "@/components/icons";
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { fitCanvas, useAnimationLoop, usePrefersReducedMotion } from "../_kit/browser";
import { hexToRgb } from "../_kit/color";
import { ActionButton, ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, Toggle, ToolWorkspace } from "../_kit/kit";
import {
  BACKGROUND_PRESETS,
  DEFAULT_BACKGROUND,
  backgroundOutput,
  createParticles,
  gradientCss,
  gridCss,
  lightBackgroundImage,
  meshCss,
  noiseCss,
  stepParticles,
  type BackgroundMode,
  type BackgroundState,
  type Particle,
} from "./generate";

const MODES: ReadonlyArray<{ value: BackgroundMode; label: string }> = [
  { value: "gradient", label: "Gradient" },
  { value: "particles", label: "Particles" },
  { value: "mesh", label: "Mesh" },
  { value: "grid", label: "Grid" },
  { value: "noise", label: "Noise" },
  { value: "light", label: "Light field" },
];

const PREVIEW_CLS = "absolute inset-0";

/* ---------- previews ---------- */

function CssPreview({ s }: { s: BackgroundState }) {
  const raw = useId();
  const cls = `bgs-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const sel = `.${cls}`;
  const css =
    s.mode === "gradient"
      ? gradientCss(s, sel, `${cls}-shift`)
      : s.mode === "mesh"
        ? meshCss(s, sel)
        : s.mode === "grid"
          ? gridCss(s, sel)
          : noiseCss(s, sel);
  return (
    <>
      <style>{css}</style>
      {s.mode === "grid" && <div aria-hidden className={PREVIEW_CLS} style={{ background: "#ffffff" }} />}
      <div aria-hidden className={`${PREVIEW_CLS} ${cls}`} />
    </>
  );
}

function ParticlePreview({ s, reduced }: { s: BackgroundState; reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[] | null>(null);

  useAnimationLoop(
    canvasRef,
    (_t, dt) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      if (!particles.current || particles.current.length !== s.count) particles.current = createParticles(s.count, 42);
      const ps = particles.current;
      const { width: w, height: h, dpr } = fitCanvas(canvas);
      stepParticles(ps, dt, s.particleSpeed, w, h);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const { r, g, b } = hexToRgb(s.colors[0]);
      const link = s.linkDistance;
      for (let i = 0; i < ps.length; i++) {
        const px = ps[i].x * w;
        const py = ps[i].y * h;
        if (link > 0) {
          for (let j = i + 1; j < ps.length; j++) {
            const qx = ps[j].x * w;
            const qy = ps[j].y * h;
            const d = Math.hypot(px - qx, py - qy);
            if (d < link) {
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(1 - d / link) * 0.5})`;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(qx, qy);
              ctx.stroke();
            }
          }
        }
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(px, py, s.particleSize, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    !reduced,
  );

  return (
    <div aria-hidden className={PREVIEW_CLS} style={{ background: s.background }}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

function LightPreview({ s, reduced }: { s: BackgroundState; reduced: boolean }) {
  const elRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const raf = useRef(0);
  const params = useRef({ s, reduced });

  useEffect(() => {
    params.current = { s, reduced };
    const el = elRef.current;
    if (el) el.style.backgroundImage = lightBackgroundImage(s, pos.current.x, pos.current.y);
  }, [s, reduced]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const tick = () => {
    const p = pos.current;
    const { s: cur, reduced: rm } = params.current;
    const k = rm ? 1 : 1 - cur.smoothing;
    p.x += (p.tx - p.x) * k;
    p.y += (p.ty - p.y) * k;
    const el = elRef.current;
    if (el) el.style.backgroundImage = lightBackgroundImage(cur, p.x, p.y);
    raf.current = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.0005 ? requestAnimationFrame(tick) : 0;
  };

  const aim = (x: number, y: number) => {
    pos.current.tx = x;
    pos.current.ty = y;
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };

  return (
    <div
      ref={elRef}
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={() => aim(0.5, 0.5)}
      className={`${PREVIEW_CLS} touch-none`}
      style={{ backgroundColor: s.background, backgroundSize: "auto, 24px 24px" }}
    />
  );
}

/* ---------- tool ---------- */

export default function BackgroundStudioTool() {
  const [s, setS] = useState<BackgroundState>(DEFAULT_BACKGROUND);
  const reduced = usePrefersReducedMotion();
  const set = <K extends keyof BackgroundState>(key: K, value: BackgroundState[K]) => setS((p) => ({ ...p, [key]: value }));
  const setColor = (i: number, hex: string) =>
    setS((p) => {
      const colors = [...p.colors] as BackgroundState["colors"];
      colors[i] = hex;
      return { ...p, colors };
    });

  const output = useMemo(() => backgroundOutput(s), [s]);
  const { mode } = s;

  const colorLabels: Record<BackgroundMode, string[]> = {
    gradient: ["Colour 1", "Colour 2", "Colour 3", "Colour 4"],
    particles: ["Particle colour"],
    mesh: ["Blob 1", "Blob 2", "Blob 3", "Blob 4"],
    grid: ["Line colour"],
    noise: ["Gradient start", "Gradient end"],
    light: ["Light colour", "Dot colour"],
  };
  const usesBackground = mode !== "gradient" && mode !== "noise";

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Background preview" className="min-h-80 sm:min-h-[26rem]">
          {(mode === "gradient" || mode === "mesh" || mode === "grid" || mode === "noise") && <CssPreview s={s} />}
          {mode === "particles" && <ParticlePreview s={s} reduced={reduced} />}
          {mode === "light" && <LightPreview s={s} reduced={reduced} />}
          {mode === "light" && (
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-control bg-black/45 px-2.5 py-1 text-xs text-white">Move your pointer over the preview</p>
          )}
          {reduced && (mode === "gradient" || mode === "particles") && (
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-control bg-black/45 px-2.5 py-1 text-xs text-white">
              Reduced motion is on, so the preview is still. The code animates for other visitors.
            </p>
          )}
        </PreviewFrame>
      }
      controls={
        <ControlsPanel onReset={() => setS(DEFAULT_BACKGROUND)}>
          <PresetRow presets={BACKGROUND_PRESETS.map((p) => ({ name: p.name, value: p.value }))} onApply={(v) => setS({ ...DEFAULT_BACKGROUND, ...v })} />
          <Segmented label="Mode" value={mode} options={MODES} onChange={(v) => set("mode", v)} />
          <ControlGroup title="Colours">
            {colorLabels[mode].map((label, i) => (
              <ColorField key={label} label={label} value={s.colors[i]} onChange={(hex) => setColor(i, hex)} />
            ))}
            {usesBackground && <ColorField label="Background" value={s.background} onChange={(v) => set("background", v)} />}
          </ControlGroup>
          <ControlGroup title="Parameters">
            {mode === "gradient" && (
              <>
                <Slider label="Angle" value={s.angle} min={0} max={360} unit="deg" onChange={(v) => set("angle", v)} />
                <Slider label="Duration" value={s.duration} min={2} max={40} step={0.5} unit="s" onChange={(v) => set("duration", v)} />
              </>
            )}
            {mode === "particles" && (
              <>
                <Slider label="Count" value={s.count} min={10} max={220} onChange={(v) => set("count", v)} />
                <Slider label="Dot size" value={s.particleSize} min={0.5} max={6} step={0.5} unit="px" onChange={(v) => set("particleSize", v)} />
                <Slider label="Speed" value={s.particleSpeed} min={0} max={80} unit="px/s" onChange={(v) => set("particleSpeed", v)} />
                <Slider label="Link distance" value={s.linkDistance} min={0} max={200} unit="px" hint="Set to 0 to hide connecting lines." onChange={(v) => set("linkDistance", v)} />
              </>
            )}
            {mode === "mesh" && (
              <>
                <Slider label="Softness" value={s.softness} min={20} max={90} unit="%" onChange={(v) => set("softness", v)} />
                <ActionButton icon={<IconShuffle aria-hidden className="size-4" />} onClick={() => set("seed", (s.seed * 7919 + 13) % 100000)}>
                  Shuffle positions
                </ActionButton>
              </>
            )}
            {mode === "grid" && (
              <>
                <Slider label="Cell size" value={s.cellSize} min={8} max={120} unit="px" onChange={(v) => set("cellSize", v)} />
                <Slider label="Line width" value={s.lineWidth} min={1} max={6} unit="px" onChange={(v) => set("lineWidth", v)} />
                <Slider label="Line opacity" value={s.lineAlpha} min={0.02} max={1} step={0.01} onChange={(v) => set("lineAlpha", v)} />
                <Toggle label="Fade edges" checked={s.fade} onChange={(v) => set("fade", v)} hint="Uses a radial mask so the grid fades out towards the edges." />
              </>
            )}
            {mode === "noise" && (
              <>
                <Slider label="Grain frequency" value={s.frequency} min={0.2} max={2} step={0.05} onChange={(v) => set("frequency", v)} />
                <Slider label="Octaves" value={s.octaves} min={1} max={6} onChange={(v) => set("octaves", v)} />
                <Slider label="Grain opacity" value={s.noiseOpacity} min={0} max={1} step={0.01} onChange={(v) => set("noiseOpacity", v)} />
                <Slider label="Gradient angle" value={s.angle} min={0} max={360} unit="deg" onChange={(v) => set("angle", v)} />
              </>
            )}
            {mode === "light" && (
              <>
                <Slider label="Radius" value={s.radius} min={60} max={600} unit="px" onChange={(v) => set("radius", v)} />
                <Slider label="Intensity" value={s.intensity} min={0.05} max={1} step={0.01} onChange={(v) => set("intensity", v)} />
                <Slider label="Smoothing" value={s.smoothing} min={0} max={0.97} step={0.01} hint="Higher values make the light trail behind the pointer." onChange={(v) => set("smoothing", v)} />
              </>
            )}
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <div className="flex flex-col gap-2">
          <OutputPanel title={output.kind === "css" ? "CSS" : "HTML snippet"} blocks={[{ id: output.kind, label: output.kind === "css" ? "CSS" : "HTML", code: output.code }]} />
          {output.kind === "html" && (
            <p className="px-1 text-sm text-graphite">
              Paste the snippet where the background should appear. Its script pauses when off-screen or in a hidden tab and respects reduced motion.
            </p>
          )}
        </div>
      }
    />
  );
}
