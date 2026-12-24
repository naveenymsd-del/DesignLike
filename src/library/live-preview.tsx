"use client";

import { Component, lazy, useCallback, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { ControlValues } from "@/types/catalog";
import { previewLoaders, type PreviewProps } from "./preview-registry";
import { PosterFrame } from "./poster-frame";
import type { PosterSpec } from "./poster-palette";
import { cn } from "@/lib/utils";

/** Lazy components are created once at module scope; each preview's code downloads only when first rendered. */
const lazyPreviews: Record<string, ComponentType<PreviewProps>> = Object.fromEntries(
  Object.entries(previewLoaders).map(([key, load]) => [key, lazy(load)]),
);

class PreviewBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/** Commits together with the preview (same Suspense boundary), so its effect means "the preview is mounted". */
function Mounted({ onMount }: { onMount: () => void }) {
  useEffect(() => {
    // Two frames: let canvas previews paint their first frame before the poster lifts.
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(onMount);
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [onMount]);
  return null;
}

/**
 * Renders a library preview. Until the live piece is mounted and has painted, a designed poster
 * frame (the piece's own scene and palette) holds its place — never an empty slab. In "card" mode
 * the preview mounts only when scrolled near the viewport and unmounts when it leaves, which also
 * stops its animation off-screen.
 */
export function LivePreview({
  libraryKey,
  values,
  mode = "card",
  className,
  label,
  poster,
}: {
  libraryKey: string;
  values: ControlValues;
  mode?: "card" | "stage";
  className?: string;
  label: string;
  poster?: PosterSpec;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(mode === "stage");
  const [ready, setReady] = useState(false);
  const onMount = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (mode === "stage") return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setReady(false);
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const Preview = lazyPreviews[libraryKey];
  const failed = (
    <div className="absolute inset-0">
      <PosterFrame spec={poster} />
      {mode === "stage" && (
        <p className="absolute inset-x-0 bottom-4 z-10 text-center text-sm text-white/80 [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
          The live preview could not load. Reload the page to try again.
        </p>
      )}
    </div>
  );

  return (
    // Cards are pictures of the component; on the stage it is live and its own controls must stay reachable.
    <div
      ref={ref}
      role={mode === "stage" ? "group" : "img"}
      aria-label={label}
      aria-busy={visible && !ready ? true : undefined}
      className={cn("stage relative isolate overflow-hidden", className)}
    >
      {visible && Preview && (
        <PreviewBoundary fallback={failed}>
          <div className="live-layer" data-ready={ready}>
            <Suspense fallback={null}>
              <Preview values={values} mode={mode} />
              <Mounted onMount={onMount} />
            </Suspense>
          </div>
        </PreviewBoundary>
      )}
      <PosterFrame spec={poster} className={cn("z-[1]", ready && "pointer-events-none opacity-0")} />
    </div>
  );
}
