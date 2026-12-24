"use client";

import { useId, useState } from "react";
import type { FontPalette } from "@/content/fonts";
import { cn } from "@/lib/utils";

type Theme = "specimen" | "light" | "dark";

const THEMES: Record<Theme, { label: string; bg: (p: FontPalette) => string; fg: (p: FontPalette) => string; rule: string }> = {
  specimen: { label: "Specimen", bg: (p) => p.bg, fg: (p) => p.ink, rule: "rgba(127,127,127,.28)" },
  light: { label: "Light", bg: () => "#F7F5F0", fg: () => "#17171A", rule: "rgba(23,23,26,.12)" },
  dark: { label: "Dark", bg: () => "#111312", fg: () => "#F1EEE6", rule: "rgba(241,238,230,.14)" },
};

const WATERFALL = [96, 64, 40, 24];

export interface FontTesterProps {
  name: string;
  cssFamily: string;
  palette: FontPalette;
  sample: string;
  tracking: number;
  /** Every character the font contains, for the glyph table. */
  glyphs: string;
}

/**
 * Live type tester: editable text set in the font, with size, weight, tracking and
 * background controls, a waterfall and a glyph table. No animation beyond what the
 * reader does; everything is a native control so it works by keyboard.
 */
export function FontTester({ name, cssFamily, palette, sample, tracking: defaultTracking, glyphs }: FontTesterProps) {
  const id = useId();
  const [text, setText] = useState(sample);
  const [size, setSize] = useState(112);
  const [weight, setWeight] = useState<400 | 700>(700);
  const [tracking, setTracking] = useState(defaultTracking);
  const [theme, setTheme] = useState<Theme>("specimen");
  const [glyph, setGlyph] = useState("A");

  const t = THEMES[theme];
  const bg = t.bg(palette);
  const fg = t.fg(palette);
  const faceStyle = { fontFamily: `"${cssFamily}", system-ui, sans-serif`, fontWeight: weight, letterSpacing: `${tracking}em` };
  const chars = [...glyphs].filter((c) => c !== " ");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-panel bg-sheet-2 px-5 py-4">
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm text-graphite">Weight</legend>
          <div className="flex rounded-full bg-sheet p-1 ring-1 ring-rule">
            {([400, 700] as const).map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={weight === w}
                onClick={() => setWeight(w)}
                className={cn(
                  "rounded-full px-3.5 py-1 text-sm transition-colors duration-150",
                  weight === w ? "bg-ink text-white" : "text-ink-2 hover:text-ink",
                )}
              >
                {w === 400 ? "Regular" : "Bold"}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex min-w-44 flex-1 flex-col gap-1.5 text-sm text-graphite" htmlFor={`${id}-size`}>
          <span className="flex justify-between">
            Size <output htmlFor={`${id}-size`} className="tabular-nums text-ink-2">{size} px</output>
          </span>
          <input id={`${id}-size`} type="range" min={24} max={220} step={1} value={size} onChange={(e) => setSize(Number(e.target.value))} className="accent-ink" />
        </label>

        <label className="flex min-w-44 flex-1 flex-col gap-1.5 text-sm text-graphite" htmlFor={`${id}-track`}>
          <span className="flex justify-between">
            Tracking <output htmlFor={`${id}-track`} className="tabular-nums text-ink-2">{tracking.toFixed(2)} em</output>
          </span>
          <input
            id={`${id}-track`}
            type="range"
            min={-0.08}
            max={0.25}
            step={0.01}
            value={tracking}
            onChange={(e) => setTracking(Number(e.target.value))}
            className="accent-ink"
          />
        </label>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm text-graphite">Background</legend>
          <div className="flex rounded-full bg-sheet p-1 ring-1 ring-rule">
            {(Object.keys(THEMES) as Theme[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={theme === k}
                onClick={() => setTheme(k)}
                className={cn(
                  "rounded-full px-3.5 py-1 text-sm transition-colors duration-150",
                  theme === k ? "bg-ink text-white" : "text-ink-2 hover:text-ink",
                )}
              >
                {THEMES[k].label}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={() => {
            setText(sample);
            setSize(112);
            setWeight(700);
            setTracking(defaultTracking);
            setTheme("specimen");
          }}
          className="rounded-full px-3 py-1.5 text-sm text-graphite ring-1 ring-rule transition-colors hover:text-ink"
        >
          Reset tester
        </button>
      </div>

      <div className="overflow-hidden rounded-panel transition-colors duration-300" style={{ background: bg, color: fg }}>
        <label htmlFor={`${id}-text`} className="sr-only">
          Type to preview {name}
        </label>
        <textarea
          id={`${id}-text`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={2}
          className="block min-h-[14rem] w-full resize-y bg-transparent px-6 py-8 leading-[1.08] outline-none placeholder:opacity-40 md:px-10"
          style={{ ...faceStyle, fontSize: `clamp(24px, ${size / 14.4}vw, ${size}px)`, color: fg }}
          placeholder={`Type something in ${name}`}
        />
        <div className="border-t px-6 py-6 md:px-10" style={{ borderColor: t.rule }}>
          <p className="mb-3 text-xs" style={{ color: fg, opacity: 0.6, fontFamily: "var(--font-sans)" }}>
            Waterfall
          </p>
          <ul className="flex flex-col gap-2 overflow-hidden">
            {WATERFALL.map((px) => (
              <li key={px} className="flex items-baseline gap-4 whitespace-nowrap">
                <span className="w-12 shrink-0 text-xs tabular-nums" style={{ opacity: 0.55, fontFamily: "var(--font-sans)" }}>
                  {px}px
                </span>
                <span className="truncate leading-tight" style={{ ...faceStyle, fontSize: `clamp(18px, ${px / 14.4}vw, ${px}px)` }}>
                  {text || sample}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1" aria-label={`${name} character set`}>
          {chars.map((c) => (
            <li key={c}>
              <button
                type="button"
                onClick={() => setGlyph(c)}
                aria-pressed={glyph === c}
                aria-label={`Show ${c === " " ? "space" : c} large`}
                className={cn(
                  "flex aspect-square w-full items-center justify-center rounded-[8px] text-[1.45rem] text-ink transition-colors duration-150",
                  glyph === c ? "bg-ink text-white" : "bg-sheet-2 hover:bg-rule",
                )}
                style={{ fontFamily: faceStyle.fontFamily, fontWeight: weight }}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
        <figure className="flex aspect-[4/3] flex-col lg:sticky lg:top-24 lg:aspect-square overflow-hidden rounded-panel" style={{ background: palette.bg, color: palette.ink }}>
          <div className="flex flex-1 items-center">
            {/*
              line-height 1 on a 1000-unit em with hhea ascender 920 / descender -260:
              baseline sits 0.83em below the top of the line box, cap height 0.70em above it.
            */}
            <span className="relative block w-full text-center leading-none" style={{ fontFamily: faceStyle.fontFamily, fontWeight: weight, fontSize: 150 }}>
              <span aria-hidden className="absolute inset-x-0 top-[0.13em] border-t" style={{ borderColor: palette.muted, opacity: 0.55 }} />
              <span aria-hidden className="absolute inset-x-0 top-[0.83em] border-t" style={{ borderColor: palette.accent, opacity: 0.8 }} />
              {glyph}
            </span>
          </div>
          <figcaption className="flex justify-between px-4 pb-3 text-xs" style={{ color: palette.muted }}>
            <span>{weight === 400 ? "Regular" : "Bold"}</span>
            <span className="tabular-nums">U+{glyph.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
