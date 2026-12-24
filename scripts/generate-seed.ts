/**
 * Generates supabase/seed.sql from the in-repo catalogue.
 *
 *   npm run seed:generate        (tsx scripts/generate-seed.ts)
 *
 * The output is idempotent: every insert is an upsert keyed on a natural key
 * (slug / library_key / key), and upserts never overwrite rows that are not
 * DesignLike samples. Everything generated is `is_sample = true` and
 * `status = 'published'`.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { catalog } from "@/content/catalog";
import { categories } from "@/content/categories";
import { inspiration } from "@/content/inspiration";
import { prompts } from "@/content/prompts";
import { library } from "@/library";
import type { ControlValues, LibraryEntry, PromptEntry, Resource } from "@/types/catalog";
import { jsonb, sqlLiteral, type SqlValue } from "./sql";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "supabase", "seed.sql");

const lit = (v: SqlValue) => sqlLiteral(v);

function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

function priceMinor(tier: "free" | "premium", price: { amountMinor: number } | undefined, what: string): number {
  if (tier === "free") return 0;
  if (!price || !Number.isInteger(price.amountMinor) || price.amountMinor <= 0) {
    throw new Error(`${what} is premium but has no positive integer price.amountMinor`);
  }
  return price.amountMinor;
}

/* ------------------------------------------------------------ prompt builder */

interface PromptTemplateRow {
  key: string;
  kind: string;
  label: string;
  body: string;
  sortOrder: number;
  metadata: Record<string, unknown>;
}

const CONSUMED_KEYS = new Set(["key", "id", "slug", "body", "text", "template", "value", "content", "sortOrder"]);

function pickString(obj: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim() !== "") return v;
  }
  return undefined;
}

/**
 * src/content/prompt-builder is owned by another workstream and may not exist
 * yet, or may not export `promptTemplateSeed` (or `promptTemplates`). Load it at run time by file path
 * (so TypeScript does not require the module) and accept any array of objects
 * that carry a key and a body.
 */
async function loadPromptTemplates(): Promise<PromptTemplateRow[]> {
  const base = path.join(ROOT, "src", "content", "prompt-builder");
  const file = [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")].find((f) =>
    existsSync(f),
  );
  if (!file) {
    console.log("prompt-builder: module not found, skipping prompt_templates");
    return [];
  }
  const mod: unknown = await import(pathToFileURL(file).href);
  const exports = typeof mod === "object" && mod !== null ? (mod as Record<string, unknown>) : {};
  // Accept either export name used by the prompt-builder workstream.
  const exported = exports.promptTemplateSeed ?? exports.promptTemplates;
  if (!Array.isArray(exported)) {
    console.log("prompt-builder: no promptTemplateSeed/promptTemplates array export, skipping prompt_templates");
    return [];
  }
  const rows: PromptTemplateRow[] = [];
  exported.forEach((item: unknown, index: number) => {
    if (typeof item !== "object" || item === null) return;
    const o = item as Record<string, unknown>;
    const key = pickString(o, "key", "id", "slug");
    const body = pickString(o, "body", "text", "template", "value", "content");
    if (!key || !body) {
      console.warn(`prompt-builder: skipping template #${index} (needs key and body)`);
      return;
    }
    const rest = Object.fromEntries(Object.entries(o).filter(([k]) => !CONSUMED_KEYS.has(k)));
    rows.push({
      key,
      kind: pickString(o, "kind", "group", "category", "type") ?? "general",
      label: pickString(o, "label", "name", "title") ?? key,
      body,
      sortOrder: typeof o.sortOrder === "number" ? o.sortOrder : index,
      metadata: JSON.parse(JSON.stringify(rest)) as Record<string, unknown>,
    });
  });
  return rows;
}

/* ------------------------------------------------------------------ builders */

const SAMPLE_GUARD = (table: string) => `where public.${table}.is_sample`;

function categoriesSql(): string[] {
  if (categories.length === 0) return [];
  const rows = categories.map((c, i) =>
    `  (${[lit(c.slug), lit(c.name), lit(c.description), lit(c.types), lit(c.href), lit(i * 10)].join(", ")})`,
  );
  return [
    "-- categories",
    "insert into public.categories (slug, name, description, resource_types, href, sort_order) values",
    rows.join(",\n"),
    "on conflict (slug) do update set name = excluded.name, description = excluded.description,",
    "  resource_types = excluded.resource_types, href = excluded.href, sort_order = excluded.sort_order;",
    "",
  ];
}

