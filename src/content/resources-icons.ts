import type { Resource } from "@/types/catalog";
import { studio } from "./creators";
import { quireIcons } from "@/components/icons/registry";
import { animatedDefs } from "@/components/icons/animated";

const LAUNCH = "2026-12-22T00:00:00.000Z";

/**
 * Quire, DesignLike's own icon family, as a free catalogue resource. The ZIP is
 * generated from src/components/icons by the download route, the same archive the
 * /icons browser builds, so the listing and the tool can never ship different files.
 */
export const iconResources: Resource[] = [
  {
    slug: "quire-icons",
    title: "Quire icon family",
    summary: `${quireIcons.length} original icons on one 24 px grid, outline and solid, with ${animatedDefs.length} that animate on hover.`,
    description: `Quire is the icon family DesignLike draws its own interface with. Every glyph was drawn for this set on a 24 px grid with 2 px padding, a 1.5 stroke and round caps and joins. Corners follow one soft-corner rule (radius 3 for containers, 2 for parts, 1 for details), and secondary parts such as lids, badges, handles and trays float a clear 1.5 off the main shape, which gives the family its light, assembled-from-parts character.

The set covers interface essentials (arrows, chevrons, menus, search, settings, files, commerce, people, security) and the tools of design work: bezier handles, artboards, grid guides, kerning, colour picker, gradient, components, 3D cube, motion curve and prompt.

Solid versions are true single-colour silhouettes with knocked-out details, so they work on any background. ${animatedDefs.length} icons come with a CSS micro-animation: the bell rings, the tick draws on, the trash lid lifts, the menu morphs into a close mark. They play on hover or focus, rest otherwise, and switch off under prefers-reduced-motion.

Browse, recolour and copy single icons as SVG or JSX at /icons. The download contains every outline, solid and animated SVG with the licence.`,
    type: "icon-set",
    category: "icons",
    tags: ["icons", "svg", "outline", "solid", "animated icons", "ui", "react"],
    tech: ["SVG", "React", "TypeScript", "CSS"],
    styles: ["Outline", "Solid"],
    industries: [],
    tone: "both",
    animation: ["hover", "micro-interaction"],
    tier: "free",
    license: "dl-free",
    creator: studio,
    preview: { kind: "poster", key: "quire-icons" },
    files: [{ name: "quire-icons.zip", description: `${quireIcons.length * 2 + animatedDefs.length} SVG files (outline, solid, animated) and LICENSE.txt`, source: "library" }],
    featured: true,
    sample: true,
    publishedAt: LAUNCH,
    updatedAt: LAUNCH,
    compatibility: ["SVGs use currentColor and work in every modern browser, Figma, Sketch and Illustrator. Animated SVGs animate when inlined in HTML."],
  },
];
