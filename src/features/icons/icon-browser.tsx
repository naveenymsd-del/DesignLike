"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { quireIcons } from "@/components/icons/registry";
import { ICON_CATEGORIES, ICON_CATEGORY_LABELS, componentName, iconToJsx, iconToSvg, type IconCategory, type IconDef } from "@/components/icons/core";
import { QuireIcon } from "@/components/icons/icon";
import { AnimatedIcon, animatedDefs, animatedToSvg, getAnimatedDef } from "@/components/icons/animated";
import { createZip, quireZipEntries } from "@/components/icons/export";
import { IconDownload, IconSearch, IconClose, IconCopy } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useToast } from "@/components/ui/toast";
import { ColorField, Panel, Segmented, Slider } from "@/tools/_kit/kit";
import { downloadBlob, downloadText } from "@/tools/_kit/browser";
import { cn } from "@/lib/utils";
import { recordCopyAction } from "@/features/entitlements/actions";
import { SignInGate, type AccountGateReason } from "@/features/entitlements/sign-in-gate";

/** null: copy and download are open. "pending": the account check is still streaming in. */
export type IconExportGate = AccountGateReason | "pending" | null;

const logCopy = () => void recordCopyAction("quire-icons", "copy_code");

type Mode = "outline" | "solid" | "animated";
type Cat = IconCategory | "all";

const animatedNames = new Set(animatedDefs.map((a) => a.name));

