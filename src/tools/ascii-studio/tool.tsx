"use client";

import { IconDownload, IconImage, IconUpload } from "@/components/icons";
import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { downloadCanvas, downloadText } from "../_kit/browser";
import {
  ActionButton,
  ColorField,
  ControlGroup,
  ControlsPanel,
  LiveStatus,
  Panel,
  PresetRow,
  PreviewFrame,
  Segmented,
  SelectField,
  Slider,
  TextField,
  Toggle,
  ToolWorkspace,
} from "../_kit/kit";
import { CHARSETS, asciiText, imageToAscii, makeSampleImage, type AsciiResult, type PixelBuffer } from "./generate";

const CHAR_ASPECT = 0.55;
const MAX_SOURCE_WIDTH = 800;
const FONT_STACK = 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, monospace';

type ColorMode = "mono" | "source";
type CharsetKey = (typeof CHARSETS)[number]["name"] | "Custom";

interface Settings {
  columns: number;
  charsetKey: CharsetKey;
  custom: string;
  contrast: number;
  brightness: number;
  invert: boolean;
  fg: string;
  bg: string;
  colorMode: ColorMode;
}

const DEFAULTS: Settings = {
  columns: 100,
  charsetKey: "Standard",
  custom: "#@o:. ",
  contrast: 10,
  brightness: 0,
  invert: false,
  fg: "#141620",
  bg: "#ffffff",
  colorMode: "mono",
};

const LOOKS: ReadonlyArray<{ name: string; swatch: string; value: Partial<Settings> }> = [
  { name: "Paper", swatch: "#ffffff", value: { fg: "#141620", bg: "#ffffff", invert: false, colorMode: "mono" } },
  { name: "Terminal", swatch: "#0b1a10", value: { fg: "#4cff8f", bg: "#07110b", invert: true, colorMode: "mono" } },
  { name: "Blueprint", swatch: "#1a2a8f", value: { fg: "#dfe6ff", bg: "#1a2a8f", invert: true, colorMode: "mono" } },
  { name: "Full colour", swatch: "linear-gradient(135deg,#ff5c8a,#2433ff)", value: { bg: "#0d0f1e", invert: true, colorMode: "source", charsetKey: "Detailed" } },
];

interface Source {
  buffer: PixelBuffer;
  name: string;
  sample: boolean;
}

function drawAscii(canvas: HTMLCanvasElement, result: AsciiResult, s: Settings, fontSize: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const font = `${fontSize}px ${FONT_STACK}`;
  ctx.font = font;
  const cw = ctx.measureText("M").width || fontSize * 0.6;
  const lh = cw / CHAR_ASPECT;
  canvas.width = Math.max(1, Math.ceil(result.columns * cw));
  canvas.height = Math.max(1, Math.ceil(result.rows * lh));
  ctx.fillStyle = s.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = font;
  ctx.textBaseline = "middle";
  if (s.colorMode === "mono") {
    ctx.fillStyle = s.fg;
    result.lines.forEach((line, row) => {
      const chars = Array.from(line);
      chars.forEach((ch, col) => {
        if (ch !== " ") ctx.fillText(ch, col * cw, row * lh + lh / 2);
      });
    });
    return;
  }
  const { colors } = result;
  result.lines.forEach((line, row) => {
    Array.from(line).forEach((ch, col) => {
      if (ch === " ") return;
      const i = (row * result.columns + col) * 3;
      ctx.fillStyle = `rgb(${colors[i]} ${colors[i + 1]} ${colors[i + 2]})`;
      ctx.fillText(ch, col * cw, row * lh + lh / 2);
    });
  });
}

async function fileToBuffer(file: File): Promise<PixelBuffer> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_SOURCE_WIDTH / bitmap.width);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas is not available");
    ctx.drawImage(bitmap, 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    return { width: img.width, height: img.height, data: img.data };
  } finally {
    bitmap.close();
  }
}

