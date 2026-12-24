"use client";

import { IconCode, IconCollapse, IconExpand, IconEye, IconLock, IconReset } from "@/components/icons";
import { useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import type { ControlDef, ControlValues, GeneratedCode } from "@/types/catalog";
import { LivePreview } from "@/library/live-preview";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonClass } from "@/components/ui/button";
import { generateCodeAction } from "./actions";
import { recordCopyAction } from "@/features/entitlements/actions";
import { SignInGate, type AccountGateReason } from "@/features/entitlements/sign-in-gate";
import { cn } from "@/lib/utils";
import type { PosterSpec } from "@/library/poster-palette";

type Tab = "react" | "css" | "html" | "install";
type View = "preview" | "code";

export function Playground({
  slug,
  title,
  libraryKey,
  controls,
  defaults,
  initialCode,
  install,
  locked,
  accountGate,
  buyHref,
  poster,
  hint,
}: {
  slug: string;
  title: string;
  libraryKey: string;
  controls: ControlDef[];
  defaults: ControlValues;
  initialCode: GeneratedCode | null;
  install: string;
  locked: boolean;
  /** Set when a FREE piece is locked because the visitor must sign in or confirm their email. */
  accountGate?: AccountGateReason;
  buyHref: string;
  poster?: PosterSpec;
  /** One line telling the visitor what to do with the piece, shown bottom-left of the stage. */
  hint?: string;
}) {
  const [values, setValues] = useState<ControlValues>(defaults);
  const [code, setCode] = useState<GeneratedCode | null>(initialCode);
  const [tab, setTab] = useState<Tab>("react");
  const [view, setView] = useState<View>("preview");
  const [pending, start] = useTransition();
  const [stale, setStale] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const baseId = useId();

  // Full screen: the Fullscreen API on the stage frame, or a fixed overlay where the API isn't available.
  const frameRef = useRef<HTMLDivElement>(null);
  const [nativeFull, setNativeFull] = useState(false);
  const [overlayFull, setOverlayFull] = useState(false);
  const isFull = nativeFull || overlayFull;

  useEffect(() => {
    const onChange = () => setNativeFull(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!overlayFull) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOverlayFull(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [overlayFull]);

  const toggleFull = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (overlayFull) {
      setOverlayFull(false);
      return;
    }
    const el = frameRef.current;
    if (el && typeof el.requestFullscreen === "function" && document.fullscreenEnabled) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // fall through to the overlay
      }
    }
    setOverlayFull(true);
  }, [overlayFull]);

  function update(name: string, v: string | number | boolean) {
    const next = { ...values, [name]: v };
    setValues(next);
    if (locked) return;
    setStale(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      start(async () => {
        const res = await generateCodeAction(slug, next);
        if (res.status === "ok") setCode(res.code);
        setStale(false);
      });
    }, 220);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function reset() {
    setValues(defaults);
    setCode(initialCode);
    setStale(false);
  }

  const tabs: { id: Tab; label: string; text?: string }[] = [
    { id: "react", label: "React", text: code?.react },
    ...(code?.css ? [{ id: "css" as const, label: "CSS", text: code.css }] : []),
    ...(code?.html ? [{ id: "html" as const, label: "HTML", text: code.html }] : []),
    { id: "install", label: "Install", text: install },
  ];
  const current = tabs.find((t) => t.id === tab) ?? tabs[0];
  const views: { id: View; label: string; Icon: typeof IconEye }[] = [
    { id: "preview", label: "Preview", Icon: IconEye },
    { id: "code", label: "Code", Icon: IconCode },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div
        ref={frameRef}
        className={cn("studio-sweep flex min-w-0 flex-col gap-3 rounded-[20px] p-3 sm:p-4 lg:p-5", isFull && "h-full w-full rounded-none", overlayFull && "fixed inset-0 z-[80]")}
        role={overlayFull ? "dialog" : undefined}
        aria-modal={overlayFull || undefined}
        aria-label={overlayFull ? `${title} in full screen` : undefined}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="tablist" aria-label="View" className="inline-flex rounded-full bg-white/70 p-1 shadow-[0_0_0_1px_rgb(22_22_26/0.06)] backdrop-blur">
            {views.map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                type="button"
                id={`${baseId}-view-${id}`}
                aria-selected={view === id}
                aria-controls={`${baseId}-viewpanel-${id}`}
                onClick={() => setView(id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm lowercase transition-colors",
                  view === id ? "bg-ink text-white" : "text-graphite hover:text-ink",
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={reset} className={buttonClass("ghost", "sm", "bg-white/70 font-normal shadow-[0_0_0_1px_rgb(22_22_26/0.06)] hover:bg-white")}>
              <IconReset aria-hidden className="size-3.5" /> reset
            </button>
            <button type="button" onClick={toggleFull} className={buttonClass("ghost", "sm", "bg-white/70 font-normal shadow-[0_0_0_1px_rgb(22_22_26/0.06)] hover:bg-white")} aria-pressed={isFull}>
              {isFull ? <IconCollapse aria-hidden className="size-3.5" /> : <IconExpand aria-hidden className="size-3.5" />}
              {isFull ? "exit full screen" : "full screen"}
            </button>
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-viewpanel-preview`}
          aria-labelledby={`${baseId}-view-preview`}
          hidden={view !== "preview"}
          className={cn("relative overflow-hidden rounded-[12px] shadow-[0_40px_80px_-40px_rgb(22_22_26/0.5),0_0_0_1px_rgb(22_22_26/0.06)]", isFull && "min-h-0 flex-1")}
        >
          <LivePreview
            libraryKey={libraryKey}
            values={values}
            poster={poster}
            mode="stage"
            label={`Live preview of ${title} with your current settings`}
            className={cn(isFull ? "h-full min-h-0" : "aspect-[16/9] lg:min-h-[300px]")}
          />
          {isFull && <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-stage-muted">Press Esc to exit</p>}
        </div>
        {hint && view === "preview" && !isFull && <p className="px-1 text-[0.8125rem] text-graphite">{hint}</p>}

        <div
          role="tabpanel"
          id={`${baseId}-viewpanel-code`}
          aria-labelledby={`${baseId}-view-code`}
          hidden={view !== "code"}
          className={cn("stage flex flex-col overflow-hidden rounded-[12px] shadow-[0_40px_80px_-40px_rgb(22_22_26/0.5)] lg:min-h-[300px]", isFull ? "min-h-0 flex-1" : "aspect-[16/9]")}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stage-rule px-3 py-2">
            <div role="tablist" aria-label="Code format" className="flex gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  id={`${baseId}-tab-${t.id}`}
                  aria-selected={current.id === t.id}
                  aria-controls={`${baseId}-panel`}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm",
                    current.id === t.id ? "bg-white/12 text-stage-text" : "text-stage-muted hover:text-stage-text",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {!locked && current.text && (
              <CopyButton
                text={current.text}
                variant="stage"
                label={current.id === "install" ? "Copy install steps" : `Copy ${current.label}`}
                copiedMessage={current.id === "install" ? "Install steps copied" : `${current.label} code copied with your settings`}
                onCopied={current.id === "install" ? undefined : () => void recordCopyAction(slug, "copy_code")}
              />
            )}
          </div>
          <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${current.id}`} aria-busy={pending || stale} className="min-h-0 flex-1 overflow-auto">
            {locked && current.id !== "install" && accountGate ? (
              <div className="flex h-full items-center p-6">
                <SignInGate reason={accountGate} next={`/resources/${slug}`} tone="stage" className="max-w-lg" />
              </div>
            ) : locked && current.id !== "install" ? (
              <div className="flex h-full flex-col items-start justify-center gap-3 p-8">
                <span className="grid size-10 place-items-center rounded-full bg-white/10">
                  <IconLock aria-hidden className="size-4 text-stage-text" />
                </span>
                <p className="max-w-md text-sm text-stage-muted">
                  The source for {title} unlocks after purchase. You can still try every setting in the preview.
                </p>
                <Link href={buyHref} className={buttonClass("primary", "sm")}>
                  buy to unlock the code
                </Link>
              </div>
            ) : (
              <pre className={cn("code-surface p-4 font-mono text-[0.8rem] leading-relaxed text-stage-text transition-opacity", (pending || stale) && "opacity-60")}>
                <code>{current.text}</code>
              </pre>
            )}
          </div>
        </div>
      </div>

      <section aria-labelledby={`${baseId}-settings`} className="rounded-[20px] border border-rule bg-mat p-6 xl:self-start">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 id={`${baseId}-settings`} className="font-sans text-base font-medium lowercase tracking-normal">
            settings
          </h3>
          <p className="text-xs text-graphite">{locked ? (accountGate ? "Preview only until you sign in." : "Preview only until purchase.") : "Copied code carries your values."}</p>
        </div>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-1">
          {controls.map((c) => (
            <ControlInput key={c.name} control={c} value={values[c.name]} onChange={(v) => update(c.name, v)} idPrefix={baseId} />
          ))}
        </div>
      </section>
    </div>
  );
}

const fieldClass = "h-10 rounded-full border border-rule bg-mat px-3.5 text-sm text-ink hover:border-graphite focus-visible:border-cobalt";

function ControlInput({
  control: c,
  value,
  onChange,
  idPrefix,
}: {
  control: ControlDef;
  value: string | number | boolean | undefined;
  onChange: (v: string | number | boolean) => void;
  idPrefix: string;
}) {
  // Namespaced so a control name like "panel" can never collide with the tab panel id.
  const id = `${idPrefix}-control-${c.name}`;
  const label = (
    <label htmlFor={id} className="text-sm font-medium text-ink-2">
      {c.label}
    </label>
  );
  switch (c.type) {
    case "range":
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            {label}
            <output htmlFor={id} className="rounded-full bg-mat px-2 py-0.5 text-xs tabular-nums text-ink">
              {String(value)}
              {c.unit ?? ""}
            </output>
          </div>
          <input
            id={id}
            type="range"
            min={c.min}
            max={c.max}
            step={c.step}
            value={Number(value)}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-6 w-full accent-[var(--ink)]"
          />
        </div>
      );
    case "color":
      return (
        <div className="flex items-center justify-between gap-3">
          {label}
          <span className="flex items-center gap-2">
            <span className="text-xs tabular-nums text-graphite">{String(value)}</span>
            <input id={id} type="color" value={String(value)} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded-md border border-rule bg-mat" />
          </span>
        </div>
      );
    case "select":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <select id={id} value={String(value)} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
            {c.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );
    case "text":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <input id={id} type="text" value={String(value)} maxLength={c.maxLength ?? 120} onChange={(e) => onChange(e.target.value)} className={fieldClass} />
        </div>
      );
    case "toggle":
      return (
        <div className="flex items-center justify-between gap-3">
          {label}
          <input id={id} type="checkbox" role="switch" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[var(--ink)]" />
        </div>
      );
  }
}
