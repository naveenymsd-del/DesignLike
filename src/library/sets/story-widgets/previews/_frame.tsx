"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { PreviewProps } from "@/library/preview-registry";
import { cssText, rootEl, runJs, toHtml, type OptValue, type Piece } from "../_kit";

type Emit = (name: string, detail: unknown) => unknown;
type RunFn = (root: HTMLElement, o: Record<string, OptValue>, emit: Emit) => () => void;

declare global {
  interface Window {
    __dlStoryWidgets?: Record<string, { src: string | null; fn: RunFn }>;
  }
}

/**
 * Loads a widget's behaviour by executing the very same source that ships in the
 * HTML download (an inline script, allowed by the site's CSP), then caches it.
 */
function runner(piece: Piece): RunFn | null {
  const src = runJs(piece);
  const reg = (window.__dlStoryWidgets ??= {});
  const hit = reg[piece.key];
  if (hit && hit.src === src) return hit.fn;
  const s = document.createElement("script");
  s.textContent = `window.__dlStoryWidgets[${JSON.stringify(piece.key)}] = { src: null, fn: (${src}) };`;
  document.head.appendChild(s);
  s.remove();
  const next = reg[piece.key];
  if (!next) return null;
  next.src = src;
  return next.fn;
}

interface FrameProps extends PreviewProps {
  piece: Piece;
  /** Receives the widget's emit() calls (stage only). */
  onEmit?: Emit;
  /** Extra preview-only overlay (stage only), e.g. a "demo" note. */
  overlay?: ReactNode;
}

/**
 * Stage: the widget fills the stage. Card: the widget is laid out at its design
 * size and scaled to cover the thumbnail, with the self-running demo switched on.
 */
export function WidgetPreview({ piece, values, mode, onEmit, overlay }: FrameProps) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const live = useRef<Record<string, OptValue>>({});
  const emitRef = useRef<Emit | undefined>(onEmit);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  const markup = useMemo(() => `<style>${cssText(piece)}</style>${toHtml(rootEl(piece, values, false))}`, [piece, values]);
  const vars = useMemo(() => piece.vars(values), [piece, values]);
  const opts = useMemo(() => piece.opts(values), [piece, values]);

  useEffect(() => {
    emitRef.current = onEmit;
  }, [onEmit]);

  // Options are read live by the behaviour, so sliders update without restarting it.
  useEffect(() => {
    Object.assign(live.current, opts, { demo: mode === "card" });
  }, [opts, mode]);

  useEffect(() => {
    const el = host.current?.querySelector<HTMLElement>(`.${piece.root}`);
    if (!el) return;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  }, [markup, vars, piece.root]);

  useEffect(() => {
    const el = host.current?.querySelector<HTMLElement>(`.${piece.root}`);
    const run = el ? runner(piece) : null;
    if (!el || !run) return;
    for (const [k, v] of Object.entries(piece.vars(values))) el.style.setProperty(k, v);
    Object.assign(live.current, piece.opts(values), { demo: mode === "card" });
    const stop = run(el, live.current, (name, detail) => emitRef.current?.(name, detail));
    return () => stop();
    // Re-run only when the markup itself changes; other values are read live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markup, piece, mode]);

  useEffect(() => {
    if (mode !== "card") return;
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  if (mode === "stage") {
    return (
      <div className="absolute inset-0">
        <div
          ref={host}
          className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain"
          style={{ "--dl-fill": "100%", colorScheme: "normal" } as CSSProperties}
          dangerouslySetInnerHTML={{ __html: markup }}
        />
        <p
          className="pointer-events-none absolute bottom-3 left-4 m-0 max-w-[70%] rounded-md bg-black/45 px-2 py-1 text-xs text-white/85 backdrop-blur-sm"
          aria-hidden
        >
          {piece.hint}
        </p>
        {overlay}
      </div>
    );
  }

  const { width: W, height: H } = piece.card;
  // Before the first measurement, assume a standard 400x250 card so the poster frame shows at once.
  const b = box ?? { w: 400, h: 250 };
  const s = Math.max(b.w / W, b.h / H);
  return (
    <div ref={frame} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        ref={host}
        inert
        className="absolute left-1/2 top-1/2"
        style={
          {
            width: W,
            height: H,
            transform: `translate(-50%, -50%) scale(${s})`,
            "--dl-fill": "100%",
          } as CSSProperties
        }
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </div>
  );
}
