"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ControlDef, ControlValues } from "@/types/catalog";
import { readOptions } from "../entries/_make";
import type { ThreeNS } from "../engines/_kit3d";

type Mount<O> = (root: HTMLElement, o: O, THREE: ThreeNS) => () => void;

export interface HeroPreviewProps<O> {
  markup: (o: O) => string;
  mount: Mount<O>;
  controls: ControlDef[];
  values: ControlValues;
  mode: "card" | "stage";
  /** Load three.js before mounting. */
  three: boolean;
  /** One-line hint for the stage (the site shell shows its own hint under the stage, so this is not drawn over the piece). */
  hint: string;
  hintColor?: string;
  /** Layout size the card thumbnail is rendered at, then scaled down. */
  cardSize?: { w: number; h: number };
}

/**
 * Mounts an editorial hero engine. Stage: the piece fills the stage. Card: it is
 * laid out at desktop size and scaled into the thumbnail, so it reads like a
 * moving screenshot of a real page. three is loaded on demand; option changes
 * are debounced so dragging a slider doesn't churn GL contexts.
 */
export function HeroPreview<O>({ markup, mount, controls, values, mode, three, cardSize = { w: 1280, h: 800 } }: HeroPreviewProps<O>) {
  const frame = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const key = JSON.stringify({ ...readOptions(controls, values), card: mode === "card" });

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
    let cancelled = false;
    const delay = first.current ? 0 : 160;
    first.current = false;
    const o = JSON.parse(key) as O;
    const timer = window.setTimeout(() => {
      const go = (T: ThreeNS) => {
        if (cancelled) return;
        root.innerHTML = markup(o);
        cleanup = mount(root, o, T);
      };
      if (three) void import("three").then((T) => go(T));
      else go(undefined as unknown as ThreeNS);
    }, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [key, markup, mount, three]);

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
