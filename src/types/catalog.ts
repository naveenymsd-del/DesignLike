/**
 * Catalogue types shared by the in-repo catalogue (src/content, src/library),
 * the database seed generator and the data-access layer.
 *
 * The in-repo catalogue is the single source of truth for DesignLike's own
 * original resources. `npm run seed:generate` turns it into supabase/seed.sql,
 * so the code and the database never describe different products.
 */

export const RESOURCE_TYPES = [
  "website",
  "landing-page",
  "section",
  "component",
  "animated-component",
  "background",
  "typography",
  "3d",
  "prompt",
  "figma",
  "tool",
  "inspiration",
  "design-system",
  "font",
  "icon-set",
  "animation",
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  website: "Website",
  "landing-page": "Landing page",
  section: "Section",
  component: "Component",
  "animated-component": "Animated component",
  background: "Background",
  typography: "Typography effect",
  "3d": "3D",
  prompt: "Prompt",
  figma: "Figma",
  tool: "Tool",
  inspiration: "Inspiration",
  "design-system": "Design system",
  font: "Font",
  "icon-set": "Icon set",
  animation: "Animation",
};

export type Tier = "free" | "premium";
export type ThemeTone = "light" | "dark" | "both";
export type LicenseType = "dl-free" | "dl-standard" | "dl-extended";

/** Prices are stored in minor units of the checkout currency. No FX conversion happens anywhere. */
export interface Price {
  amountMinor: number;
  currency: "USD";
}

export interface CreatorRef {
  slug: string;
  name: string;
}

/**
 * How a resource is previewed. `live` renders a real interactive component from
 * src/library; `poster` renders an original CSS/SVG composition from src/posters.
 */
export type PreviewRef =
  | { kind: "live"; key: string }
  | { kind: "poster"; key: string };

export interface ResourceFile {
  /** Display name, e.g. "obsidian-orbit.tsx" */
  name: string;
  /** What the file is, e.g. "React component (TypeScript)" */
  description: string;
  /**
   * Where the bytes come from. `library` = generated from the library entry's source;
   * `pack` = a prebuilt archive in private/packs/ (built by scripts/build-source-packs.ts),
   * served only through the entitlement-checked download route.
   */
  source: "library" | "prompt" | "storage" | "pack";
  /** For storage-backed files: object path inside the private bucket. */
  storagePath?: string;
}

export interface Resource {
  slug: string;
  title: string;
  /** One sentence, shown on cards. */
  summary: string;
  /** Long description, plain paragraphs separated by blank lines. */
  description: string;
  type: ResourceType;
  /** Category slug, see src/content/categories.ts */
  category: string;
  tags: string[];
  tech: string[];
  styles: string[];
  industries: string[];
  tone: ThemeTone;
  animation: string[];
  tier: Tier;
  price?: Price;
  license: LicenseType;
  creator: CreatorRef;
  preview: PreviewRef;
  /** Library entry key when the resource has live code + playground. */
  libraryKey?: string;
  /** Prompt slug when the resource ships with a prompt. */
  promptSlug?: string;
  files: ResourceFile[];
  featured?: boolean;
  /** Marks DesignLike-authored demonstration records, shown as "Studio sample". */
  sample: boolean;
  publishedAt: string;
  updatedAt: string;
  compatibility?: string[];
}

/* ---------------------------------------------------------------- library */

export type ControlDef =
  | { name: string; label: string; type: "range"; min: number; max: number; step: number; default: number; unit?: string }
  | { name: string; label: string; type: "color"; default: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; default: string }
  | { name: string; label: string; type: "text"; default: string; maxLength?: number }
  | { name: string; label: string; type: "toggle"; default: boolean };

export type ControlValues = Record<string, string | number | boolean>;

export interface GeneratedCode {
  /** React + TypeScript component source */
  react: string;
  /** Plain CSS, when the effect needs a stylesheet */
  css?: string;
  /** Framework-free HTML/CSS/JS version, when practical */
  html?: string;
}

export type LibraryGroup =
  | "typography"
  | "background"
  | "interactive"
  | "effect"
  | "transition"
  | "button"
  | "card"
  | "hover"
  | "cursor"
  | "three-d"
  | "hero"
  | "section"
  | "dashboard"
  | "website";

export const LIBRARY_GROUP_LABELS: Record<LibraryGroup, string> = {
  typography: "Typography",
  background: "Backgrounds",
  interactive: "Interactive",
  effect: "Effects",
  transition: "Transitions",
  button: "Buttons",
  card: "Cards",
  hover: "Hover effects",
  cursor: "Cursors",
  "three-d": "3D",
  hero: "Hero sections",
  section: "Sections",
  dashboard: "Dashboards",
  website: "Website templates",
};

export interface LibraryEntry {
  key: string;
  name: string;
  group: LibraryGroup;
  summary: string;
  description: string;
  controls: ControlDef[];
  /** Pure function: same values in, same code out. Runs on server and client. */
  generate: (values: ControlValues) => GeneratedCode;
  dependencies: { name: string; version: string; why: string }[];
  install: string[];
  usage: string;
  accessibility: string;
  browserNotes: string;
  tags: string[];
  tier: Tier;
  price?: Price;
  tone: ThemeTone;
  featured?: boolean;
}

/* ---------------------------------------------------------------- prompts */

export const TARGET_TOOLS = ["Claude Code", "Cursor", "ChatGPT", "Codex", "v0", "Any"] as const;
export type TargetTool = (typeof TARGET_TOOLS)[number];

export interface PromptSection {
  heading: string;
  body: string;
}

export interface PromptEntry {
  slug: string;
  title: string;
  summary: string;
  category: string;
  style: string[];
  industry: string[];
  targetTools: TargetTool[];
  stack: string[];
  difficulty: "starter" | "intermediate" | "advanced";
  tier: Tier;
  price?: Price;
  instructions: string;
  expectedOutput: string;
  sections: PromptSection[];
  /** Poster key used for the preview image. */
  poster: string;
  version: number;
  updatedAt: string;
}

/* ---------------------------------------------------------------- inspiration */

export interface InspirationEntry {
  slug: string;
  title: string;
  discipline: string;
  summary: string;
  notes: string;
  poster: string;
  tags: string[];
  /** "original" = DesignLike studio study. "external" = attributed reference link only. */
  origin: "original" | "external";
  externalUrl?: string;
  externalCredit?: string;
  relatedResourceSlugs: string[];
}
