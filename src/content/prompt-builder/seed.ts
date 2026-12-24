import { optionGroups } from "./compose";
import { sectionTemplates } from "./templates";

export interface PromptTemplateRow {
  key: string;
  kind: "section" | "option";
  label: string;
  body: string;
}

/** Fields that are metadata, not prompt fragments. */
const META_FIELDS = new Set(["value", "label", "hint"]);

/**
 * Rows for a `prompt_templates` table: every section template, plus every
 * option with its prompt fragments serialised as "field: text" lines.
 */
export const promptTemplateSeed: PromptTemplateRow[] = [
  ...sectionTemplates.map((t) => ({
    key: `section.${t.key}`,
    kind: "section" as const,
    label: t.heading,
    body: t.body,
  })),
  ...optionGroups.flatMap((g) =>
    g.options.map((o) => ({
      key: `${g.key}.${o.value}`,
      kind: "option" as const,
      label: `${g.label}: ${o.label}`,
      body: Object.entries(o)
        .filter(([field]) => !META_FIELDS.has(field))
        .map(([field, v]) => `${field}: ${typeof v === "string" ? v : JSON.stringify(v)}`)
        .join("\n\n"),
    })),
  ),
];
