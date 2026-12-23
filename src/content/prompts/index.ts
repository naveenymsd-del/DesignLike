import type { PromptEntry } from "@/types/catalog";

// Prompt entries live in sibling files and are appended here by the content workstream.
export const prompts: PromptEntry[] = [];

export function getPrompt(slug: string) {
  return prompts.find((p) => p.slug === slug);
}

/** Full prompt text as copied by the user: sections joined with markdown headings. */
export function renderPrompt(p: Pick<PromptEntry, "title" | "sections">): string {
  return [`# ${p.title}`, ...p.sections.map((s) => `## ${s.heading}\n\n${s.body.trim()}`)].join("\n\n") + "\n";
}
