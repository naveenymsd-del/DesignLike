import type { PromptEntry } from "@/types/catalog";

export const figmaFrameHandoff: PromptEntry = {
  slug: "figma-frame-handoff",
  title: "Design-to-code handoff from a Figma frame description",
  summary: "Turn a structured written description of a Figma frame into production components mapped to your existing tokens, with every assumption flagged.",
  category: "prompts",
  style: ["Systematic", "Precise"],
  industry: ["Any", "Product teams"],
  targetTools: ["Claude Code", "Cursor", "Codex"],
  stack: ["React", "TypeScript", "Tailwind CSS"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  instructions:
    "Use this when you cannot or do not want to connect a design tool directly. Fill in the frame description template in Project context (copy values from Figma's inspect panel), then paste the whole prompt into Claude Code, Cursor or Codex inside the target repository so the AI can read your existing tokens and components.",
  expectedOutput:
    "A token-mapping table from design values to your existing tokens, a list of mismatches and assumptions to confirm, and the implemented component or screen reusing your existing components, with states, responsive rules and a short review checklist.",
  sections: [
    {
      heading: "Role",
      body: `You are a design engineer who sits between design and development. You implement frames faithfully, but you treat the codebase's tokens and components as the source of truth and the design file as intent. When the two disagree, you say so instead of hard-coding a new value.`,
    },
    {
      heading: "Objective",
      body: `Implement the frame I describe below in this repository. Do it in three steps, and show the output of each:
1. Read the codebase: find the design tokens (CSS variables, Tailwind theme, a tokens file) and the existing UI components.
2. Map every value in my description to an existing token or component, and list anything that does not map.
3. Implement the frame using only mapped tokens and existing components, creating new components only where none fit.`,
    },
    {
      heading: "Project context",
      body: `I will describe the frame using this template. Fill in what you can from it and ask about anything essential that is missing, in one list, before step 3.

Frame
- Name and purpose: (for example "Settings / Notifications, lets users choose email and push preferences")
- Frame size: (for example 1440 by 1024 desktop, 390 by 844 mobile, list each provided frame)
- Auto layout of the root: direction, padding, gap, alignment

Layers, top to bottom, one line each, indented for nesting:
- Layer name, type (frame, text, instance, rectangle, vector), component name and variant if an instance
- Size behaviour: fixed, hug or fill, and any min or max width
- Auto layout: direction, padding (top right bottom left), gap, alignment
- Fill, stroke (colour, width, position), radius, effects (shadow x, y, blur, spread, colour)
- Text: content, font family, size, line height, weight, letter spacing, colour, and the text style name if one is applied
- Variables or styles applied: write the Figma variable or style name if visible (for example color/surface/raised)

States and behaviour
- Interactive elements and their states (hover, pressed, focus, disabled, error, loading, empty)
- Prototype notes: what happens on click, any transitions and durations
- Content rules: max lengths, truncation, plural forms

Responsive notes
- Which frames are provided, and what should happen between them`,
    },
    {
      heading: "Visual direction",
      body: `Fidelity rules:
- Match layout, spacing rhythm, hierarchy and states exactly.
- Match colours and type via tokens. If a design value is within a small tolerance of an existing token (colour delta E under 2, spacing within 2px, font size within 1px), use the token and list it as "snapped".
- If a value is far from any token, do not invent a new hard-coded value. List it as "unmapped" with the nearest token and ask whether to use the nearest token or add a new one.
- Ignore Figma-only artefacts: layer names like "Frame 1234", hidden layers, absolute positions inside auto layout, and fixed heights on text containers that should hug.`,
    },
    {
      heading: "Layout & page structure",
      body: `Translate auto layout to CSS directly:
- Horizontal auto layout becomes flex-row; vertical becomes flex-col; gap becomes gap; padding becomes padding.
- "Fill container" becomes flex-1 or w-full; "Hug contents" becomes the default auto size; "Fixed" keeps a width only when it is a real constraint (an icon, an avatar, a sidebar), otherwise use max-width.
- Space between becomes justify-between.
- Wrap becomes flex-wrap; grids of equal cards become CSS grid with auto-fill and a minmax based on the card's min width.
- Absolute-positioned layers inside auto layout become relative or absolute only when overlapping is intended (badges on avatars, overlays).
Use semantic elements for structure: header, nav, main, section with headings, form, fieldset, ul for repeated items.`,
    },
    {
      heading: "Components",
      body: `For each Figma instance, find the matching code component by name and purpose. Produce a mapping table with columns: Figma component and variant, code component and props, notes. Examples of expected mappings: Button / Primary / Medium to Button variant="primary" size="md"; Input / Error to Field with error prop.

If a design component has no code match, propose the smallest new component, its props (typed), and where it should live, and confirm before building it if it is used in more than one place.`,
    },
    {
      heading: "Typography system",
      body: `Map each text layer to an existing text style or utility combination (size, line height, weight, tracking) by role (heading, body, label, caption). If the design uses a font size not on the scale, snap to the nearest step and list it. Use rem units for font sizes. Do not set fixed heights on text containers; allow content to wrap. Respect the content rules for truncation with line-clamp only where the design specifies it.`,
    },
    {
      heading: "Colour",
      body: `Produce a colour mapping table: design hex or variable name, the token used, and the status (exact, snapped, unmapped). Prefer semantic tokens (surface, text-secondary, border-subtle, action-primary) over primitives. Check that each text and background pair you implement reaches 4.5:1 (3:1 for large text and UI boundaries); flag any design pair that fails, with its ratio.`,
    },
    {
      heading: "Interaction",
      body: `Implement every state listed in the description. If a state is missing for an interactive element, implement a sensible default using existing component states and list it under assumptions. Translate prototype transitions to CSS transitions using existing motion tokens; if the design says "smart animate 300ms ease out", use the nearest duration and easing tokens. Never remove focus styles to match a static frame.`,
    },
    {
      heading: "Responsive behaviour",
      body: `If only one frame is provided, implement it at that size and derive the others: describe the layout you chose at 390px, 768px and 1280px before coding. If several frames are provided, use the project's breakpoints and choose the transition point between frames explicitly. Prefer fluid layouts (min, max, clamp, grid auto-fill) to many breakpoint overrides.`,
    },
    {
      heading: "Accessibility",
      body: `Add what static frames cannot show: labels for inputs, accessible names for icon buttons, heading levels that follow the page outline (not the visual size), alt text for meaningful images, keyboard behaviour for custom controls, aria-live for async results, and a reduced-motion fallback for any transition.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Use the project's existing stack, conventions and file structure; read two neighbouring components first and match their style.
- TypeScript strict, no any, no inline styles except for dynamic values, no new dependencies without asking.
- No hard-coded hex, pixel spacing or duration that is not a token, except where listed and approved as unmapped.
- Keep the component presentational; data fetching stays where the project already does it.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. A one-paragraph summary of the tokens and components you found.
2. The component mapping table, colour mapping table and typography mapping.
3. A list of assumptions and unmapped values awaiting my decision.
4. The implementation, with a story, example page or test that renders every state.
5. A review checklist a designer can use to compare the build with the frame.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Every visual value in the implementation traces to a token or an approved exception.
- Every interactive state in the description is implemented and reachable by keyboard.
- The layout holds from 320px to 1440px without overflow.
- The assumptions list is complete: nothing was silently invented.
- Lint and type checks pass.`,
    },
  ],
  poster: "figma-frame-handoff",
  version: 1,
  updatedAt: "2026-12-11T09:00:00.000Z",
};
