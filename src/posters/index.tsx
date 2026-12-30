import type { ComponentType } from "react";
import type { PosterProps } from "./types";
import { conceptPosters } from "./registry-concepts";
import { sectionPosters } from "./registry-sections";
import { motionPosters } from "./registry-motion";
import { iconPosters } from "./icons/quire-poster";
import { fontPosters } from "./fonts/font-posters";

/**
 * Posters: original static CSS/SVG compositions used as previews for resources
 * that are not live components (website concepts, sections, prompts, inspiration).
 * Server-safe — no hooks, no "use client".
 */
export type { PosterProps };

export const posters: Record<string, ComponentType<PosterProps>> = { ...conceptPosters, ...sectionPosters, ...motionPosters, ...iconPosters, ...fontPosters };

export function hasPoster(key: string) {
  return key in posters;
}

/**
 * Posters that carry their own control (a Pause motion button) and their own screen-reader text.
 * They are wrapped as a labelled group, because the children of role="img" are hidden from
 * assistive technology and the control would be unreachable.
 */
const interactivePosters = new Set(["section-ticker-headline-hero"]);

export function Poster({ posterKey, className, label }: { posterKey: string; className?: string; label: string }) {
  const P = posters[posterKey];
  return (
    <div role={interactivePosters.has(posterKey) ? "group" : "img"} aria-label={label} className={`relative isolate overflow-hidden ${className ?? ""}`}>
      {P ? <P className="absolute inset-0 h-full w-full" /> : <div className="mat-grid absolute inset-0" />}
    </div>
  );
}
