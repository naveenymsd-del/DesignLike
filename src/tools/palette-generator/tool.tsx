"use client";

import { IconDownload, IconLock, IconLockOpen, IconShuffle } from "@/components/icons";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { hexToHsl, hslToHex, readableOn } from "../_kit/color";
import { downloadText } from "../_kit/browser";
import { ActionButton, ColorField, ControlsPanel, OutputPanel, PresetRow, SelectField, ToolWorkspace } from "../_kit/kit";
import {
  HARMONIES,
  SWATCH_COUNT,
  describeSwatch,
  generatePalette,
  jitterSwatch,
  paletteCssVars,
  paletteJson,
  paletteTailwind,
  type Harmony,
} from "./generate";

interface State {
  base: string;
  harmony: Harmony;
  colors: string[];
  locked: boolean[];
}

const DEFAULT_BASE = "#2433ff";
const DEFAULT_HARMONY: Harmony = "analogous";

function initialState(): State {
  return {
    base: DEFAULT_BASE,
    harmony: DEFAULT_HARMONY,
    colors: generatePalette(DEFAULT_BASE, DEFAULT_HARMONY),
    locked: Array<boolean>(SWATCH_COUNT).fill(false),
  };
}

/** Recompute unlocked swatches from base + harmony. */
function derive(s: State, base: string, harmony: Harmony): State {
  const fresh = generatePalette(base, harmony);
  return { ...s, base, harmony, colors: s.colors.map((c, i) => (s.locked[i] ? c : fresh[i])) };
}

const PRESETS = [
  { name: "Cobalt", value: { base: "#2433ff", harmony: "analogous" as Harmony }, swatch: "#2433ff" },
  { name: "Sunset", value: { base: "#f05a28", harmony: "split" as Harmony }, swatch: "#f05a28" },
  { name: "Forest", value: { base: "#2f7d4f", harmony: "monochrome" as Harmony }, swatch: "#2f7d4f" },
  { name: "Candy", value: { base: "#e0338f", harmony: "triadic" as Harmony }, swatch: "#e0338f" },
  { name: "Ocean", value: { base: "#0e7c99", harmony: "complementary" as Harmony }, swatch: "#0e7c99" },
];

function LevelBadge({ label, ratio, level }: { label: string; ratio: number; level: string }) {
  const pass = level !== "Fail";
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-graphite">{label}</span>
      <span className="tabular-nums text-ink-2">{ratio.toFixed(2)}:1</span>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 font-semibold",
          pass ? "bg-success-wash text-success" : "bg-danger-wash text-danger",
        )}
      >
        {level}
      </span>
    </div>
  );
}

export default function PaletteGeneratorTool() {
  const [state, setState] = useState<State>(initialState);
  const { colors, locked, base, harmony } = state;
  const infos = useMemo(() => colors.map(describeSwatch), [colors]);

  const css = useMemo(() => paletteCssVars(colors), [colors]);
  const json = useMemo(() => paletteJson(colors, harmony), [colors, harmony]);
  const tw = useMemo(() => paletteTailwind(colors), [colors]);

  const regenerate = () =>
    setState((s) => {
      const hsl = hexToHsl(s.base);
      const newBase = hslToHex({ h: Math.random() * 360, s: Math.max(35, hsl.s), l: Math.min(70, Math.max(35, hsl.l)) });
      const next = derive(s, newBase, s.harmony);
      return {
        ...next,
        colors: next.colors.map((c, i) =>
          s.locked[i] ? c : jitterSwatch(c, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1),
        ),
      };
    });

  const toggleLock = (i: number) => setState((s) => ({ ...s, locked: s.locked.map((l, j) => (j === i ? !l : l)) }));

  return (
    <ToolWorkspace
      preview={
        <section aria-label="Palette preview" className="overflow-hidden rounded-panel border border-rule-soft bg-sheet shadow-lift-1">
          <ul className="grid grid-cols-1 sm:grid-cols-5">
            {infos.map((info, i) => {
              const fg = readableOn(info.hex);
              return (
                <li key={i} className="flex flex-col border-b border-rule-soft last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                  <div className="flex min-h-28 flex-col justify-between p-3 sm:min-h-48" style={{ background: info.hex, color: fg }}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold uppercase">{info.hex}</span>
                      <button
                        type="button"
                        aria-pressed={locked[i]}
                        aria-label={`${locked[i] ? "Unlock" : "Lock"} swatch ${i + 1}`}
                        onClick={() => toggleLock(i)}
                        className="grid size-10 shrink-0 place-items-center rounded-control border border-current/30 bg-white/15 hover:bg-white/30"
                      >
                        {locked[i] ? <IconLock aria-hidden className="size-4" /> : <IconLockOpen aria-hidden className="size-4" />}
                      </button>
                    </div>
                    <span className="text-xs">{locked[i] ? "Locked" : `Swatch ${i + 1}`}</span>
                  </div>
                  <div className="flex flex-col gap-1.5 p-3">
                    <p className="text-xs text-ink-2">{info.hsl}</p>
                    <p className="text-xs text-ink-2">{info.oklch}</p>
                    <LevelBadge label="On white" ratio={info.onWhite.ratio} level={info.onWhite.level} />
                    <LevelBadge label="On black" ratio={info.onBlack.ratio} level={info.onBlack.level} />
                    <CopyButton text={info.hex} label="Copy hex" copiedMessage={`${info.hex} copied`} className="mt-1 h-10 w-full" />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      }
      controls={
        <ControlsPanel onReset={() => setState(initialState())}>
          <ColorField label="Base colour" value={base} onChange={(hex) => setState((s) => derive(s, hex, s.harmony))} />
          <SelectField label="Harmony" value={harmony} options={HARMONIES} onChange={(h) => setState((s) => derive(s, s.base, h))} />
          <Button variant="outline" size="sm" className="h-10 self-start" onClick={regenerate} icon={<IconShuffle aria-hidden className="size-4" />}>
            Regenerate unlocked
          </Button>
          <p className="text-xs text-graphite">
            Lock swatches you want to keep. Contrast uses WCAG 2.x: AA needs 4.5:1 for body text, AAA 7:1, and “AA large” (3:1) only passes for large or bold text.
          </p>
          <PresetRow
            presets={PRESETS}
            onApply={(p) => setState((s) => derive(s, p.base, p.harmony))}
          />
        </ControlsPanel>
      }
      output={
        <OutputPanel
          title="Export"
          blocks={[
            { id: "css", label: "CSS variables", code: css },
            { id: "json", label: "JSON", code: json },
            { id: "tw", label: "Tailwind theme", code: tw },
          ]}
          actions={
            <ActionButton onClick={() => downloadText(json, "palette.json", "application/json")} icon={<IconDownload aria-hidden className="size-4" />}>
              Download JSON
            </ActionButton>
          }
        />
      }
    />
  );
}