function tagsFor(r: Resource): { slug: string; name: string }[] {
  const seen = new Map<string, string>();
  for (const t of r.tags) {
    const slug = slugify(t);
    if (slug && !seen.has(slug)) seen.set(slug, t.trim().slice(0, 60));
  }
  return [...seen].map(([slug, name]) => ({ slug, name }));
}

function tagsSql(resources: Resource[]): string[] {
  const all = new Map<string, string>();
  for (const r of resources) for (const t of tagsFor(r)) if (!all.has(t.slug)) all.set(t.slug, t.name);
  if (all.size === 0) return [];
  return [
    "-- tags",
    "insert into public.tags (slug, name) values",
    [...all].map(([slug, name]) => `  (${lit(slug)}, ${lit(name)})`).join(",\n"),
    "on conflict (slug) do update set name = excluded.name;",
    "",
  ];
}

function resourceSql(r: Resource): string[] {
  const price = priceMinor(r.tier, r.price, `Resource "${r.slug}"`);
  const cols: [string, string][] = [
    ["slug", lit(r.slug)],
    ["title", lit(r.title)],
    ["summary", lit(r.summary)],
    ["description", lit(r.description)],
    ["resource_type", lit(r.type)],
    ["category_id", `(select id from public.categories where slug = ${lit(r.category)})`],
    ["creator_slug", lit(r.creator.slug)],
    ["creator_name", lit(r.creator.name)],
    ["preview_kind", lit(r.preview.kind)],
    ["preview_key", lit(r.preview.key)],
    ["library_key", lit(r.libraryKey ?? null)],
    ["prompt_slug", lit(r.promptSlug ?? null)],
    ["tech", lit(r.tech)],
    ["styles", lit(r.styles)],
    ["industries", lit(r.industries)],
    ["tone", lit(r.tone)],
    ["animation", lit(r.animation)],
    ["tier", lit(r.tier)],
    ["price_minor", lit(price)],
    ["currency", lit(r.price?.currency ?? "USD")],
    ["license_type", lit(r.license)],
    ["is_featured", lit(Boolean(r.featured))],
    ["status", lit("published")],
    ["compatibility", lit(r.compatibility ?? [])],
    ["is_sample", lit(true)],
    ["published_at", `${lit(r.publishedAt)}::timestamptz`],
    ["updated_at", `${lit(r.updatedAt)}::timestamptz`],
  ];
  const updatable = cols.filter(([c]) => c !== "slug" && c !== "updated_at").map(([c]) => `${c} = excluded.${c}`);
  const rid = `(select id from public.resources where slug = ${lit(r.slug)})`;

  const out = [
    `-- resource: ${r.slug.replace(/[\r\n]/g, " ")}`,
    `insert into public.resources (${cols.map(([c]) => c).join(", ")})`,
    `values (${cols.map(([, v]) => v).join(", ")})`,
    `on conflict (slug) do update set ${updatable.join(", ")}`,
    `  ${SAMPLE_GUARD("resources")};`,
  ];

  // Tags: replace the sample's tag set.
  const tags = tagsFor(r).map((t) => t.slug);
  out.push(`delete from public.resource_tags where resource_id = ${rid} and exists (select 1 from public.resources x where x.id = ${rid} and x.is_sample);`);
  if (tags.length > 0) {
    out.push(
      `insert into public.resource_tags (resource_id, tag_id)`,
      `select r.id, t.id from public.resources r join public.tags t on t.slug = any(${lit(tags)})`,
      `where r.slug = ${lit(r.slug)} and r.is_sample`,
      `on conflict do nothing;`,
    );
  }

  // Files.
  const visibility = r.tier === "free" ? "public" : "entitled";
  for (const f of r.files) {
    if (f.source === "storage" && !f.storagePath) {
      throw new Error(`Resource "${r.slug}" file "${f.name}" is storage-backed but has no storagePath`);
    }
    const values = [
      rid,
      lit(f.name),
      lit(f.description),
      lit(f.source),
      lit(f.source === "storage" ? (f.storagePath ?? null) : null),
      lit(f.source === "storage" ? "private-resource-files" : null),
      lit(visibility),
    ];
    out.push(
      `insert into public.resource_files (resource_id, file_name, description, source, file_path, bucket, visibility)`,
      `select ${values.join(", ")} where exists (select 1 from public.resources x where x.id = ${rid} and x.is_sample)`,
      `on conflict (resource_id, file_name) do update set description = excluded.description, source = excluded.source,`,
      `  file_path = excluded.file_path, bucket = excluded.bucket, visibility = excluded.visibility;`,
    );
  }
  const names = r.files.map((f) => f.name);
  out.push(
    `delete from public.resource_files where resource_id = ${rid}` +
      (names.length ? ` and file_name <> all(${lit(names)})` : "") +
      ` and exists (select 1 from public.resources x where x.id = ${rid} and x.is_sample);`,
    "",
  );
  return out;
}

