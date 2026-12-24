/**
 * Marketplace product configuration for `npm run products:build`.
 *
 * Edit this file to change how DesignLike library pieces are grouped into
 * sellable bundles, how bundles are priced, and which pieces are sold alone.
 * Nothing here is uploaded anywhere: the build only writes files to /products.
 */
import type { LibraryGroup } from "@/types/catalog";

export interface BundleMatch {
  /** Set folder names under src/library/sets ("core" = src/library/entries). */
  sets?: string[];
  /** Library groups. Combined with `sets` using AND when both are given. */
  groups?: LibraryGroup[];
  /** Extra entry keys to include regardless of set/group. */
  keys?: string[];
  /** Entry keys to leave out. */
  excludeKeys?: string[];
}

export interface BundleConfig {
  slug: string;
  title: string;
  /** One plain sentence describing the bundle. */
  tagline: string;
  match: BundleMatch;
  /** Marketplace tags (keep to 10–15). Entry tags are appended when there is room. */
  tags: string[];
  /** Optional fixed price in USD, e.g. 49. Otherwise the discount rule is used. */
  priceUsd?: number;
}

export interface ProductsConfig {
  version: string;
  releaseDate: string;
  /** Bundle price = sum of members' catalogue prices × this factor (the brief asks for 50–60%). */
  bundleFactor: number;
  /** Floor for bundle prices in USD. */
  minBundlePriceUsd: number;
  /** Bundles need at least this many members to be built. */
  minBundleMembers: number;
  /** Sell every premium entry as its own product too. */
  singlesForPremium: boolean;
  /** Any set folder not matched by a bundle below gets its own bundle automatically. */
  autoBundleUnmatchedSets: boolean;
  /** Titles for sets that are bundled automatically (folder name -> title). */
  autoSetTitles: Record<string, string>;
  /** How buyers get help. Shown in README, LICENSE and listings. */
  supportLine: string;
  siteName: string;
}

export const productsConfig: ProductsConfig = {
  version: "1.0.0",
  releaseDate: "2026-12-23",
  bundleFactor: 0.55,
  minBundlePriceUsd: 9,
  minBundleMembers: 2,
  singlesForPremium: true,
  autoBundleUnmatchedSets: true,
  autoSetTitles: {
    icons: "Icon Set",
    fonts: "Display Fonts",
    animations: "Animation Pack",
  },
  supportLine: "Questions? Message us through the store page you bought from.",
  siteName: "DesignLike",
};

export const bundles: BundleConfig[] = [
  {
    slug: "tactile-buttons",
    title: "Tactile Buttons",
    tagline: "Buttons built around real objects and materials, each with a press you can feel.",
    match: { groups: ["button"], sets: ["signature-ui", "core"] },
    tags: ["buttons", "react", "ui components", "micro-interactions", "animation", "html css js", "canvas"],
  },
  {
    slug: "signature-cursors",
    title: "Signature Cursors",
    tagline: "Custom cursors with a physical idea behind each one: ink, chalk, rope, torchlight.",
    match: { groups: ["cursor"] },
    tags: ["cursor", "custom cursor", "react", "pointer effects", "animation", "canvas", "html css js"],
  },
  {
    slug: "hover-effects",
    title: "Hover Effects",
    tagline: "Hover and reveal effects for links, images and cards.",
    match: { groups: ["hover"] },
    tags: ["hover effects", "react", "image reveal", "links", "animation", "css", "html css js"],
  },
  {
    slug: "cards",
    title: "Cards",
    tagline: "Animated cards modelled on tickets, sleeves, specimen jars and other paper objects.",
    match: { groups: ["card"] },
    tags: ["cards", "react", "ui components", "3d cards", "animation", "html css js"],
  },
  {
    slug: "3d-objects",
    title: "3D Objects",
    tagline: "Real-time 3D objects for the web, rendered with three.js or WebGL.",
    match: { groups: ["three-d"] },
    tags: ["3d", "three.js", "webgl", "react", "hero visuals", "animation", "html css js"],
  },
  {
    slug: "story-widgets",
    title: "Story Widgets",
    tagline: "Small interface moments with a story: upload tubes, wax-seal saves, vault-dial codes.",
    match: { sets: ["story-widgets"] },
    tags: ["ui widgets", "react", "micro-interactions", "404 page", "otp input", "animation", "html css js"],
  },
  {
    slug: "everyday-controls",
    title: "Everyday Controls",
    tagline: "Buttons, loaders, swipes and dials that turn routine actions into something to enjoy.",
    match: { sets: ["everyday-controls"] },
    tags: ["ui controls", "loaders", "buttons", "react", "micro-interactions", "animation", "html css js"],
  },
  {
    slug: "hero-sections",
    title: "Hero Sections",
    tagline: "Full-width animated hero sections, each built around one real-world object.",
    match: { sets: ["heroes-sections"], groups: ["hero"] },
    tags: ["hero section", "landing page", "react", "website sections", "animation", "html css js"],
  },
  {
    slug: "website-sections",
    title: "Website Sections",
    tagline: "Pricing, FAQ, stats, features, testimonials and footer sections with a concept each.",
    match: { sets: ["heroes-sections"], groups: ["section"] },
    tags: ["website sections", "pricing table", "faq", "footer", "testimonials", "react", "html css js"],
  },
  {
    slug: "dashboards",
    title: "Dashboards",
    tagline: "Themed dashboard layouts with sample data, from mission control to a greenhouse.",
    match: { groups: ["dashboard"] },
    tags: ["dashboard", "admin ui", "data visualisation", "react", "ui kit", "html css js"],
  },
  {
    slug: "backgrounds",
    title: "Backgrounds",
    tagline: "Animated WebGL and canvas backgrounds for heroes and full-screen sections.",
    match: { groups: ["background"] },
    tags: ["backgrounds", "webgl", "shader", "gradient", "hero background", "react", "html css js"],
  },
  {
    slug: "typography-effects",
    title: "Typography Effects",
    tagline: "Kinetic type effects for headlines: morphing, splitting, magnetic and glitch type.",
    match: { groups: ["typography"] },
    tags: ["typography", "text animation", "kinetic type", "headline", "react", "html css js"],
  },
  {
    slug: "interactive-effects",
    title: "Interactive Effects",
    tagline: "Pointer-driven effects, reveals and transitions for images and layouts.",
    match: { groups: ["interactive", "effect", "transition"], sets: ["core"] },
    tags: ["interactive", "page transitions", "image effects", "react", "animation", "html css js"],
  },
  {
    slug: "illustrated-scenes",
    title: "Illustrated Scenes",
    tagline: "Illustrated hero scenes drawn in code.",
    match: { sets: ["illustrated-scenes"] },
    tags: ["illustration", "hero section", "svg", "react", "animation", "html css js"],
  },
  {
    slug: "editorial-heroes",
    title: "Editorial Heroes",
    tagline: "Editorial hero sections with large type and a sculptural 3D centrepiece.",
    match: { sets: ["editorial-heroes"] },
    tags: ["hero section", "editorial", "3d", "three.js", "react", "html css js"],
  },
];
