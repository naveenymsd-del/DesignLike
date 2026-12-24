"use client";

import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { toolLoaders } from "./tool-registry";

/** Created once at module scope; each tool's code still only downloads when its page renders it. */
const lazyTools: Record<string, LazyExoticComponent<ComponentType>> = Object.fromEntries(
  Object.entries(toolLoaders).map(([slug, load]) => [slug, lazy(load)]),
);

export function ToolMount({ slug, name }: { slug: string; name: string }) {
  const Tool = lazyTools[slug];
  if (!Tool) return <p className="text-graphite">{name} is not available.</p>;
  return (
    <Suspense fallback={<div className="skeleton h-[560px] rounded-panel" aria-label={`Loading ${name}`} />}>
      <Tool />
    </Suspense>
  );
}
