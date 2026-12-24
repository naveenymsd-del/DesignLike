"use client";

import { IconLock, IconPlay, IconReset } from "@/components/icons";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { motionPacks } from "@/content/motion/packs";
import { motionPresets } from "@/content/motion/presets";
import type { MotionPreset, PackId } from "@/content/motion/types";
import { Slider } from "@/tools/_kit/kit";
import { CopyButton } from "@/components/ui/copy-button";
import { TierChip } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { formatPrice, cn } from "@/lib/utils";
import { compilePreset, defaultSettings, SETTING_LIMITS, type MotionSettings } from "./compile";
import { bindScroll, demoInteraction, demoScroll, playPreset, setInteractionState, type PlayHandle } from "./player";
import { Specimen } from "./specimens";
import { SpringGraph } from "./spring-graph";
import { motionCodeAction, type MotionCodeResult } from "./actions";
import { recordCopyAction } from "@/features/entitlements/actions";
import { SignInGate } from "@/features/entitlements/sign-in-gate";

/* ------------------------------------------------------------ helpers */

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const m = window.matchMedia(reducedQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
}

/** "All packs" order: one preset from each pack in turn, so neighbouring cards never share a scene. */
const interleaved: MotionPreset[] = Array.from({ length: 6 }, (_, i) => motionPacks.map((pk) => motionPresets.filter((p) => p.pack === pk.id)[i])).flat().filter(Boolean);

const packById = Object.fromEntries(motionPacks.map((p) => [p.id, p]));
const usesSpring = (p: MotionPreset) => p.kind === "interaction" || p.timing.kind === "spring";
const hasItems = (p: MotionPreset) => p.tracks.some((t) => t.target === "item") && p.kind === "play";

/**
 * Drives one specimen: replays "play" presets, wires pointer states for
 * interaction presets and binds scroll presets. Returns a replay() function.
 */
function useSpecimenDriver(preset: MotionPreset, settings: MotionSettings, reduced: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<PlayHandle | null>(null);
  const compiled = useMemo(() => compilePreset(preset, settings), [preset, settings]);

  const replay = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    handle.current?.cancel();
    if (preset.kind === "play") handle.current = playPreset(root, compiled, { reduced });
    else if (preset.kind === "interaction") handle.current = demoInteraction(root, compiled, reduced);
    else if (!reduced) handle.current = demoScroll(root);
  }, [compiled, preset.kind, reduced]);

  // Scroll presets stay bound while mounted; reduced motion leaves the finished layout.
  useEffect(() => {
    const root = ref.current;
    if (!root || preset.kind !== "scroll") return;
    return bindScroll(root, compiled, reduced);
  }, [compiled, preset.kind, reduced]);

  // Reduced motion: show every "play" preset in its end state.
  useEffect(() => {
    const root = ref.current;
    if (!root || preset.kind !== "play" || !reduced) return;
    const h = playPreset(root, compiled, { reduced: true });
    return () => h.cancel();
  }, [compiled, preset.kind, reduced]);

  useEffect(() => () => handle.current?.cancel(), []);

  const pointer = {
    onPointerEnter: () => (preset.kind === "interaction" ? ref.current && setInteractionState(ref.current, compiled, "hover", reduced) : replay()),
    onPointerLeave: () => preset.kind === "interaction" && ref.current && setInteractionState(ref.current, compiled, "rest", reduced),
    onPointerDown: () => preset.kind === "interaction" && ref.current && setInteractionState(ref.current, compiled, "press", reduced),
    onPointerUp: () => preset.kind === "interaction" && ref.current && setInteractionState(ref.current, compiled, "hover", reduced),
  };
  return { ref, replay, pointer, compiled };
}

/* --------------------------------------------------------------- card */

