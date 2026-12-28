import type { ComponentType } from "react";
import type { ControlValues } from "@/types/catalog";

export interface PreviewProps {
  values: ControlValues;
  /** "card" = small, low-cost thumbnail rendering; "stage" = full playground. */
  mode: "card" | "stage";
}

export type PreviewLoader = () => Promise<{ default: ComponentType<PreviewProps> }>;
type Loader = PreviewLoader;

/** key -> lazy loader. Each preview module default-exports a "use client" component. */
import { loaders as signatureUi } from "./sets/signature-ui";
import { loaders as cards3d } from "./sets/cards-3d";
import { loaders as heroesSections } from "./sets/heroes-sections";
import { loaders as dashboards } from "./sets/dashboards";
import { loaders as everydayControls } from "./sets/everyday-controls";
import { loaders as storyWidgets } from "./sets/story-widgets";
import { loaders as illustratedScenes } from "./sets/illustrated-scenes";
import { loaders as editorialHeroes } from "./sets/editorial-heroes";
import { loaders as cinematicHeroes } from "./sets/cinematic-heroes";
import { loaders as playfulMotion } from "./sets/playful-motion";
import { loaders as websiteTemplates } from "./sets/website-templates";
import { loaders as characterHeroes } from "./sets/character-heroes";
import { loaders as glass3dHeroes } from "./sets/glass-3d-heroes";
import { loaders as signatureHeroes } from "./sets/signature-heroes";

const coreLoaders: Record<string, Loader> = {
  "obsidian-orbit": () => import("./previews/obsidian-orbit"),
  "magnetic-orbit-button": () => import("./previews/magnetic-orbit-button"),
  "text-morph": () => import("./previews/text-morph"),
  "particle-universe": () => import("./previews/particle-universe"),
  "tilt-card-3d": () => import("./previews/tilt-card-3d"),
  "halftone-reveal": () => import("./previews/halftone-reveal"),
  "elastic-letter-reveal": () => import("./previews/elastic-letter-reveal"),
  "kinetic-word-split": () => import("./previews/kinetic-word-split"),
  "magnetic-text": () => import("./previews/magnetic-text"),
  "glitch-type": () => import("./previews/glitch-type"),
  "character-wave": () => import("./previews/character-wave"),
  "typewriter-grid": () => import("./previews/typewriter-grid"),
  "scroll-linked-type": () => import("./previews/scroll-linked-type"),
  "aurora-field": () => import("./previews/aurora-field"),
  "liquid-gradient": () => import("./previews/liquid-gradient"),
  "magnetic-mesh": () => import("./previews/magnetic-mesh"),
  "orbital-geometry": () => import("./previews/orbital-geometry"),
  "infinite-grid": () => import("./previews/infinite-grid"),
  "noise-landscape": () => import("./previews/noise-landscape"),
  "light-field": () => import("./previews/light-field"),
  "ascii-environment": () => import("./previews/ascii-environment"),
  "liquid-button": () => import("./previews/liquid-button"),
  "infinite-carousel": () => import("./previews/infinite-carousel"),
  "floating-card-stack": () => import("./previews/floating-card-stack"),
  "spotlight-card": () => import("./previews/spotlight-card"),
  "radial-nav": () => import("./previews/radial-nav"),
  "expandable-grid": () => import("./previews/expandable-grid"),
  "chromatic-aberration-image": () => import("./previews/chromatic-aberration-image"),
  "pixel-dissolve": () => import("./previews/pixel-dissolve"),
  "curtain-reveal": () => import("./previews/curtain-reveal"),
  "circular-reveal": () => import("./previews/circular-reveal"),
  "silk-flow": () => import("./previews/silk-flow"),
  "glass-orb": () => import("./previews/glass-orb"),
  "volumetric-aurora": () => import("./previews/volumetric-aurora"),
  "fluid-mesh-gradient": () => import("./previews/fluid-mesh-gradient"),
  "light-tunnel": () => import("./previews/light-tunnel"),
  "liquid-chrome": () => import("./previews/liquid-chrome"),
  "plasma-bloom": () => import("./previews/plasma-bloom"),
  "dune-horizon": () => import("./previews/dune-horizon"),
  "nebula-drift": () => import("./previews/nebula-drift"),
  "holographic-foil": () => import("./previews/holographic-foil"),
  "grain-gradient-hero": () => import("./previews/grain-gradient-hero"),
  "dot-matrix-wave": () => import("./previews/dot-matrix-wave"),
};

export const previewLoaders: Record<string, Loader> = {
  ...coreLoaders,
  ...signatureUi,
  ...cards3d,
  ...heroesSections,
  ...dashboards,
  ...everydayControls,
  ...storyWidgets,
  ...illustratedScenes,
  ...editorialHeroes,
  ...cinematicHeroes,
  ...playfulMotion,
  ...websiteTemplates,
  ...characterHeroes,
  ...glass3dHeroes,
  ...signatureHeroes,
};
