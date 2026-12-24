import type { PromptEntry } from "@/types/catalog";
import { sectionPromptsA } from "./part-a";
import { sectionPromptsB } from "./part-b";

// Section build prompts. Owned by the sections workstream.
export const sectionPrompts: PromptEntry[] = [...sectionPromptsA, ...sectionPromptsB];
