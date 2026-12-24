import type { PromptEntry } from "@/types/catalog";

export const patchbayDevtool: PromptEntry = {
  slug: "patchbay-devtool",
  title: "Patchbay developer tool landing page build brief",
  summary:
    "A dark, terminal-native launch page for a local-first API mocking CLI, built around a patch-bay hero where coloured cables run into a live terminal.",
  category: "landing-pages",
  style: ["Dark", "Technical", "Terminal"],
  industry: ["Developer tools"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Paste the whole brief into Claude Code, Cursor, ChatGPT or Codex at the root of an empty Next.js App Router project. Replace the product name, install command and feature copy with your own before running it if you are launching a real tool. Ask the assistant to work section by section and to stop after the hero so you can review the cable animation before it continues.",
  expectedOutput:
    "A single-page Next.js landing page with a responsive patch-bay hero (SVG cables plus a typed terminal), an install block with copy, three feature rows, a comparison table, a docs call to action and a footer, all typed, accessible and respecting reduced motion.",
  poster: "patchbay-devtool",
  version: 1,
  updatedAt: "2026-12-08T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior frontend engineer and product designer who has shipped launch pages for command-line tools. You write semantic, typed React, you treat the terminal as a design material rather than a decoration, and you never pad a page with marketing filler.`,
    },
    {
      heading: "Objective",
      body: `Build the launch landing page for Patchbay, a local-first CLI that mocks HTTP and GraphQL APIs from recorded traffic so front-end developers can work offline and in CI without hitting real services. The page has one job: get a developer from "what is this" to "installed and running" in under a minute. Primary conversion is copying the install command; secondary is opening the docs.`,
    },
    {
      heading: "Project context",
      body: `Audience: front-end and full-stack developers who are tired of flaky staging environments. They distrust hype, skim fast, and read code blocks before paragraphs. Patchbay records real requests once ("patchbay record"), then replays them as a local server ("patchbay serve"), with per-route overrides written in plain JSON.

The metaphor is a studio patch bay: every API route is a jack, and you patch cables between your app and either the real service or a recorded mock. Use that metaphor visually, sparingly in copy.

All numbers on the page (stars, download counts, latency figures) are placeholders. Mark them in code with a TODO comment and render them inside a component that takes props, so nobody ships invented stats by accident.`,
    },
    {
      heading: "Visual direction",
      body: `Dark, technical, calm. Think rack-mounted studio hardware photographed under low light: matte panels, small engraved labels, saturated cable colours as the only loud elements.

- The background is a near-black terminal colour with a faint 8px dot grid at 6% opacity, like perforated rack metal.
- Cables are the only colour. Red, amber, green and blue each map to a meaning used consistently across the page: red = real upstream service, amber = recording, green = serving a mock, blue = override.
- Panels have 1px borders and 8px radii, never heavy shadows.
- No stock illustrations, no gradient blobs, no 3D laptops.`,
    },
    {
      heading: "Layout & page structure",
      body: `Single page, max content width 1200px, 24px gutters on mobile, 40px on desktop.

1. Header: wordmark left, links right (Docs, Changelog, GitHub). Sticky, 56px tall, background turns panel colour with a bottom border after 24px of scroll.
2. Hero: two columns on desktop (5/7 split). Left: headline, one-paragraph subhead, install block, secondary link "Read the docs". Right: the patch-bay composition, a 4 by 3 grid of jacks with three curved cables running into a terminal window below the grid.
3. "How it works": three numbered steps, record, patch, serve, each with a 6-line code sample.
4. Feature rows: three alternating rows (text left / code right, then swapped). Topics: offline by default, deterministic CI fixtures, per-route overrides.
5. Comparison table: Patchbay vs hand-written mocks vs a shared staging server, across five rows (setup time, works offline, CI determinism, realism, maintenance).
6. Docs call to action: a wide panel with a short line and two buttons.
7. Footer: licence, links, version string.

Sample headline: "Patch your app into any API, even the ones that are down." Subhead: "Patchbay records real traffic once and replays it as a local server. Your front end keeps working on a plane, in CI and during someone else's outage."`,
    },
    {
      heading: "Components",
      body: `Build these as typed components in src/components:

- InstallBlock: shows a command (prop), a package-manager switcher (npm, pnpm, brew) implemented as a radio group, and a Copy button. Copy uses navigator.clipboard with a textarea fallback and announces "Copied" via an aria-live region. States: default, hover, focus-visible, copied (2s), error ("Copy failed, select the command and copy it manually").
- PatchBay: SVG jack grid plus cables; props for which jacks are patched and cable colours.
- Terminal: window chrome with three dots, a title, and lines typed in sequence; accepts an array of { prompt?: boolean; text: string; tone?: "muted" | "ok" | "warn" }.
- CodeSample: pre/code with a filename tab and a copy button. Plain styled text, no runtime highlighter needed; tokens may be coloured with spans.
- StepCard, FeatureRow, ComparisonTable (real table element with th scope attributes), CtaPanel, SiteHeader, SiteFooter.`,
    },
    {
      heading: "Typography system",
      body: `Two families: a geometric grotesk for display and UI (Inter Tight or similar, loaded with next/font) and a monospace (JetBrains Mono) used only for commands, code and terminal output.

Scale (rem on a 16px base, line-height in parentheses):
- Display: clamp(2.5rem, 5.5vw, 4.25rem) (1.02), weight 600, letter-spacing -0.03em
- H2: 2.25rem (1.1), weight 600, -0.02em
- H3: 1.25rem (1.3), weight 600
- Body large: 1.125rem (1.6)
- Body: 1rem (1.6)
- Small / labels: 0.8125rem (1.45), weight 500
- Code: 0.875rem (1.7), tabular

Sentence case everywhere. Never uppercase small labels.`,
    },
    {
      heading: "Colour",
      body: `Define as CSS custom properties and map them into Tailwind's theme:

- --bg: #0E1116 (page)
- --panel: #161B22 (cards, terminal body, header after scroll)
- --line: #263040 (borders, grid dots at reduced opacity)
- --text: #D7DEE8 (primary text, 13.5:1 on bg)
- --muted: #8B96A8 (secondary text, check it stays above 4.5:1 on panel)
- --red: #FF5F56 (real upstream)
- --amber: #FFBD2E (recording)
- --green: #27C93F (serving mock)
- --blue: #4EA8FF (override, links, focus ring)

Primary button: green background with #0E1116 text. Focus ring: 2px #4EA8FF with 2px offset. Never put cable colours behind body text.`,
    },
    {
      heading: "Interaction",
      body: `- Hovering or focusing a feature row highlights the matching cable in the hero (shared state via a small context), and dims the others to 35% opacity. This is a progressive enhancement; the page reads fine without it.
- The package-manager switcher updates the install command and remembers the choice in localStorage (guard for SSR).
- Code samples have copy buttons with the same feedback as InstallBlock.
- Header links get an underline offset 4px on hover. Buttons translate 1px down on active.
- The comparison table stays readable without hover states; on mobile it scrolls horizontally inside a labelled region with a visible scroll hint.`,
    },
    {
      heading: "Animation sequence",
      body: `Hero only; the rest of the page is still apart from hover feedback.

1. 0ms: jacks fade in, staggered 30ms per jack, 240ms each, ease cubic-bezier(0.2, 0.8, 0.2, 1).
2. 400ms: three cables draw in using stroke-dashoffset over 700ms each, staggered 180ms, same easing.
3. 1200ms: terminal types "patchbay serve --port 4010" at 28ms per character, then prints four status lines, 120ms apart (example: "GET /api/orders, mock, 3ms").
4. After that, a slow signal pulse (a small dot) travels along the green cable every 4s.

With prefers-reduced-motion: render the final state immediately, no typing, no pulse. Pause the pulse when the hero is off-screen (IntersectionObserver) or the document is hidden.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.

- Under 640px: hero stacks, headline first, patch bay scaled to full width with a 3 by 2 jack grid and two cables; terminal shows only the last three lines. Feature rows stack text above code. Install switcher becomes a full-width segmented control.
- 640 to 1023px: hero still stacked but patch bay keeps the full 4 by 3 grid; two-column step cards.
- 1024px and up: two-column hero, three-column steps, alternating feature rows.
- 1440px and up: cap width at 1200px, increase vertical section spacing from 96px to 128px.

Code blocks never cause page-level horizontal scroll; they scroll within themselves.`,
    },
    {
      heading: "Accessibility",
      body: `- The patch-bay SVG is decorative: aria-hidden, with the meaning described in the hero copy.
- The animated terminal has a visually hidden full transcript; the typed version is aria-hidden so screen readers don't hear it character by character.
- Cable colour meaning is never colour alone: each cable has a small text label at its jack ("live", "recording", "mock", "override").
- The package-manager switcher is a real radio group with a legend; arrow keys move between options.
- Skip link to main content, one h1, logical heading order, visible focus on every control, all targets at least 44 by 44px.
- Contrast meets WCAG 2.2 AA throughout; muted text checked against both bg and panel.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, React Server Components by default; only InstallBlock, CodeSample copy buttons, the cable highlight context and the Terminal animation are client components.
- TypeScript strict, no any. Tailwind CSS with tokens from the Colour section in the theme.
- Fonts via next/font, no external CSS requests. No animation library; CSS transitions plus a small requestAnimationFrame loop for the pulse are enough.
- No analytics, no third-party embeds. Lighthouse performance 95+ on mobile.
- Export page metadata (title, description, Open Graph) from the page file.`,
    },
    {
      heading: "Expected deliverables",
      body: `- app/page.tsx composing the sections, plus app/layout.tsx with fonts and metadata.
- Components listed above in src/components, each in its own file.
- A tokens section in the global stylesheet.
- A short README section explaining which numbers are placeholders and where to change the install command.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The install command can be copied by mouse, keyboard and touch, with an announced confirmation and a clear error state.
- Hero animation runs once, completes within 2.5s, and is fully replaced by the final frame under reduced motion.
- No horizontal page scroll at 320px wide.
- Every cable colour has a text label; the comparison table is a semantic table.
- tsc and eslint pass with no errors; no console warnings on load.
- All statistics are visibly marked as placeholders in code and none are presented as real figures.`,
    },
  ],
};
