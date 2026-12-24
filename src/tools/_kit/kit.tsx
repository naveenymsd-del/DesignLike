"use client";

import { IconReset } from "@/components/icons";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { clamp, normalizeHex } from "./color";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

interface WorkspaceProps {
  /** Live preview (left column on desktop, first on mobile). */
  preview: ReactNode;
  /** Controls column (right on desktop, under the preview on mobile). */
  controls: ReactNode;
  /** Generated code / export (under the preview). */
  output?: ReactNode;
  className?: string;
}

/** Standard two-column tool layout. Controls stack under the preview on small screens. */
export function ToolWorkspace({ preview, controls, output, className }: WorkspaceProps) {
  return (
    <div className={cn("grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] lg:items-start", className)}>
      <div className="flex min-w-0 flex-col gap-4">
        {preview}
        <div className="hidden lg:block">{output}</div>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {controls}
        <div className="lg:hidden">{output}</div>
      </div>
    </div>
  );
}

/** A white sheet panel. */
export function Panel({ children, className, title, actions }: { children: ReactNode; className?: string; title?: string; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-panel border border-rule-soft bg-sheet p-4 shadow-lift-0 sm:p-5", className)}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h3 className="font-sans text-sm font-semibold tracking-normal text-ink">{title}</h3>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Group of controls with a small heading. */
export function ControlGroup({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <fieldset className={cn("flex min-w-0 flex-col gap-3 border-0 p-0", className)}>
      {title && <legend className="mb-1 text-xs font-semibold text-graphite">{title}</legend>}
      {children}
    </fieldset>
  );
}

/** Checkerboard backdrop for previews with transparency. */
export const checkerboard: CSSProperties = {
  backgroundColor: "#ffffff",
  backgroundImage: "conic-gradient(#e3e6ec 25%, transparent 0 50%, #e3e6ec 0 75%, transparent 0)",
  backgroundSize: "20px 20px",
};

/** Preview frame: a rounded sheet with optional checkerboard. */
export function PreviewFrame({
  children,
  className,
  checker = false,
  grid = false,
  style,
  label,
}: {
  children: ReactNode;
  className?: string;
  checker?: boolean;
  grid?: boolean;
  style?: CSSProperties;
  /** Accessible name for the preview region. */
  label?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label ?? "Preview"}
      className={cn(
        "relative min-h-72 overflow-hidden rounded-panel border border-rule-soft shadow-lift-1",
        grid && "mat-grid",
        className,
      )}
      style={checker ? { ...checkerboard, ...style } : style}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

const labelCls = "text-sm font-medium text-ink";
const numberCls =
  "h-10 w-20 shrink-0 rounded-control border border-rule bg-sheet px-2 text-right text-sm tabular-nums text-ink " +
  "hover:border-graphite focus-visible:border-cobalt";

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
  disabled?: boolean;
}

/** Range slider paired with an editable number field. */
export function Slider({ label, value, onChange, min, max, step = 1, unit, hint, disabled }: SliderProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(n)) onChange(clamp(n, min, max));
    setDraft(null);
  };
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`${id}-n`} className={labelCls}>
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={`${id}-n`}
            type="number"
            inputMode="decimal"
            className={numberCls}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={draft ?? String(value)}
            onFocus={() => setDraft(String(value))}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
            }}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit(e.currentTarget.value);
            }}
            aria-describedby={hint ? `${id}-h` : undefined}
          />
          {unit && <span className="w-6 text-xs text-graphite">{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        className="h-10 w-full cursor-pointer accent-cobalt disabled:cursor-not-allowed"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && (
        <p id={`${id}-h`} className="text-xs text-graphite">
          {hint}
        </p>
      )}
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  hideLabel?: boolean;
  className?: string;
}

