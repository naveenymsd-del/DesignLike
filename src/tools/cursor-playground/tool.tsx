"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "../_kit/browser";
import { ColorField, ControlGroup, ControlsPanel, OutputPanel, PresetRow, PreviewFrame, Segmented, Slider, Toggle, ToolWorkspace } from "../_kit/kit";
import {
  CURSOR_PRESETS,
  DEFAULT_CURSOR,
  cursorSnippet,
  magneticOffset,
  smoothingFactor,
  spotlightBackground,
  type CursorEffect,
  type CursorState,
} from "./generate";

const EFFECTS: ReadonlyArray<{ value: CursorEffect; label: string }> = [
  { value: "trail", label: "Trailing dot" },
  { value: "ring", label: "Ring follower" },
  { value: "spotlight", label: "Spotlight" },
  { value: "magnetic", label: "Magnetic" },
];

interface Pt {
  x: number;
  y: number;
}

interface Sim {
  target: Pt;
  pts: Pt[];
  magnet: Pt;
  magnetGoal: Pt;
  raf: number;
  last: number;
}

function CursorDemo({ s, reduced }: { s: CursorState; reduced: boolean }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<Array<HTMLSpanElement | null>>([]);
  const spotRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLButtonElement>(null);
  const sim = useRef<Sim>({ target: { x: 0, y: 0 }, pts: [], magnet: { x: 0, y: 0 }, magnetGoal: { x: 0, y: 0 }, raf: 0, last: 0 });
  const cfg = useRef({ s, reduced });
  const [active, setActive] = useState(false);

  const trailCount = reduced ? 1 : s.trailLength;
  const pointCount = s.effect === "trail" ? trailCount : s.effect === "ring" ? 2 : 1;

  const apply = () => {
    const { s: c } = cfg.current;
    const st = sim.current;
    if (c.effect === "trail" || c.effect === "ring") {
      st.pts.forEach((p, i) => {
        const el = nodes.current[i];
        if (el) el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      });
    } else if (c.effect === "spotlight") {
      const p = st.pts[0];
      if (spotRef.current && p) spotRef.current.style.background = spotlightBackground(p.x, p.y, c.spotlightRadius, c.color, c.dim);
    } else if (magnetRef.current) {
      magnetRef.current.style.transform = `translate(${st.magnet.x}px, ${st.magnet.y}px)`;
    }
  };

  const tick = (t: number) => {
    const st = sim.current;
    const { s: c, reduced: rm } = cfg.current;
    const dt = Math.min(0.1, (t - st.last) / 1000);
    st.last = t;
    const k = rm ? 1 : smoothingFactor(c.smoothing, dt);
    let moving = false;
    const follow = (p: Pt, lead: Pt, f: number) => {
      p.x += (lead.x - p.x) * f;
      p.y += (lead.y - p.y) * f;
      if (Math.abs(lead.x - p.x) + Math.abs(lead.y - p.y) > 0.1) moving = true;
    };
    if (c.effect === "trail") st.pts.forEach((p, i) => follow(p, i === 0 ? st.target : st.pts[i - 1], k));
    else if (c.effect === "ring") {
      st.pts[0].x = st.target.x;
      st.pts[0].y = st.target.y;
      follow(st.pts[1], st.target, k);
    } else if (c.effect === "spotlight") follow(st.pts[0], st.target, k);
    else follow(st.magnet, st.magnetGoal, k);
    apply();
    st.raf = moving ? requestAnimationFrame(tick) : 0;
  };

  const start = () => {
    const st = sim.current;
    if (!st.raf) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  };

  // Keep config fresh for the rAF loop, size the point list, and repaint a still frame.
  useEffect(() => {
    cfg.current = { s, reduced };
    const st = sim.current;
    if (st.pts.length !== pointCount) {
      const area = areaRef.current;
      const seed = st.pts[0] ?? (area ? { x: area.clientWidth / 2, y: area.clientHeight / 2 } : { x: 0, y: 0 });
      st.pts = Array.from({ length: pointCount }, () => ({ ...seed }));
    }
    apply();
  });

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const st = sim.current;
    st.target = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (s.effect === "magnetic" && magnetRef.current) {
      const b = magnetRef.current.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2 - st.magnet.x);
      const dy = e.clientY - (b.top + b.height / 2 - st.magnet.y);
      st.magnetGoal = magneticOffset(dx, dy, s.magnetRadius + Math.max(b.width, b.height) / 2, s.strength);
    }
    if (!active) setActive(true);
    start();
  };

  const onLeave = () => {
    setActive(false);
    sim.current.magnetGoal = { x: 0, y: 0 };
    start();
  };

  const hide = s.hideCursor && (s.effect === "trail" || s.effect === "ring");
  const dotBase = "pointer-events-none absolute left-0 top-0 rounded-full transition-opacity duration-200 will-change-transform";

  return (
    <div
      ref={areaRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("mat-grid relative grid min-h-80 place-items-center overflow-hidden p-8 sm:min-h-[26rem]", hide && "cursor-none")}
    >
      <div className="max-w-sm text-center">
        <p className="font-display text-2xl font-semibold text-ink">Move your pointer here</p>
        <p className="mt-2 text-sm text-ink-2">The effect only runs inside this demo area. Your normal cursor returns as soon as you leave it.</p>
        {s.effect === "magnetic" && (
          <button
            ref={magnetRef}
            type="button"
            className="mt-6 inline-flex h-12 items-center rounded-control bg-cobalt px-6 font-medium text-white will-change-transform hover:bg-cobalt-ink"
          >
            Magnetic button
          </button>
        )}
      </div>

      {s.effect === "trail" &&
        Array.from({ length: trailCount }, (_, i) => (
          <span
            key={i}
            aria-hidden
            ref={(el) => {
              nodes.current[i] = el;
            }}
            className={dotBase}
            style={{
              width: s.size,
              height: s.size,
              margin: `-${s.size / 2}px 0 0 -${s.size / 2}px`,
              background: s.color,
              scale: String(1 - (i / trailCount) * 0.7),
              opacity: active ? 1 : 0,
            }}
          />
        ))}

      {s.effect === "ring" && (
        <>
          <span
            aria-hidden
            ref={(el) => {
              nodes.current[0] = el;
            }}
            className={dotBase}
            style={{ width: s.size, height: s.size, margin: `-${s.size / 2}px 0 0 -${s.size / 2}px`, background: s.color, opacity: active ? 1 : 0 }}
          />
          <span
            aria-hidden
            ref={(el) => {
              nodes.current[1] = el;
            }}
            className={dotBase}
            style={{
              width: s.ringSize,
              height: s.ringSize,
              margin: `-${s.ringSize / 2}px 0 0 -${s.ringSize / 2}px`,
              border: `2px solid ${s.color}`,
              opacity: active ? 1 : 0,
            }}
          />
        </>
      )}

      {s.effect === "spotlight" && <div ref={spotRef} aria-hidden className="pointer-events-none absolute inset-0" />}
    </div>
  );
}

