import { springEasing, CURVES } from "./easing";
import type { SpringParams } from "./spring";

/**
 * DesignLike's own motion tokens. Springs are the default for anything that
 * answers a user action; the cubic curves are for opacity and colour, where a
 * spring's overshoot has nothing physical to say.
 *
 * src/styles/motion.css carries the same values as CSS custom properties.
 * tests/unit/motion.test.ts fails if the two drift apart, so edit them together
 * (`motionCss()` below prints the file).
 */

export interface SpringToken {
  name: string;
  /** What to use it for. */
  use: string;
  spring: Required<SpringParams>;
}

export const SPRING_TOKENS = {
  /** Buttons, toggles, chips: arrives fast, one small overshoot. */
  snappy: { name: "snappy", use: "Presses, toggles, chips and small controls", spring: { stiffness: 520, damping: 34, mass: 1, velocity: 0 } },
  /** Panels, popovers, cards: unhurried, settles without a visible bounce. */
  soft: { name: "soft", use: "Panels, popovers, cards and menus", spring: { stiffness: 190, damping: 26, mass: 1, velocity: 0 } },
  /** Playful confirmation: a clear overshoot and one rebound. */
  bouncy: { name: "bouncy", use: "Success states, badges and playful confirmation", spring: { stiffness: 300, damping: 14, mass: 1, velocity: 0 } },
  /** Large surfaces: sheets, page transitions, drawers. Heavy and calm. */
  gentle: { name: "gentle", use: "Sheets, drawers and page-sized surfaces", spring: { stiffness: 120, damping: 22, mass: 1.2, velocity: 0 } },
} as const satisfies Record<string, SpringToken>;

export type SpringTokenName = keyof typeof SPRING_TOKENS;

export const CURVE_TOKENS = {
  "out-expo": CURVES.outExpo,
  "out-quart": CURVES.outQuart,
  "in-quart": CURVES.inQuart,
  "in-out-quart": CURVES.inOutQuart,
} as const;

/** Durations for curve-driven transitions, in ms. */
export const DURATION_TOKENS = {
  instant: 90,
  quick: 160,
  moderate: 260,
  deliberate: 420,
  unhurried: 640,
} as const;

/** The resolved CSS value of a spring token. */
export function springToken(name: SpringTokenName) {
  return springEasing(SPRING_TOKENS[name].spring);
}

/** The full motion.css source, generated from the tokens above. */
export function motionCss(): string {
  const lines: string[] = [
    "/*",
    " * DesignLike motion tokens. Generated from src/lib/motion/tokens.ts (motionCss()).",
    " * Springs are CSS linear() easings paired with their settle duration:",
    " *   transition: transform var(--dur-spring-snappy) var(--ease-spring-snappy);",
    " * Under prefers-reduced-motion every duration collapses to a near-instant value,",
    " * so state still changes and transitionend still fires.",
    " */",
    ":root {",
  ];
  for (const key of Object.keys(SPRING_TOKENS) as SpringTokenName[]) {
    const { easing, duration } = springToken(key);
    lines.push(`  --ease-spring-${key}: ${easing};`);
    lines.push(`  --dur-spring-${key}: ${duration}ms;`);
  }
  for (const [key, value] of Object.entries(CURVE_TOKENS)) lines.push(`  --ease-${key}: ${value};`);
  for (const [key, value] of Object.entries(DURATION_TOKENS)) lines.push(`  --dur-${key}: ${value}ms;`);
  lines.push("}", "", "@media (prefers-reduced-motion: reduce) {", "  :root {");
  for (const key of Object.keys(SPRING_TOKENS)) {
    lines.push(`    --ease-spring-${key}: linear(0, 1);`);
    lines.push(`    --dur-spring-${key}: 1ms;`);
  }
  for (const key of Object.keys(DURATION_TOKENS)) lines.push(`    --dur-${key}: 1ms;`);
  lines.push("  }", "}", "");
  return lines.join("\n");
}
