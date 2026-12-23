/**
 * Live component library registry (server-safe: no React components here).
 * Each entry lives in src/library/entries/<key>.ts and has a matching client
 * preview at src/library/previews/<key>.tsx registered in ./preview-registry.ts.
 */
import type { LibraryEntry } from "@/types/catalog";
import { libraryEntries } from "./entries";

export const library: LibraryEntry[] = libraryEntries;

export function getLibraryEntry(key: string): LibraryEntry | undefined {
  return library.find((e) => e.key === key);
}