export default function AsciiStudioTool() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [source, setSource] = useState<Source>(() => ({ buffer: makeSampleImage(), name: "Sample sphere", sample: true }));
  const [status, setStatus] = useState("Showing the built-in sample image.");
  const [dragging, setDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((s) => ({ ...s, [key]: value }));

  const charset =
    settings.charsetKey === "Custom"
      ? settings.custom
      : (CHARSETS.find((c) => c.name === settings.charsetKey)?.value ?? CHARSETS[0].value);

  const result = useMemo(
    () =>
      imageToAscii(source.buffer, {
        columns: settings.columns,
        charset: charset.length > 0 ? charset : " ",
        contrast: settings.contrast,
        brightness: settings.brightness,
        invert: settings.invert,
        charAspect: CHAR_ASPECT,
      }),
    [source.buffer, settings.columns, charset, settings.contrast, settings.brightness, settings.invert],
  );
  const text = useMemo(() => asciiText(result), [result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) drawAscii(canvas, result, settings, 12);
  }, [result, settings]);

  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus(`"${file.name}" isn't an image. Choose a PNG, JPEG, WebP or GIF file.`);
      return;
    }
    setStatus(`Reading ${file.name}…`);
    try {
      const buffer = await fileToBuffer(file);
      setSource({ buffer, name: file.name, sample: false });
      setStatus(`Converted ${file.name} (${buffer.width}×${buffer.height}px, processed locally).`);
    } catch {
      setStatus(`Couldn't read "${file.name}". The format may not be supported by your browser; try PNG or JPEG.`);
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    void loadFile(e.dataTransfer.files[0]);
  }

  async function exportPng() {
    const canvas = document.createElement("canvas");
    drawAscii(canvas, result, settings, 16);
    await downloadCanvas(canvas, "ascii-art.png");
  }

  const baseName = source.sample ? "ascii-art" : source.name.replace(/\.[^.]+$/, "") + "-ascii";

  return (
    <ToolWorkspace
      preview={
        <>
          <PreviewFrame label="ASCII preview" className="grid place-items-center p-3 sm:p-4" style={{ background: settings.bg }}>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`ASCII rendering of ${source.name}, ${result.columns} by ${result.rows} characters`}
              className="block h-auto max-h-[70vh] w-full object-contain"
            />
          </PreviewFrame>
          <Panel title="Image">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "flex flex-col items-start gap-3 rounded-control border border-dashed p-4 sm:flex-row sm:items-center",
                dragging ? "border-cobalt bg-cobalt-wash" : "border-rule bg-sheet-2",
              )}
            >
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control bg-cobalt px-4 text-sm font-medium text-white focus-within:shadow-[var(--focus)] hover:bg-cobalt-ink">
                <IconUpload aria-hidden className="size-4" />
                Upload image
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    void loadFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="text-sm text-ink-2">
                or drop an image here. <strong className="font-semibold text-ink">Your image never leaves your browser</strong>: it is converted on this device and never uploaded.
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <LiveStatus>{status}</LiveStatus>
              {!source.sample && (
                <ActionButton
                  icon={<IconImage aria-hidden className="size-4" />}
                  onClick={() => {
                    setSource({ buffer: makeSampleImage(), name: "Sample sphere", sample: true });
                    setStatus("Showing the built-in sample image.");
                  }}
                >
                  Use sample image
                </ActionButton>
              )}
            </div>
          </Panel>
        </>
      }
      controls={
        <ControlsPanel onReset={() => setSettings(DEFAULTS)}>
          <PresetRow label="Looks" presets={LOOKS.map((l) => ({ name: l.name, swatch: l.swatch, value: l.value }))} onApply={(v) => setSettings((s) => ({ ...s, ...v }))} />
          <ControlGroup title="Characters">
            <Slider label="Width" value={settings.columns} min={20} max={240} unit="ch" onChange={(v) => set("columns", v)} />
            <SelectField<CharsetKey>
              label="Character set"
              value={settings.charsetKey}
              options={[...CHARSETS.map((c) => ({ value: c.name as CharsetKey, label: c.name })), { value: "Custom", label: "Custom" }]}
              onChange={(v) => set("charsetKey", v)}
            />
            {settings.charsetKey === "Custom" && (
              <>
                <TextField label="Custom characters (densest first)" value={settings.custom} maxLength={96} onChange={(v) => set("custom", v)} />
                {settings.custom.length === 0 && <p className="text-xs text-warning">Add at least one character. Until then the output is blank.</p>}
              </>
            )}
          </ControlGroup>
          <ControlGroup title="Tone">
            <Slider label="Contrast" value={settings.contrast} min={-100} max={100} onChange={(v) => set("contrast", v)} />
            <Slider label="Brightness" value={settings.brightness} min={-100} max={100} onChange={(v) => set("brightness", v)} />
            <Toggle label="Invert" checked={settings.invert} onChange={(v) => set("invert", v)} hint="Turn on when the background is dark, so bright areas get dense characters." />
          </ControlGroup>
          <ControlGroup title="Colour">
            <Segmented
              label="Colour mode"
              value={settings.colorMode}
              options={[
                { value: "mono", label: "Mono" },
                { value: "source", label: "Source colours" },
              ]}
              onChange={(v) => set("colorMode", v)}
            />
            {settings.colorMode === "mono" && <ColorField label="Text colour" value={settings.fg} onChange={(v) => set("fg", v)} />}
            <ColorField label="Background" value={settings.bg} onChange={(v) => set("bg", v)} />
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <Panel
          title={`Text (${result.columns}×${result.rows} characters)`}
          actions={
            <>
              <ActionButton icon={<IconDownload aria-hidden className="size-4" />} onClick={() => downloadText(text, `${baseName}.txt`)}>
                Download .txt
              </ActionButton>
              <ActionButton icon={<IconDownload aria-hidden className="size-4" />} onClick={() => void exportPng()}>
                Download PNG
              </ActionButton>
              <CopyButton text={text} label="Copy text" copiedMessage="ASCII text copied to clipboard" variant="primary" className="h-10" />
            </>
          }
        >
          <div className="stage max-h-[26rem] overflow-auto rounded-control border border-stage-rule">
            <pre tabIndex={0} aria-label="ASCII text output" className="m-0 w-max p-4 font-mono text-[0.6875rem] leading-[1.15] whitespace-pre text-stage-text">
              {text}
            </pre>
          </div>
          {settings.colorMode === "source" && <p className="mt-2 text-xs text-graphite">Plain text can&apos;t carry colour. Download PNG to keep source colours.</p>}
        </Panel>
      }
    />
  );
}
