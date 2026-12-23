"use client";

import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { ControlValues } from "@/types/catalog";
import { previewLoaders, type PreviewProps } from "./preview-registry";

const lazyCache = new Map<string, ComponentType<PreviewProps>>();

function getLazy(key: string): ComponentType<PreviewProps> | null {
  const loader = previewLoaders[key];
  if (!loader) return null;
  let c = lazyCache.get(key);
  if (!c) {
    c = lazy(loader);
    lazyCache.set(key, c);
  }
  return c;
}

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return <p className="grid h-full place-items-center p-6 text-center text-sm text-stage-muted">Preview could not load. Reload the page to try again.</p>;
    return this.props.children;
  }
}

/**
 * Renders a library preview on a dark stage. In "card" mode it only mounts once
 * scrolled near the viewport, and unmounts when far away, to keep grids cheap.
 */
export function LivePreview({
  libraryKey,
  values,
  mode = "card",
  className,
  label,
}: {
  libraryKey: string;
  values: ControlValues;
  mode?: "card" | "stage";
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(mode === "stage");

  useEffect(() => {
    if (mode === "stage") return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const Preview = getLazy(libraryKey);

  return (
    <div ref={ref} role="img" aria-label={label} className={`stage relative isolate overflow-hidden ${className ?? ""}`}>
      {visible && Preview ? (
        <PreviewBoundary>
          <Suspense fallback={<div className="absolute inset-0 animate-pulse bg-stage-2" />}>
            <Preview values={values} mode={mode} />
          </Suspense>
        </PreviewBoundary>
      ) : (
        <div className="absolute inset-0 bg-stage-2" />
      )}
    </div>
  );
}
