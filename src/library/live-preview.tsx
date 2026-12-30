"use client";

import Image from "next/image";
import { Component, lazy, useCallback, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { ControlValues } from "@/types/catalog";
import { previewLoaders, type PreviewProps } from "./preview-registry";
import { PosterFrame } from "./poster-frame";
import type { PosterSpec } from "./poster-palette";
import type { CardStill } from "./card-stills";
import { cn } from "@/lib/utils";

/** Lazy components are created once at module scope; each preview's code downloads only when first rendered. */
const lazyPreviews: Record<string, ComponentType<PreviewProps>> = Object.fromEntries(
  Object.entries(previewLoaders).map(([key, load]) => [key, lazy(load)]),
);

/** How long a card keeps its still over the freshly mounted preview before cross-fading. */
const STILL_HOLD_MS = 1500;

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
function Mounted({ onMount, hold = 0 }: { onMount: () => void; hold?: number }) {
  useEffect(() => {
    // Two frames: let canvas previews paint their first frame before the poster lifts.
    // `hold` keeps a captured still up a little longer, while the piece loads its models and runs its intro.
    let b = 0;
    let t: ReturnType<typeof setTimeout> | undefined;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => {
        if (hold > 0) t = setTimeout(onMount, hold);
        else onMount();
      });
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
      clearTimeout(t);
    };
  }, [onMount, hold]);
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
  still,
  priority = false,
}: {
  libraryKey: string;
  values: ControlValues;
  mode?: "card" | "stage";
  className?: string;
  label: string;
  poster?: PosterSpec;
  /** A captured frame of the live piece (card mode): shown at once, cross-fades to the live preview. */
  still?: CardStill;
  /** Above the fold: load the still eagerly instead of lazily. */
  priority?: boolean;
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
      data-preview={libraryKey}
      className={cn("stage relative isolate overflow-hidden", className)}
    >
      {visible && Preview && (
        <PreviewBoundary fallback={failed}>
          {/* Under a still the live layer appears at once and the still fades off it: a true cross-fade, no dip. */}
          <div className={cn("live-layer", still && "transition-none")} data-ready={ready}>
            <Suspense fallback={null}>
              <Preview values={values} mode={mode} />
              <Mounted onMount={onMount} hold={still ? STILL_HOLD_MS : 0} />
            </Suspense>
          </div>
        </PreviewBoundary>
      )}
      {still ? (
        <Image
          src={still.src}
          alt=""
          width={still.width}
          height={still.height}
          unoptimized
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={cn("still-frame absolute inset-0 z-[1] h-full w-full object-cover", ready && "pointer-events-none opacity-0")}
        />
      ) : (
        <PosterFrame spec={poster} className={cn("z-[1]", ready && "pointer-events-none opacity-0")} />
      )}
    </div>
  );
}
