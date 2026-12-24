import type { PromptEntry } from "@/types/catalog";

export const designSystemFoundations: PromptEntry = {
  slug: "design-system-foundations",
  title: "Design-system foundations from scratch",
  summary: "Generate a token-driven foundation layer (colour, type, space, radius, elevation, motion) plus five core components and a living reference page.",
  category: "prompts",
  style: ["Systematic", "Minimal"],
  industry: ["Any", "SaaS"],
  targetTools: ["Claude Code", "Cursor", "Codex", "ChatGPT"],
  stack: ["React", "TypeScript", "Tailwind CSS", "CSS custom properties"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Fill in the three blanks in Project context (product name, brand colour, tone) before pasting. Run it in an empty folder or a fresh Next.js app so the AI can create files. If you already have a brand guide, paste its colours and fonts under Project context and tell the AI to treat them as fixed.",
  expectedOutput:
    "A tokens file (CSS custom properties plus a Tailwind theme mapping), five accessible core components with all states, a foundations reference page that renders every token, and a short usage guide explaining naming rules and how to add a token.",
  sections: [
    {
      heading: "Role",
      body: `You are a design-systems engineer who has built foundations used by several product teams. You think in tokens first, components second, and you name things by purpose ("surface", "text-muted", "action") rather than by value ("grey-200"). You write the smallest system that can grow.`,
    },
    {
      heading: "Objective",
      body: `Create the foundation layer of a design system for the product described below:
- a two-tier token set (primitive values, then semantic aliases) for colour, typography, spacing, radius, elevation, motion and focus
- light and dark themes driven only by swapping semantic aliases
- five core components built only from semantic tokens: Button, Input (with Field label, hint and error), Card, Badge, Dialog
- a foundations page that renders every token so designers and engineers can check them visually
No component may contain a raw hex value, pixel size or duration that is not a token.`,
    },
    {
      heading: "Project context",
      body: `Product name: [your product]
Primary brand colour: [hex, for example #3A4BFF]
Tone in three words: [for example calm, precise, warm]

If any of these are blank, use: product "Fieldnote", brand #3A4BFF, tone "calm, precise, warm", and say so at the top of your answer.

Assume the system will be used for a web application with dense data views and some marketing pages, so it needs both compact and comfortable density.`,
    },
    {
      heading: "Visual direction",
      body: `Quiet, legible and confident. Neutral surfaces carry most of the interface; the brand colour is reserved for primary actions, focus and selected states, so it keeps its meaning. Use one warm accent (derive it as the brand hue rotated about 150 degrees, desaturated) for highlights and premium or "new" states. Corners are soft but not bubbly. Shadows are subtle and slightly tinted toward the brand hue rather than pure black.`,
    },
    {
      heading: "Typography system",
      body: `Use a single variable sans for UI (Inter, IBM Plex Sans or the system stack) and an optional display face for marketing headings only. Monospace is for code only.

Type scale, base 16px, ratio 1.25 (major third). Name tokens by role:
- text-xs 12px / 16px line height
- text-sm 14px / 20px
- text-base 16px / 24px
- text-lg 20px / 28px
- text-xl 25px / 32px
- text-2xl 31px / 38px, letter-spacing -0.01em
- text-3xl 39px / 44px, letter-spacing -0.015em
- text-4xl 49px / 52px, letter-spacing -0.02em

Weights: 400 body, 500 UI labels and buttons, 600 headings. Never use 300 below 20px. Enable tabular numerals (font-variant-numeric: tabular-nums) in tables and data. Body measure: 60 to 75 characters.`,
    },
    {
      heading: "Colour",
      body: `Primitives: generate an 11-step ramp (50, 100, 200 … 900, 950) for neutral, brand, accent, success, warning and danger. Build them in OKLCH so steps are perceptually even; keep chroma lower at the extremes. Output each primitive as a hex fallback with the OKLCH value in a comment.

Semantic aliases (light theme values in brackets as guidance):
- surface-page [neutral-50], surface-raised [white], surface-sunken [neutral-100]
- text-primary [neutral-900], text-secondary [neutral-600], text-disabled [neutral-400], text-on-action [white]
- border-default [neutral-300], border-subtle [neutral-200], border-strong [neutral-500]
- action-primary [brand-600], action-primary-hover [brand-700], action-primary-pressed [brand-800]
- focus-ring [brand-500]
- status-success, status-warning, status-danger, each with a -subtle background variant

Dark theme: remap the same aliases (surface-page neutral-950, text-primary neutral-50, action-primary brand-400 and so on). Never invert by formula; choose each value.

Contrast requirements, verify and print the ratio for each pair: text-primary and text-secondary on every surface at least 4.5:1; text-on-action on action-primary at least 4.5:1; border-default and focus-ring against surface-page at least 3:1.`,
    },
    {
      heading: "Components",
      body: `Build each component with every state shown on the foundations page.

Button: variants primary, secondary (outline), ghost, danger; sizes sm (32px high), md (40px), lg (48px); states default, hover, pressed, focus-visible, disabled, loading (spinner plus "Saving…" text, aria-busy). Optional leading icon. Minimum target 24 by 24 px; md and lg meet 44px with padding.

Input and Field: label above, optional hint below, error replaces hint with an icon and text, linked via aria-describedby; states default, hover, focus, invalid, disabled, read-only. Heights match Button sizes so they align in a row.

Card: surface-raised, radius-lg, border-subtle, elevation-1; optional header, media, footer slots. If the whole card is a link, only one interactive element (the title link with a stretched pseudo-element).

Badge: neutral, brand, success, warning, danger; always text, never colour alone; sm and md.

Dialog: native dialog element, title required, focus moves to the first field or the title, Escape closes, focus returns to the trigger, backdrop with 50% neutral-950.`,
    },
    {
      heading: "Layout & page structure",
      body: `Spacing scale on a 4px base: space-0 0, space-1 4px, space-2 8px, space-3 12px, space-4 16px, space-5 20px, space-6 24px, space-8 32px, space-10 40px, space-12 48px, space-16 64px, space-24 96px.

Radius: radius-sm 4px (badges, checkboxes), radius-md 8px (inputs, buttons), radius-lg 14px (cards, dialogs), radius-full 999px (pills, avatars).

Elevation: elevation-0 none, elevation-1 for cards, elevation-2 for popovers, elevation-3 for dialogs. Each is a two-layer shadow (a 1px crisp line plus a soft blur).

Breakpoints: sm 640px, md 768px, lg 1024px, xl 1280px. Container max width 1200px with gutters of clamp(16px, 4vw, 32px).

Foundations page structure: Colour (primitive ramps, then semantic aliases shown on their real surfaces with contrast ratios), Typography (each step with its token name and a sample), Spacing (bars), Radius, Elevation, Motion (buttons that replay each easing), Components (every state of every component in a grid), with a theme toggle at the top.`,
    },
    {
      heading: "Animation sequence",
      body: `Motion tokens:
- duration-instant 80ms (colour changes on hover)
- duration-fast 140ms (buttons, toggles)
- duration-base 220ms (popovers, menus)
- duration-slow 360ms (dialogs, drawers)
- ease-standard cubic-bezier(0.2, 0, 0, 1)
- ease-enter cubic-bezier(0, 0, 0, 1)
- ease-exit cubic-bezier(0.3, 0, 1, 1)

Dialog enter: backdrop opacity 0 to 1 over duration-base; panel opacity 0 to 1 and translateY 8px to 0 over duration-slow with ease-enter. Exit uses duration-base with ease-exit. Under prefers-reduced-motion, durations drop to 0ms except opacity, which keeps duration-fast.`,
    },
    {
      heading: "Accessibility",
      body: `- Focus: a single focus-ring token applied with :focus-visible as a 2px outline plus 2px offset; never removed without replacement.
- All components keyboard-operable with the native element semantics.
- Disabled buttons keep enough contrast to be read (text-disabled at least 3:1) and are paired with an explanation nearby when the reason is not obvious.
- Status is never conveyed by colour alone.
- Respect prefers-reduced-motion and prefers-color-scheme (default theme follows the OS, toggle overrides and persists in localStorage).`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Tokens live in one CSS file as custom properties on :root and [data-theme="dark"]. Semantic tokens reference primitives with var().
- Tailwind 4: map semantic tokens in an @theme block so utilities like bg-surface-raised and text-secondary exist. Do not expose primitives as utilities, so components cannot bypass semantics.
- Components in React with TypeScript strict mode, no any, props typed, forwarded refs where useful, className merged last.
- No component library dependencies. lucide-react is allowed for icons.
- Also export the tokens as a typed TypeScript object (tokens.ts) generated from the same source, so charts and canvas code can read them.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. tokens.css (primitives, semantic light, semantic dark) and the Tailwind @theme mapping.
2. tokens.ts typed export.
3. components/Button.tsx, Field.tsx (Field plus Input), Card.tsx, Badge.tsx, Dialog.tsx.
4. A foundations page route rendering everything above.
5. A one-page usage guide: naming rules, when to add a primitive versus a semantic token, and a checklist for new components.
6. A contrast table listing each semantic text and border pair with its ratio in both themes.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Searching the components folder for "#" followed by hex digits, "px" literals outside tokens, or "ms" literals returns nothing.
- Switching data-theme changes every surface, text and border with no hard-coded leftovers.
- Every contrast pair in the table passes the stated minimum in both themes.
- Every component state is visible on the foundations page and reachable by keyboard.
- TypeScript compiles with strict mode and no errors.`,
    },
  ],
  poster: "design-system-foundations",
  version: 1,
  updatedAt: "2026-12-08T09:00:00.000Z",
};