function PresetCard({ preset, selected, onSelect, reduced }: { preset: MotionPreset; selected: boolean; onSelect: () => void; reduced: boolean }) {
  const settings = useMemo(() => defaultSettings(preset), [preset]);
  const { ref, replay, pointer } = useSpecimenDriver(preset, settings, reduced);
  const pack = packById[preset.pack];
  return (
    <li>
      <button
        type="button"
        onClick={() => {
          onSelect();
          replay();
        }}
        onFocus={() => preset.kind !== "interaction" && replay()}
        aria-pressed={selected}
        className={cn(
          "group flex w-full flex-col gap-3 rounded-[10px] text-left outline-offset-4",
          selected && "[&_.dl-card-frame]:ring-2 [&_.dl-card-frame]:ring-cobalt [&_.dl-card-frame]:ring-offset-2",
        )}
      >
        <div ref={ref} {...pointer} className="dl-card-frame relative overflow-hidden rounded-[8px] shadow-lift-0 transition-shadow duration-300 group-hover:shadow-lift-1">
          <Specimen pack={preset.pack} maskItems={preset.maskItems} />
        </div>
        <span className="flex items-start justify-between gap-3 px-0.5">
          <span className="flex min-w-0 flex-col">
            <span className="text-[1.05rem] font-medium tracking-[-0.01em] text-ink">{preset.name}</span>
            <span className="text-sm text-graphite">{pack.kind}, {pack.name}</span>
          </span>
          <TierChip premium={pack.tier === "premium"} className="mt-0.5 shrink-0" />
        </span>
      </button>
    </li>
  );
}

/* -------------------------------------------------------------- stage */

type Tab = "css" | "waapi" | "react";
const TABS: Array<{ id: Tab; label: string; file: string }> = [
  { id: "css", label: "CSS", file: "motion.css" },
  { id: "waapi", label: "WAAPI", file: "motion.js" },
  { id: "react", label: "React hook", file: "use-motion.tsx" },
];

