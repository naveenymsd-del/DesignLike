"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ControlDef, ControlValues } from "@/types/catalog";
import { PREVIEW_MEDIA, readOptions } from "../entries/_make";

type Mount<O> = (root: HTMLElement, o: O) => () => void;

export interface TemplatePreviewProps<O> {
  markup: (o: O) => string;
  mount: Mount<O>;
  controls: ControlDef[];
  values: ControlValues;
  mode: "card" | "stage";
  /** Layout size the card thumbnail is rendered at, then scaled down. */
  cardSize?: { w: number; h: number };
}

/**
 * Mounts a website template engine. Stage: the page fills the stage and scrolls
 * inside it (`embedded: true`). Card: it is laid out at desktop size and scaled
 * into the thumbnail, like a moving screenshot of the first screen. Photos and
 * fonts come from the local mirror (the site's CSP blocks third-party media).
 * Option changes are debounced so typing doesn't restart the entrance.
 */
export function TemplatePreview<O>({ markup, mount, controls, values, mode, cardSize = { w: 1440, h: 900 } }: TemplatePreviewProps<O>) {
  const frame = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const key = JSON.stringify({ ...readOptions(controls, values), card: mode === "card", embedded: true, media: PREVIEW_MEDIA });

  useEffect(() => {
    if (mode !== "card") return;
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup: (() => void) | undefined;
    const delay = first.current ? 0 : 260;
    first.current = false;
    const o = JSON.parse(key) as O;
    const timer = window.setTimeout(() => {
      root.innerHTML = markup(o);
      cleanup = mount(root, o);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [key, markup, mount]);

  if (mode === "stage") {
    return (
      <div className="absolute inset-0 overflow-hidden" style={{ colorScheme: "normal" }}>
        <div ref={ref} className="absolute inset-0 overflow-hidden" />
      </div>
    );
  }

  const s = box ? box.w / cardSize.w : 0;
  return (
    <div ref={frame} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        ref={ref}
        inert
        className="absolute left-0 top-0 origin-top-left overflow-hidden"
        style={
          {
            width: cardSize.w,
            height: box && s ? box.h / s : cardSize.h,
            transform: `scale(${s || 0.0001})`,
            visibility: box ? "visible" : "hidden",
          } as CSSProperties
        }
      />
    </div>
  );
}
