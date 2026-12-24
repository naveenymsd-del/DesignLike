import type { LibraryGroup } from "@/types/catalog";

/** Public shell navigation. Labels are lowercase on purpose: the interface voice. */
export const shellNav = [
  { href: "/explore", label: "library" },
  { href: "/tools", label: "tools" },
] as const;

/** Asset libraries beyond components, grouped under "resources". */
export const resourcesNav = [
  { href: "/backgrounds", label: "backgrounds" },
  { href: "/animations", label: "animations" },
  { href: "/fonts", label: "fonts" },
  { href: "/icons", label: "icons" },
  { href: "/prompts", label: "prompts" },
] as const;

const byGroup = (group: LibraryGroup, label: string) => ({ href: `/explore?group=${group}`, label });

/** Library groups surfaced in the "components" menu; each opens the library filtered by `group`. */
export const componentsNav = [
  { href: "/components", label: "all components" },
  byGroup("button", "buttons"),
  byGroup("card", "cards"),
  byGroup("hover", "hover effects"),
  byGroup("cursor", "cursors"),
  byGroup("three-d", "3d"),
  byGroup("hero", "heroes"),
  byGroup("section", "sections"),
  byGroup("dashboard", "dashboards"),
] as const;

export const templatesNav = [
  { href: "/templates", label: "websites" },
  { href: "/templates?type=landing-page", label: "landing pages" },
  { href: "/sections", label: "website sections" },
  { href: "/inspiration", label: "inspiration" },
] as const;

export const mobileNav = [
  { href: "/explore", label: "library" },
  { href: "/components", label: "components" },
  { href: "/backgrounds", label: "backgrounds" },
  { href: "/animations", label: "animations" },
  { href: "/fonts", label: "fonts" },
  { href: "/icons", label: "icons" },
  { href: "/prompts", label: "prompts" },
  { href: "/tools", label: "tools" },
  { href: "/templates", label: "templates" },
  { href: "/inspiration", label: "inspiration" },
  { href: "/pricing", label: "pricing" },
] as const;
