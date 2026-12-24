"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { PreviewProps } from "@/library/preview-registry";
import { rootEl, runJs, toHtml, type OptValue, type Piece } from "../_kit";

type RunFn = (root: HTMLElement, o: Record<string, OptValue>) => () => void;

declare global {
  interface Window {
    __dlSections?: Record<string, { src: string; fn: RunFn }>;
  }
}

/**
 * Loads a piece's behaviour by executing the very same source that ships in the
 * HTML download (an inline script, allowed by the site's CSP), then caches it.
 */
function runner(piece: Piece): RunFn | null {
  const src = runJs(piece);
  const reg = (window.__dlSections ??= {});
  const hit = reg[piece.key];
  if (hit && hit.src === src) return hit.fn;
  const s = document.createElement("script");
  s.textContent = `window.__dlSections[${JSON.stringify(piece.key)}] = { src: null, fn: (${src}) };`;
  document.head.appendChild(s);
  s.remove();
  const next = reg[piece.key];
  if (!next) return null;
  next.src = src;
  return next.fn;
}

/**
 * Renders a section piece. Stage: the section fills the stage and scrolls when
 * taller. Card: the section is laid out at desktop width and scaled into the
 * thumbnail, so it reads like a moving screenshot of a real page.
 */
export function PiecePreview({ piece, values, mode }: PreviewProps & { piece: Piece }) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const live = useRef<Record<string, OptValue>>({});
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  const markup = useMemo(() => `<style>${piece.css}</style>${toHtml(rootEl(piece, values, false))}`, [piece, values]);
  const vars = useMemo(() => piece.vars(values), [piece, values]);
  const opts = useMemo(() => piece.opts(values), [piece, values]);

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
    Object.assign(live.current, piece.opts(values), { demo: mode === "card" });
    const stop = run(el, live.current);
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
      <div
        ref={host}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain"
        style={{ "--dl-fill": "100%", colorScheme: "normal" } as CSSProperties}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    );
  }

  const W = piece.card.width;
  const s = box ? box.w / W : 0;
  return (
    <div ref={frame} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        ref={host}
        inert
        className="absolute left-0 top-0 origin-top-left"
        style={
          {
            width: W,
            height: box && s ? box.h / s + (piece.card.offsetY ?? 0) : 0,
            transform: `scale(${s}) translateY(${-(piece.card.offsetY ?? 0)}px)`,
            visibility: box ? "visible" : "hidden",
            "--dl-fill": "100%",
          } as CSSProperties
        }
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </div>
  );
}