export function IconBrowser({ exportGate = null }: { exportGate?: IconExportGate }) {
  const { toast } = useToast();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [cat, setCat] = useState<Cat>("all");
  const [mode, setMode] = useState<Mode>("outline");
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(1.5);
  const [color, setColor] = useState("#16161a");
  const [selected, setSelected] = useState<string>("sparkle");

  const pool = useMemo(() => (mode === "animated" ? quireIcons.filter((d) => animatedNames.has(d.name)) : quireIcons), [mode]);

  const matches = useMemo(
    () => pool.filter((d) => !q || d.name.includes(q) || d.tags.some((t) => t.includes(q)) || ICON_CATEGORY_LABELS[d.category].toLowerCase().includes(q)),
    [pool, q],
  );

  const counts = useMemo(() => {
    const c = new Map<Cat, number>([["all", matches.length]]);
    for (const d of matches) c.set(d.category, (c.get(d.category) ?? 0) + 1);
    return c;
  }, [matches]);

  const visible = useMemo(() => matches.filter((d) => cat === "all" || d.category === cat), [matches, cat]);

  const current = quireIcons.find((d) => d.name === selected) ?? quireIcons[0];

  function downloadAll() {
    const zip = createZip(quireZipEntries(quireIcons));
    const buf = new ArrayBuffer(zip.byteLength);
    new Uint8Array(buf).set(zip);
    downloadBlob(new Blob([buf], { type: "application/zip" }), "quire-icons.zip");
    toast(`Downloaded ${quireIcons.length * 2 + animatedDefs.length} SVGs and the licence`);
    logCopy();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-panel border border-rule-soft bg-sheet p-3 shadow-lift-0 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={searchId} className="sr-only">
              Search icons
            </label>
            <div className="relative min-w-[14rem] flex-1">
              <IconSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite" />
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${quireIcons.length} icons: arrow, lock, curve…`}
                className="h-10 w-full rounded-control border border-rule bg-sheet pl-9 pr-9 text-sm text-ink placeholder:text-graphite/80 hover:border-graphite focus-visible:border-cobalt"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-graphite hover:bg-sheet-2 hover:text-ink"
                >
                  <IconClose aria-hidden className="size-4" />
                </button>
              )}
            </div>
            <Segmented<Mode>
              label="Style"
              hideLabel
              className="w-full sm:w-auto"
              value={mode}
              onChange={setMode}
              options={[
                { value: "outline", label: "Outline" },
                { value: "solid", label: "Solid" },
                { value: "animated", label: "Animated" },
              ]}
            />
          </div>
          <div role="group" aria-label="Category" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
            {(["all", ...ICON_CATEGORIES] as Cat[]).map((c) => {
              const n = counts.get(c) ?? 0;
              if (!n && c !== cat && c !== "all") return null;
              const active = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCat(c)}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm transition-colors",
                    active ? "bg-cobalt-wash font-medium text-cobalt-ink" : "text-ink-2 hover:bg-sheet-2 hover:text-ink",
                  )}
                >
                  {c === "all" ? "All" : ICON_CATEGORY_LABELS[c]}
                  <span className="text-xs tabular-nums text-graphite">{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="px-1 text-sm text-graphite">
          {visible.length === 0
            ? `No icons match “${query}”. Try a broader word like “arrow” or “file”.`
            : `${visible.length} ${visible.length === 1 ? "icon" : "icons"}${mode === "animated" ? ", hover or focus one to play it" : ""}`}
        </p>

        <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1.5" style={{ color }}>
          {visible.map((d) => {
            const isSel = d.name === current.name;
            const anim = mode === "animated" ? getAnimatedDef(d.name) : undefined;
            return (
              <li key={d.name}>
                <button
                  type="button"
                  onClick={() => setSelected(d.name)}
                  aria-pressed={isSel}
                  title={d.name}
                  className={cn(
                    "group flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-control border bg-sheet px-1 transition-[border-color,box-shadow,background-color] duration-200",
                    isSel ? "border-ink shadow-lift-1" : "border-rule-soft hover:border-rule hover:bg-mat",
                  )}
                >
                  <span className="grid h-12 place-items-center">
                    {anim ? (
                      <AnimatedIcon def={anim} size={size} strokeWidth={stroke} />
                    ) : (
                      <QuireIcon def={d} size={size} strokeWidth={stroke} variant={mode === "solid" ? "solid" : "outline"} />
                    )}
                  </span>
                  <span className="w-full truncate text-center text-[0.6875rem] leading-tight text-graphite group-hover:text-ink-2">{d.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24">
        <IconDetail def={current} mode={mode} stroke={stroke} color={color} exportGate={exportGate} />
        <Panel title="Controls">
          <div className="flex flex-col gap-4">
            <Slider label="Size" value={size} onChange={setSize} min={16} max={48} step={4} unit="px" />
            <Slider label="Stroke" value={stroke} onChange={setStroke} min={1} max={2.5} step={0.25} hint="1.5 is the drawn weight; 2 suits 16 px UI." />
            <ColorField label="Colour" value={color} onChange={setColor} />
          </div>
        </Panel>
        <Panel title="The whole set">
          <p className="mb-3 text-sm text-ink-2">
            {quireIcons.length} outline and {quireIcons.length} solid SVGs, {animatedDefs.length} animated SVGs, plus the licence, in one ZIP.
          </p>
          {exportGate === null ? (
            <Button onClick={downloadAll} icon={<IconDownload aria-hidden className="size-4" />} className="w-full">
              Download all icons
            </Button>
          ) : exportGate === "pending" ? (
            <div className="skeleton h-11 rounded-full" aria-hidden />
          ) : (
            <p className="text-sm text-graphite">Sign in above to download the set.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

function IconDetail({ def, mode, stroke, color, exportGate }: { def: IconDef; mode: Mode; stroke: number; color: string; exportGate: IconExportGate }) {
  const anim = mode === "animated" ? getAnimatedDef(def.name) : undefined;
  const variant = mode === "solid" ? "solid" : "outline";
  const fileColor = color.toLowerCase() === "#16161a" ? undefined : color;
  const svg = anim ? animatedToSvg(anim, { strokeWidth: stroke }) : iconToSvg(def, { variant, strokeWidth: stroke, color: fileColor });
  const comp = anim ? componentName(def.name, "Animated") : componentName(def.name);
  const usage = anim
    ? `import { ${comp} } from "@/components/icons";\n\n<${comp} className="size-5" />`
    : `import { ${comp} } from "@/components/icons";\n\n<${comp}${variant === "solid" ? ' variant="solid"' : ""}${stroke !== 1.5 ? ` strokeWidth={${stroke}}` : ""} className="size-5" />`;
  const jsx = anim ? usage : iconToJsx(def, { variant, strokeWidth: stroke });

  return (
    <section aria-label={`${def.name} icon`} className="rounded-panel border border-rule-soft bg-sheet p-4 shadow-lift-0 sm:p-5">
      <div className="flex items-start gap-4">
        <div
          className="mat-grid grid size-28 shrink-0 place-items-center rounded-control border border-rule-soft"
          style={{ color }}
          data-icon-trigger
        >
          {anim ? <AnimatedIcon def={anim} size={64} strokeWidth={stroke} /> : <QuireIcon def={def} size={64} strokeWidth={stroke} variant={variant} />}
        </div>
        <div className="flex min-w-0 flex-col gap-1.5 pt-1">
          <h2 className="truncate text-lg font-semibold tracking-[-0.02em] text-ink">{def.name}</h2>
          <p className="text-sm text-graphite">{ICON_CATEGORY_LABELS[def.category]}</p>
          {anim && <p className="text-sm text-ink-2">{anim.motion}.</p>}
          <div className="mt-1 flex items-center gap-3" style={{ color }} aria-hidden>
            {[16, 20, 24].map((s) =>
              anim ? <AnimatedIcon key={s} def={anim} size={s} strokeWidth={stroke} /> : <QuireIcon key={s} def={def} size={s} strokeWidth={stroke} variant={variant} />,
            )}
          </div>
        </div>
      </div>
      {def.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {def.tags.map((t) => (
            <li key={t} className="rounded-full bg-sheet-2 px-2.5 py-0.5 text-xs text-ink-2">
              {t}
            </li>
          ))}
        </ul>
      )}
      {exportGate === "pending" ? (
        <div className="skeleton mt-4 h-24 rounded-control" aria-hidden />
      ) : exportGate ? (
        <SignInGate reason={exportGate} next="/icons" what="the SVG and JSX" className="mt-4 p-5" />
      ) : (
        <>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <CopyButton text={svg} label="Copy SVG" copiedMessage={`${def.name}.svg copied`} variant="primary" className="h-10" onCopied={logCopy} />
        <CopyButton text={jsx} label="Copy JSX" copiedMessage={`${comp} copied`} className="h-10" onCopied={logCopy} />
        <Button
          variant="outline"
          size="sm"
          className="col-span-2 h-10"
          icon={<IconDownload aria-hidden className="size-4" />}
          onClick={() => {
            downloadText(svg, `${def.name}${anim ? "-animated" : variant === "solid" ? "-solid" : ""}.svg`, "image/svg+xml;charset=utf-8");
            logCopy();
          }}
        >
          Download {def.name}.svg
        </Button>
      </div>
      <div className="stage mt-4 overflow-auto rounded-control border border-stage-rule">
        <pre tabIndex={0} aria-label="Usage in this codebase" className="m-0 p-3 font-mono text-[0.75rem] leading-relaxed whitespace-pre text-stage-text">
          <code>{usage}</code>
        </pre>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-graphite">
        <IconCopy aria-hidden className="size-3.5" /> Copy JSX gives a self-contained component you can paste into any React project.
      </p>
        </>
      )}
    </section>
  );
}