export default function CursorPlaygroundTool() {
  const [s, setS] = useState<CursorState>(DEFAULT_CURSOR);
  const reduced = usePrefersReducedMotion();
  const set = <K extends keyof CursorState>(key: K, value: CursorState[K]) => setS((p) => ({ ...p, [key]: value }));
  const snippet = useMemo(() => cursorSnippet(s), [s]);

  return (
    <ToolWorkspace
      preview={
        <div className="flex flex-col gap-2">
          <PreviewFrame label="Cursor effect demo area">
            <CursorDemo s={s} reduced={reduced} />
          </PreviewFrame>
          {reduced && (
            <p role="note" className="px-1 text-sm text-graphite">
              Reduced motion is on: effects follow the pointer instantly, without lag or trails. The copied code does the same for visitors who prefer reduced motion.
            </p>
          )}
        </div>
      }
      controls={
        <ControlsPanel onReset={() => setS(DEFAULT_CURSOR)}>
          <PresetRow presets={CURSOR_PRESETS.map((p) => ({ name: p.name, value: p.value }))} onApply={(v) => setS({ ...DEFAULT_CURSOR, ...v })} />
          <Segmented label="Effect" value={s.effect} options={EFFECTS} onChange={(v) => set("effect", v)} />
          <ControlGroup title="Parameters">
            {s.effect !== "magnetic" && <ColorField label={s.effect === "spotlight" ? "Shade colour" : "Colour"} value={s.color} onChange={(v) => set("color", v)} />}
            {(s.effect === "trail" || s.effect === "ring") && <Slider label="Dot size" value={s.size} min={4} max={40} unit="px" onChange={(v) => set("size", v)} />}
            {s.effect === "trail" && <Slider label="Trail length" value={s.trailLength} min={1} max={20} onChange={(v) => set("trailLength", v)} />}
            {s.effect === "ring" && <Slider label="Ring size" value={s.ringSize} min={16} max={120} unit="px" onChange={(v) => set("ringSize", v)} />}
            {s.effect === "spotlight" && (
              <>
                <Slider label="Radius" value={s.spotlightRadius} min={40} max={400} unit="px" onChange={(v) => set("spotlightRadius", v)} />
                <Slider label="Shade opacity" value={s.dim} min={0.1} max={1} step={0.01} onChange={(v) => set("dim", v)} />
              </>
            )}
            {s.effect === "magnetic" && (
              <>
                <Slider label="Strength" value={s.strength} min={0.05} max={0.8} step={0.01} onChange={(v) => set("strength", v)} />
                <Slider label="Reach" value={s.magnetRadius} min={10} max={200} unit="px" hint="Distance from the button where the pull starts." onChange={(v) => set("magnetRadius", v)} />
              </>
            )}
            <Slider label="Smoothing" value={s.smoothing} min={0} max={0.95} step={0.01} hint="0 follows instantly. Higher values add lag." onChange={(v) => set("smoothing", v)} />
            {(s.effect === "trail" || s.effect === "ring") && <Toggle label="Hide the native cursor in the area" checked={s.hideCursor} onChange={(v) => set("hideCursor", v)} />}
          </ControlGroup>
        </ControlsPanel>
      }
      output={
        <OutputPanel
          blocks={[
            { id: "html", label: "HTML", code: snippet.html },
            { id: "css", label: "CSS", code: snippet.css },
            { id: "js", label: "JS", code: snippet.js },
          ]}
        />
      }
    />
  );
}
