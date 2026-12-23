import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

/** slug -> lazy loader for the tool's client UI (default export, "use client"). */
export const toolLoaders: Record<string, Loader> = {};