function promptSql(p: PromptEntry): string[] {
  const price = priceMinor(p.tier, p.price, `Prompt "${p.slug}"`);
  const cols: [string, string][] = [
    ["slug", lit(p.slug)],
    ["resource_id", `(select id from public.resources where slug = ${lit(`prompt-${p.slug}`)})`],
    ["title", lit(p.title)],
    ["summary", lit(p.summary)],
    ["category_id", `(select id from public.categories where slug = ${lit(p.category)})`],
    ["target_tools", lit(p.targetTools)],
    ["stack", lit(p.stack)],
    ["industry", lit(p.industry)],
    ["style", lit(p.style)],
    ["difficulty", lit(p.difficulty)],
    ["tier", lit(p.tier)],
    ["price_minor", lit(price)],
    ["currency", lit(p.price?.currency ?? "USD")],
    ["version", lit(p.version)],
    ["poster_key", lit(p.poster)],
    ["status", lit("published")],
    ["is_sample", lit(true)],
    ["updated_at", `${lit(p.updatedAt)}::timestamptz`],
  ];
  const updatable = cols.filter(([c]) => c !== "slug" && c !== "updated_at").map(([c]) => `${c} = excluded.${c}`);
  return [
    `-- prompt: ${p.slug}`,
    `insert into public.prompts (${cols.map(([c]) => c).join(", ")})`,
    `values (${cols.map(([, v]) => v).join(", ")})`,
    `on conflict (slug) do update set ${updatable.join(", ")}`,
    `  ${SAMPLE_GUARD("prompts")};`,
    `insert into public.prompt_contents (prompt_id, instructions, expected_output, sections)`,
    `select id, ${lit(p.instructions)}, ${lit(p.expectedOutput)}, ${lit(jsonb(p.sections))}`,
    `from public.prompts where slug = ${lit(p.slug)} and is_sample`,
    `on conflict (prompt_id) do update set instructions = excluded.instructions,`,
    `  expected_output = excluded.expected_output, sections = excluded.sections;`,
    "",
  ];
}

function defaultValues(e: LibraryEntry): ControlValues {
  return Object.fromEntries(e.controls.map((c) => [c.name, c.default]));
}

function componentSql(e: LibraryEntry): string[] {
  const defaults = defaultValues(e);
  const code = e.generate(defaults);
  const cols: [string, string][] = [
    ["library_key", lit(e.key)],
    ["name", lit(e.name)],
    ["component_type", lit(e.group)],
    ["preview_config", lit(jsonb({ controls: e.controls, defaults }))],
    ["dependencies", lit(jsonb(e.dependencies))],
    ["installation_steps", lit(e.install)],
    ["usage_examples", lit(e.usage)],
    ["accessibility_notes", lit(e.accessibility)],
    ["browser_notes", lit(e.browserNotes)],
  ];
  const updatable = cols.filter(([c]) => c !== "library_key").map(([c]) => `${c} = excluded.${c}`);
  return [
    `-- component: ${e.key}`,
    `insert into public.components (resource_id, ${cols.map(([c]) => c).join(", ")})`,
    `select r.id, ${cols.map(([, v]) => v).join(", ")}`,
    `from public.resources r where r.slug = ${lit(e.key)} and r.is_sample`,
    `on conflict (library_key) do update set ${updatable.join(", ")};`,
    `insert into public.component_sources (component_id, react_source, css_source, html_source, generated_with)`,
    `select c.id, ${lit(code.react)}, ${lit(code.css ?? null)}, ${lit(code.html ?? null)}, ${lit(jsonb(defaults))}`,
    `from public.components c where c.library_key = ${lit(e.key)}`,
    `on conflict (component_id) do update set react_source = excluded.react_source, css_source = excluded.css_source,`,
    `  html_source = excluded.html_source, generated_with = excluded.generated_with;`,
    "",
  ];
}

