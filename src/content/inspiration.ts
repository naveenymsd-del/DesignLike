import type { InspirationEntry } from "@/types/catalog";

// Appended by the content workstream.
export const inspiration: InspirationEntry[] = [];

export function getInspiration(slug: string) {
  return inspiration.find((i) => i.slug === slug);
}
