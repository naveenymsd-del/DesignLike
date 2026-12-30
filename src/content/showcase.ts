/**
 * Owner-curated order for the library's default ("featured") sort and the home page:
 * these pieces come first, best first, in exactly this order. Everything else follows.
 */
export const SHOWCASE: readonly string[] = [
  "afterhours-city-website",
  "living-bust-hero",
  "span-house-website",
  "pottery-studio-website",
  "hitec-city-live-hero",
  "aerial-court-hero",
  "aerial-lawn-hero",
  "air-traffic",
  "weather-station",
  "holo-globe-hero",
  "photographer-portfolio-website",
  "jewellery-house-website",
  "strength-club-website",
  "swipe-set",
  "perpetual-calendar-picker",
  "cobalt-monolith-hero",
  "conveyor-checkout",
  "typewriter-signup",
  "wick-lanternwake-hero",
  "storybook-journey-hero",
  "neighbourhood-cafe-website",
  "lenticular",
  "liquid-glass-hero",
  "mascot-builder-studio",
  "meltdown-loop-hero",
  "daydream-editorial-hero",
  "glade-sign-hero",
  "glass-orb",
  "glass-perfume",
  "iso-town-hero",
  "tilt-card-3d",
];

/** Pieces taken off the site (owner decision). Filtered out of every catalogue read. */
export const RETIRED: ReadonlySet<string> = new Set([
  "creator-intro-hero",
  "crimson-studio-hero",
  "ferrofluid-button",
  // Replaced by the coded selvedge-atelier-website template.
  "selvedge-atelier",
  // 2026-12-29 audit: cartoonish, sparse or showing placeholder content
  "clay-toys-hero",
  "character-wave",
  "chalk",
  "cloth-banner",
  "curtain-reveal",
  "crystal-geode",
  "magnetic-text",
  "lost-404",
  "paper-crane",
  "origami",
  "pool-float-button",
  "sunflower-button",
  "lantern-buddy-card",
  "lanyard-badge",
  "rolodex",
  "contact-sheet-team-grid",
  "domino-grid",
  "aquarium-glass-button",
  "index-card-footer",
  "split-ledger-faq",
  "plate-figures-stats",
  "quiet-launch-hero",
]);

const rank = new Map(SHOWCASE.map((slug, i) => [slug, i]));

/** Position in the showcase, or Infinity when the piece isn't in it. */
export function showcaseRank(slug: string): number {
  return rank.get(slug) ?? Number.POSITIVE_INFINITY;
}
