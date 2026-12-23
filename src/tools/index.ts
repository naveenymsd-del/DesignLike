/**
 * Design tools registry (server-safe metadata). Each tool's UI is a client
 * component at src/tools/<slug>/tool.tsx registered in ./tool-registry.ts.
 */
export interface ToolMeta {
  slug: string;
  name: string;
  summary: string;
  description: string;
  outputs: string[];
  /** Poster-free: the tools index renders a tiny live swatch via `swatch` CSS. */
  swatch: string;
}

// Appended by the tools workstream.
export const tools: ToolMeta[] = [];

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}