/** Native colour picker + hex text field. Value is always a normalised #rrggbb. */
export function ColorField({ label, value, onChange, hideLabel, className }: ColorFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && normalizeHex(draft) === null;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={`${id}-t`} className={cn(labelCls, hideLabel && "sr-only")}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-control border border-rule bg-sheet p-1"
          value={normalizeHex(value) ?? "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          id={`${id}-t`}
          type="text"
          spellCheck={false}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          className={cn(
            "h-10 w-full min-w-0 rounded-control border border-rule bg-sheet px-3 text-sm text-ink uppercase",
            "hover:border-graphite focus-visible:border-cobalt aria-[invalid=true]:border-danger",
          )}
          value={draft ?? value}
          onFocus={() => setDraft(value)}
          onChange={(e) => {
            setDraft(e.target.value);
            const hex = normalizeHex(e.target.value);
            if (hex) onChange(hex);
          }}
          onBlur={() => setDraft(null)}
        />
      </div>
    </div>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
  hideLabel?: boolean;
  className?: string;
}

/** Segmented control built on native radios (arrow keys work out of the box). */
export function Segmented<T extends string>({ label, value, options, onChange, hideLabel, className }: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset className={cn("flex min-w-0 flex-col gap-1 border-0 p-0", className)}>
      <legend className={cn(labelCls, "mb-1", hideLabel && "sr-only")}>{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-control bg-sheet-2 p-1">
        {options.map((o) => (
          <label key={o.value} className="relative min-w-0 flex-1">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-10 cursor-pointer items-center justify-center rounded-[8px] px-2.5 text-center text-sm whitespace-nowrap text-ink-2",
                "transition-colors hover:bg-sheet peer-checked:bg-sheet peer-checked:font-semibold peer-checked:text-ink peer-checked:shadow-lift-0",
                "peer-focus-visible:shadow-[var(--focus)]",
              )}
            >
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Labelled checkbox. */
export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 cursor-pointer accent-cobalt" />
        {label}
      </label>
      {hint && <p className="pl-7.5 text-xs text-graphite">{hint}</p>}
    </div>
  );
}

/** Labelled select. */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-10 w-full rounded-control border border-rule bg-sheet px-3 text-sm text-ink hover:border-graphite focus-visible:border-cobalt"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Labelled single-line text input. */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  type?: "text" | "url";
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-control border border-rule bg-sheet px-3 text-sm text-ink placeholder:text-graphite/70 hover:border-graphite focus-visible:border-cobalt"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export function ResetButton({ onReset, label = "Reset" }: { onReset: () => void; label?: string }) {
  return (
    <Button variant="ghost" size="sm" onClick={onReset} icon={<IconReset aria-hidden className="size-4" />} className="h-10">
      {label}
    </Button>
  );
}

export interface Preset<T> {
  name: string;
  value: T;
  /** Optional CSS background for a tiny swatch next to the name. */
  swatch?: string;
}

/** Row of preset buttons. */
export function PresetRow<T>({ presets, onApply, label = "Presets" }: { presets: ReadonlyArray<Preset<T>>; onApply: (value: T) => void; label?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-medium text-ink">{label}</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => onApply(p.value)}
            className="inline-flex h-10 items-center gap-2 rounded-control border border-rule bg-sheet px-3 text-sm text-ink transition-colors hover:border-ink"
          >
            {p.swatch && <span aria-hidden className="size-4 shrink-0 rounded-full border border-rule-soft" style={{ background: p.swatch }} />}
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Controls panel with title + reset button in the header. */
export function ControlsPanel({ children, onReset, title = "Controls" }: { children: ReactNode; onReset: () => void; title?: string }) {
  return (
    <Panel title={title} actions={<ResetButton onReset={onReset} />}>
      <div className="flex flex-col gap-5">{children}</div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Output                                                              */
/* ------------------------------------------------------------------ */

export interface CodeBlockSpec {
  id: string;
  label: string;
  code: string;
}

/**
 * Code output on the dark stage. Multiple blocks get a tab switcher.
 * `actions` sits next to the copy button (exports etc.).
 */
export function OutputPanel({ blocks, actions, title = "Code" }: { blocks: ReadonlyArray<CodeBlockSpec>; actions?: ReactNode; title?: string }) {
  const [active, setActive] = useState(blocks[0]?.id ?? "");
  const current = blocks.find((b) => b.id === active) ?? blocks[0];
  const headingId = useId();
  if (!current) return null;
  return (
    <section aria-labelledby={headingId} className="rounded-panel border border-rule-soft bg-sheet p-4 shadow-lift-0 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 id={headingId} className="font-sans text-sm font-semibold tracking-normal text-ink">
          {title}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <CopyButton
            text={current.code}
            label={`Copy ${current.label}`}
            copiedMessage={`${current.label} copied to clipboard`}
            variant="primary"
            className="h-10"
          />
        </div>
      </div>
      {blocks.length > 1 && (
        <Segmented
          label="Code format"
          hideLabel
          className="mb-3"
          value={current.id}
          options={blocks.map((b) => ({ value: b.id, label: b.label }))}
          onChange={setActive}
        />
      )}
      <div className="stage max-h-[26rem] overflow-auto rounded-control border border-stage-rule">
        <pre
          tabIndex={0}
          aria-label={`${current.label} output`}
          className="m-0 p-4 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap break-words text-stage-text"
        >
          <code>{current.code}</code>
        </pre>
      </div>
    </section>
  );
}

/** Small outline button used for exports next to the copy button. */
export function ActionButton({ onClick, icon, children, disabled }: { onClick: () => void; icon?: ReactNode; children: ReactNode; disabled?: boolean }) {
  return (
    <Button variant="outline" size="sm" className="h-10" onClick={onClick} icon={icon} disabled={disabled}>
      {children}
    </Button>
  );
}

/** Polite live region for async status text. */
export function LiveStatus({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="text-sm text-graphite">
      {children}
    </p>
  );
}
