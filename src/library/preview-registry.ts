import type { ComponentType } from "react";
import type { ControlValues } from "@/types/catalog";

export interface PreviewProps {
  values: ControlValues;
  /** "card" = small, low-cost thumbnail rendering; "stage" = full playground. */
  mode: "card" | "stage";
}

type Loader = () => Promise<{ default: ComponentType<PreviewProps> }>;

/** key -> lazy loader. Each preview module default-exports a "use client" component. */
export const previewLoaders: Record<string, Loader> = {};