function DetailPanel({ preset, reduced }: { preset: MotionPreset; reduced: boolean }) {
  const pack = packById[preset.pack];
  const [settings, setSettings] = useState<MotionSettings>(() => defaultSettings(preset));
  const { ref, replay, pointer, compiled } = useSpecimenDriver(preset, settings, reduced);
  const [tab, setTab] = useState<Tab>("css");
  const [result, setResult] = useState<MotionCodeResult | null>(null);
  const [pending, start] = useTransition();

  // Replay whenever the motion changes, debounced so slider drags don't stutter.
  const first = useRef(true);
  useEffect(() => {
    const t = window.setTimeout(() => replay(), first.current ? 60 : 280);
    first.current = false;
    return () => window.clearTimeout(t);
  }, [replay]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      start(async () => {
        const r = await motionCodeAction({ presetId: preset.id, settings });
        setResult(r);
      });
    }, 250);
    return () => window.clearTimeout(t);
  }, [preset.id, settings]);

  const set = <K extends keyof MotionSettings>(k: K, v: MotionSettings[K]) => setSettings((s) => ({ ...s, [k]: v }));
  const setSpring = (k: "stiffness" | "damping" | "mass", v: number) => setSettings((s) => ({ ...s, spring: { ...s.spring, [k]: v } }));
  const duration = compiled.tracks[0]?.duration ?? compiled.transition.duration;
  const code = result?.status === "ok" ? result.code[tab] : "";
  const premium = pack.tier === "premium";

  return (
    <section aria-labelledby="lab-detail-title" className="flex flex-col gap-5 rounded-panel border border-rule-soft bg-sheet p-4 shadow-lift-1 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-graphite">
            {pack.kind}, from {pack.name}
          </p>
          <h2 id="lab-detail-title" className="font-display text-[1.9rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink">
            {preset.name}
          </h2>
        </div>
        <TierChip premium={premium} price={premium ? formatPrice(pack.price) : undefined} />
      </header>
      <p className="-mt-2 text-[0.95rem] leading-relaxed text-ink-2">{preset.description}</p>

      <div className="relative overflow-hidden rounded-[8px] shadow-lift-0">
        <div ref={ref} {...pointer} data-stage>
          <Specimen pack={preset.pack} maskItems={preset.maskItems} interactive />
        </div>
        <p className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-black/35 px-2.5 py-1 text-xs text-white backdrop-blur-sm">
          {reduced ? (preset.restore ? "Reduced motion is on: exits remove the element at once" : "Reduced motion is on: showing the end state") : pack.hint}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={replay} className={buttonClass("primary", "sm")} disabled={reduced && preset.kind !== "scroll"}>
          <IconPlay aria-hidden className="size-3.5" /> {preset.kind === "scroll" ? "Scroll the page" : preset.kind === "interaction" ? "Demo hover and press" : "Replay"}
        </button>
        <button type="button" onClick={() => setSettings(defaultSettings(preset))} className={buttonClass("ghost", "sm")}>
          <IconReset aria-hidden className="size-3.5" /> Reset settings
        </button>
        <span className="ml-auto text-sm tabular-nums text-graphite" aria-live="polite">
          {preset.kind === "scroll" ? `range ${settings.rangeStart}% to ${settings.rangeEnd}%` : `${duration} ms`}
        </span>
      </div>

      {usesSpring(preset) && (
        <div className="flex flex-col gap-3">
          <div className="rounded-[10px] border border-rule-soft bg-mat p-2">
            <SpringGraph spring={settings.spring} onChange={(s) => set("spring", s)} label={`Spring curve for ${preset.name}`} />
          </div>
          <p className="text-xs text-graphite">Drag the peak sideways for speed and up or down for bounce, or focus it and use the arrow keys.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Slider label="Stiffness" value={settings.spring.stiffness} min={10} max={1000} step={5} onChange={(v) => setSpring("stiffness", v)} />
            <Slider label="Damping" value={settings.spring.damping} min={1} max={100} step={0.5} onChange={(v) => setSpring("damping", v)} />
            <Slider label="Mass" value={settings.spring.mass} min={0.2} max={5} step={0.1} onChange={(v) => setSpring("mass", v)} />
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {preset.kind === "play" && preset.timing.kind === "curve" && (
          <Slider label="Duration" unit="ms" value={settings.duration} min={SETTING_LIMITS.duration.min} max={SETTING_LIMITS.duration.max} step={10} onChange={(v) => set("duration", v)} />
        )}
        {preset.kind === "play" && <Slider label="Delay" unit="ms" value={settings.delay} min={0} max={SETTING_LIMITS.delay.max} step={10} onChange={(v) => set("delay", v)} />}
        {hasItems(preset) && <Slider label="Stagger" unit="ms" value={settings.stagger} min={0} max={SETTING_LIMITS.stagger.max} step={2} onChange={(v) => set("stagger", v)} />}
        {preset.kind === "scroll" && (
          <>
            <Slider label="Range start" unit="%" value={settings.rangeStart} min={0} max={Math.max(0, settings.rangeEnd - 1)} step={1} onChange={(v) => set("rangeStart", v)} />
            <Slider label="Range end" unit="%" value={settings.rangeEnd} min={settings.rangeStart + 1} max={100} step={1} onChange={(v) => set("rangeEnd", v)} />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="tablist" aria-label="Export format" className="inline-flex rounded-full bg-sheet-2 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`lab-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="lab-code"
                onClick={() => setTab(t.id)}
                className={cn("h-8 rounded-full px-3.5 text-sm transition-colors", tab === t.id ? "bg-sheet text-ink shadow-lift-0" : "text-graphite hover:text-ink")}
              >
                {t.label}
              </button>
            ))}
          </div>
          {result?.status === "ok" && <CopyButton text={code} label={`Copy ${TABS.find((t) => t.id === tab)?.label}`} copiedMessage={`${preset.name} ${TABS.find((t) => t.id === tab)?.label} copied`} onCopied={() => void recordCopyAction(pack.resourceSlug, "copy_code")} />}
        </div>
        <div id="lab-code" role="tabpanel" aria-labelledby={`lab-tab-${tab}`} aria-busy={pending} className="relative">
          {result?.status === "locked" && result.accountGate ? (
            <SignInGate reason={result.accountGate} next="/animations" className="p-5" />
          ) : result?.status === "locked" ? (
            <div className="flex flex-col items-start gap-3 rounded-[10px] border border-rule bg-sheet-2 p-5">
              <p className="flex items-center gap-2 font-medium text-ink">
                <IconLock aria-hidden className="size-4" /> The {pack.name} pack is premium
              </p>
              <p className="text-sm leading-relaxed text-ink-2">
                The live preview and controls are open to everyone. Buy the pack once to copy the CSS, WAAPI and React code for all six presets at any setting.
                {!result.signedIn && " Already bought it? Sign in to unlock."}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/checkout/${pack.resourceSlug}`} className={buttonClass("primary", "sm")}>
                  Buy {pack.name} for {formatPrice(pack.price)}
                </Link>
                <Link href={`/resources/${pack.resourceSlug}`} className={buttonClass("outline", "sm")}>
                  See what&apos;s in the pack
                </Link>
              </div>
            </div>
          ) : result?.status === "error" ? (
            <p className="rounded-[10px] bg-danger-wash p-4 text-sm text-danger">The code couldn&apos;t be generated. Reset the settings and try again.</p>
          ) : (
            <pre className={cn("max-h-[420px] overflow-auto rounded-[10px] bg-[#16161A] p-4 font-mono text-[0.78rem] leading-relaxed text-[#E9E7E1] transition-opacity", (pending || !result) && "opacity-60")}>
              <code>{code || "Generating code…"}</code>
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- lab */

export function MotionLab() {
  const reduced = useReducedMotion();
  const [pack, setPack] = useState<PackId | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(motionPresets[0].id);
  const detailRef = useRef<HTMLDivElement>(null);

  // Deep links: /animations?pack=inkset&preset=rise-by-letter
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("pack");
    const id = q.get("preset");
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the URL after hydration */
    if (p && motionPacks.some((m) => m.id === p)) setPack(p as PackId);
    if (id && motionPresets.some((m) => m.id === id)) setSelectedId(id);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const syncUrl = (nextPack: PackId | "all", id: string) => {
    const q = new URLSearchParams();
    if (nextPack !== "all") q.set("pack", nextPack);
    q.set("preset", id);
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}`);
  };

  const visible = pack === "all" ? interleaved : motionPresets.filter((p) => p.pack === pack);
  const selected = motionPresets.find((p) => p.id === selectedId) ?? motionPresets[0];

  const choosePack = (id: PackId | "all") => {
    setPack(id);
    const first = id === "all" ? selected : (motionPresets.find((p) => p.pack === id) ?? selected);
    if (id !== "all") setSelectedId(first.id);
    syncUrl(id, first.id);
  };

  const select = (id: string) => {
    setSelectedId(id);
    syncUrl(pack, id);
    if (window.matchMedia("(max-width: 1279px)").matches) detailRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Filter by pack" className="flex flex-wrap gap-2">
        {[{ id: "all" as const, name: "All packs", count: motionPresets.length }, ...motionPacks.map((p) => ({ id: p.id, name: p.name, count: 6 }))].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={pack === f.id}
            onClick={() => choosePack(f.id)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors",
              pack === f.id ? "border-cobalt bg-cobalt-wash text-cobalt-ink" : "border-rule bg-sheet text-ink-2 hover:border-ink hover:text-ink",
            )}
          >
            {f.id !== "all" && <span aria-hidden className="size-2.5 rounded-full" style={{ background: packById[f.id].palette[1] }} />}
            {f.name}
            <span className="tabular-nums text-graphite">{f.count}</span>
          </button>
        ))}
      </div>
      {pack !== "all" && (
        <p className="-mt-2 max-w-3xl text-[0.95rem] leading-relaxed text-ink-2">
          <span className="font-medium text-ink">{packById[pack].kind}.</span> {packById[pack].concept} {packById[pack].summary}{" "}
          <Link href={`/resources/${packById[pack].resourceSlug}`} className="text-cobalt underline-offset-4 hover:underline">
            Pack details and licence
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(420px,520px)] xl:items-start">
        <ul className="order-2 grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 xl:order-1">
          {visible.map((p) => (
            <PresetCard key={p.id} preset={p} selected={p.id === selected.id} onSelect={() => select(p.id)} reduced={reduced} />
          ))}
        </ul>
        <div ref={detailRef} className="order-1 min-w-0 scroll-mt-24 xl:sticky xl:top-20 xl:order-2 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto xl:rounded-panel">
          <DetailPanel key={selected.id} preset={selected} reduced={reduced} />
        </div>
      </div>
    </div>
  );
}