function inspirationSql(): string[] {
  if (inspiration.length === 0) return [];
  const out = ["-- inspiration"];
  for (const i of inspiration) {
    const cols: [string, string][] = [
      ["slug", lit(i.slug)],
      ["title", lit(i.title)],
      ["discipline", lit(i.discipline)],
      ["summary", lit(i.summary)],
      ["notes", lit(i.notes)],
      ["poster_key", lit(i.poster)],
      ["tags", lit(i.tags)],
      ["origin", lit(i.origin)],
      ["external_url", lit(i.externalUrl ?? null)],
      ["external_credit", lit(i.externalCredit ?? null)],
      ["related_resource_slugs", lit(i.relatedResourceSlugs)],
      ["status", lit("published")],
      ["is_sample", lit(true)],
    ];
    const updatable = cols.filter(([c]) => c !== "slug").map(([c]) => `${c} = excluded.${c}`);
    out.push(
      `insert into public.inspiration_items (${cols.map(([c]) => c).join(", ")})`,
      `values (${cols.map(([, v]) => v).join(", ")})`,
      `on conflict (slug) do update set ${updatable.join(", ")}`,
      `  ${SAMPLE_GUARD("inspiration_items")};`,
    );
  }
  out.push("");
  return out;
}

function promptTemplatesSql(rows: PromptTemplateRow[]): string[] {
  if (rows.length === 0) return [];
  return [
    "-- prompt builder templates",
    "insert into public.prompt_templates (key, kind, label, body, metadata, sort_order, active) values",
    rows
      .map((t) => `  (${[lit(t.key), lit(t.kind), lit(t.label), lit(t.body), lit(jsonb(t.metadata)), lit(t.sortOrder), "true"].join(", ")})`)
      .join(",\n"),
    "on conflict (key) do update set kind = excluded.kind, label = excluded.label, body = excluded.body,",
    "  metadata = excluded.metadata, sort_order = excluded.sort_order, active = excluded.active;",
    "",
  ];
}

/* ---------------------------------------------------------------------- main */

async function buildSeed(): Promise<{ sql: string; counts: Record<string, number> }> {
  const slugs = new Set<string>();
  for (const r of catalog) {
    if (slugs.has(r.slug)) throw new Error(`Duplicate resource slug "${r.slug}" in catalog`);
    slugs.add(r.slug);
  }
  const templates = await loadPromptTemplates();

  const parts: string[] = [
    "-- =============================================================================",
    "-- supabase/seed.sql: GENERATED by scripts/generate-seed.ts. Do not edit by hand.",
    "-- Regenerate with: npm run seed:generate",
    "-- Idempotent: safe to run repeatedly. Only rows with is_sample = true are updated.",
    "-- =============================================================================",
    "set standard_conforming_strings = on;",
    "begin;",
    "",
    ...categoriesSql(),
    ...tagsSql(catalog),
    ...catalog.flatMap(resourceSql),
    ...prompts.flatMap(promptSql),
    ...library.flatMap(componentSql),
    ...inspirationSql(),
    ...promptTemplatesSql(templates),
    "commit;",
    "",
  ];
  return {
    sql: parts.join("\n"),
    counts: {
      categories: categories.length,
      resources: catalog.length,
      prompts: prompts.length,
      components: library.length,
      inspiration: inspiration.length,
      promptTemplates: templates.length,
    },
  };
}

async function main() {
  const { sql, counts } = await buildSeed();
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, sql, "utf8");
  console.log(`Wrote ${path.relative(ROOT, OUT)}`, counts);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
