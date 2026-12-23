import type { ComponentType } from "react";

/**
 * Posters: original static CSS/SVG compositions used as previews for resources
 * that are not live components (website concepts, sections, prompts, inspiration).
 * Server-safe — no hooks, no "use client". Each lives in src/posters/<key>.tsx.
 */
export interface PosterProps {
  className?: string;
}

export const posters: Record<string, ComponentType<PosterProps>> = {};

export function Poster({ posterKey, className, label }: { posterKey: string; className?: string; label: string }) {
  const P = posters[posterKey];
  return (
    <div role="img" aria-label={label} className={`relative isolate overflow-hidden ${className ?? ""}`}>
      {P ? <P className="absolute inset-0 h-full w-full" /> : <div className="absolute inset-0 mat-grid" />}
    </div>
  );
}
