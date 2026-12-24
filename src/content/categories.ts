import type { ResourceType } from "@/types/catalog";

export interface Category {
  slug: string;
  name: string;
  description: string;
  types: ResourceType[];
  /** Public listing route for this category */
  href: string;
}

export const categories: Category[] = [
  { slug: "websites", name: "Websites", description: "Complete multi-page website concepts with structure, copy direction and motion plan.", types: ["website"], href: "/templates" },
  { slug: "landing-pages", name: "Landing pages", description: "Single-page launches built around one decisive story.", types: ["landing-page"], href: "/templates" },
  { slug: "sections", name: "Website sections", description: "Heroes, pricing, features, footers and navigation you can drop into a page.", types: ["section"], href: "/sections" },
  { slug: "ui-components", name: "UI components", description: "Interface parts with real states: buttons, cards, menus, carousels.", types: ["component"], href: "/ui-components" },
  { slug: "animated-components", name: "Animated components", description: "Live, configurable motion pieces with copyable React and CSS.", types: ["animated-component", "typography"], href: "/components" },
  { slug: "backgrounds", name: "Backgrounds", description: "Generative canvases, gradients and textures that move with intent.", types: ["background"], href: "/backgrounds" },
  { slug: "3d", name: "3D", description: "Spatial pieces where depth genuinely earns its place.", types: ["3d"], href: "/3d" },
  { slug: "prompts", name: "AI prompts", description: "Structured build briefs for Claude Code, Cursor, ChatGPT and Codex.", types: ["prompt"], href: "/prompts" },
  { slug: "tools", name: "Design tools", description: "Browser tools that output CSS you can paste.", types: ["tool"], href: "/tools" },
  { slug: "inspiration", name: "Inspiration", description: "Studio studies and attributed references.", types: ["inspiration"], href: "/inspiration" },
  { slug: "fonts", name: "Fonts", description: "Original DesignLike typefaces with live type testers.", types: ["font"], href: "/fonts" },
  { slug: "icons", name: "Icons", description: "Original icon sets drawn on one grid, static and animated.", types: ["icon-set"], href: "/icons" },
  { slug: "animations", name: "Animations", description: "Motion presets and spring curves you can paste as CSS.", types: ["animation"], href: "/animations" },
  { slug: "design-systems", name: "Design systems", description: "Token sets and foundations.", types: ["design-system", "figma"], href: "/explore?type=design-system" },
];

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
