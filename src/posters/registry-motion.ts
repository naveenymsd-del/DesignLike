import { createElement, type ComponentType } from "react";
import { motionPacks } from "@/content/motion/packs";
import type { PosterProps } from "./types";
import { MotionPackPoster } from "./motion/pack-poster";

/** One poster per motion pack, keyed by the pack's resource slug. */
export const motionPosters: Record<string, ComponentType<PosterProps>> = Object.fromEntries(
  motionPacks.map((p) => {
    const Poster = ({ className }: PosterProps) => createElement(MotionPackPoster, { pack: p.id, className });
    Poster.displayName = `MotionPoster(${p.id})`;
    return [p.resourceSlug, Poster];
  }),
);
