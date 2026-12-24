import type { ListingConfig } from "./listing-page";

export const listings = {
  explore: {
    path: "/explore",
    title: "Explore the library",
    metaTitle: "Explore design resources",
    intro: "Every website concept, section, live component, background and prompt in one place. Filter by what you're building, then preview it live.",
  },
  search: {
    path: "/search",
    title: "Search",
    intro: "Search by name, tag, technology, style, industry or creator.",
    autoFocus: true,
  },
  templates: {
    path: "/templates",
    title: "Website concepts",
    metaTitle: "Website and landing-page concepts",
    intro: "Complete website and landing-page concepts, each with an art direction, a page plan and a build prompt you can hand to your AI coding tool.",
    types: ["website", "landing-page"],
  },
  sections: {
    path: "/sections",
    title: "Website sections",
    intro: "Heroes, navigation, pricing, features and footers, designed to slot into a page you already have.",
    types: ["section"],
  },
  uiComponents: {
    path: "/ui-components",
    title: "UI components",
    intro: "Interface parts with real states and real interaction: buttons, cards, menus and carousels you can tune and copy.",
    types: ["component"],
  },
  components: {
    path: "/components",
    title: "Animated components",
    intro: "Live motion pieces running right here on the page. Open one to change its settings and copy the React, CSS or HTML.",
    types: ["animated-component", "typography", "component"],
  },
  backgrounds: {
    path: "/backgrounds",
    title: "Backgrounds",
    intro: "Generative canvases, gradients and textures that move with intent, and sit still when visitors prefer reduced motion.",
    types: ["background"],
  },
  threeD: {
    path: "/3d",
    title: "3D resources",
    intro: "Spatial pieces where depth earns its place. We keep this shelf small on purpose.",
    types: ["3d"],
  },
  free: {
    path: "/free",
    title: "Free resources",
    intro: "Free to use in personal and commercial work under the DesignLike free licence. No account needed to copy code or prompts.",
    tier: "free",
  },
  premium: {
    path: "/premium",
    title: "Premium resources",
    intro: "Our most complete pieces. Buy once, use in one end product, download whenever you need it.",
    tier: "premium",
  },
  fonts: {
    path: "/fonts",
    title: "Fonts",
    metaTitle: "Free display fonts",
    intro: "Original DesignLike display typefaces, drawn from geometry and free for personal and commercial work. Test each one live, then download OTF and WOFF2.",
    types: ["font"],
  },
} satisfies Record<string, ListingConfig>;
