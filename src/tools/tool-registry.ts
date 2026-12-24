import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

/** slug -> lazy loader for the tool's client UI (default export, "use client"). */
export const toolLoaders: Record<string, Loader> = {
  "gradient-studio": () => import("./gradient-studio/tool"),
  "background-studio": () => import("./background-studio/tool"),
  "ascii-studio": () => import("./ascii-studio/tool"),
  "typography-playground": () => import("./typography-playground/tool"),
  "palette-generator": () => import("./palette-generator/tool"),
  "shadow-generator": () => import("./shadow-generator/tool"),
  "glass-generator": () => import("./glass-generator/tool"),
  "mesh-gradient": () => import("./mesh-gradient/tool"),
  "radius-generator": () => import("./radius-generator/tool"),
  "timing-playground": () => import("./timing-playground/tool"),
  "transform-playground": () => import("./transform-playground/tool"),
  "button-designer": () => import("./button-designer/tool"),
  "cursor-playground": () => import("./cursor-playground/tool"),
  "pattern-generator": () => import("./pattern-generator/tool"),
  "layout-previewer": () => import("./layout-previewer/tool"),
  "spring-curve": () => import("./spring-curve/tool"),
};
