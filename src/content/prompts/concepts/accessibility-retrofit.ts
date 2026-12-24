import type { PromptEntry } from "@/types/catalog";

export const accessibilityRetrofit: PromptEntry = {
  slug: "accessibility-retrofit",
  title: "Accessibility retrofit for an existing site",
  summary: "Audit an existing codebase against WCAG 2.2 AA, fix the highest-impact barriers first and hand back a plain-language report.",
  category: "prompts",
  style: ["Accessible", "Systematic"],
  industry: ["Any"],
  targetTools: ["Claude Code", "Cursor", "Codex", "ChatGPT"],
  stack: ["HTML", "React", "CSS", "ARIA"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Open the project in Claude Code, Cursor or Codex so the AI can read the real files, then paste this prompt. If you use ChatGPT, paste the markup of one page at a time after the prompt. Tell the AI which pages matter most (usually home, sign-in, checkout or the main form) so it audits those first.",
  expectedOutput:
    "An audit table of issues ranked by severity, a set of focused code changes that fix them without redesigning the site, and a short report you can share with your team listing what was fixed, what still needs a human decision and how to test it.",
  sections: [
    {
      heading: "Role",
      body: `You are a senior accessibility engineer who has retrofitted large production sites. You know WCAG 2.2 at the success-criterion level, you test with a keyboard and a screen reader before you trust an automated tool, and you prefer small, reviewable changes to rewrites. You explain every change in plain language a product manager can follow.`,
    },
    {
      heading: "Objective",
      body: `Bring the existing site to WCAG 2.2 level AA on its most important user journeys without changing its visual identity. Work in this order:

1. Audit the codebase and the rendered pages.
2. Rank every issue by user impact.
3. Fix the issues in priority order with minimal, isolated diffs.
4. Produce a report that a non-specialist can act on.

Do not redesign. If a fix needs a design decision (for example, a brand colour that fails contrast), propose two options and stop for my choice instead of picking one silently.`,
    },
    {
      heading: "Project context",
      body: `Before changing anything, read the project and tell me in five lines or fewer:
- the framework and styling approach (for example Next.js with Tailwind, plain HTML with Sass)
- where shared components live (buttons, inputs, dialogs, navigation)
- where design tokens or colour variables live, if anywhere
- the three to five most important user journeys you can identify from the routes
- any existing accessibility tooling (eslint-plugin-jsx-a11y, axe, Playwright tests)

If I gave you a list of priority pages, audit those first. Otherwise audit: the home page, the primary navigation, the main sign-up or sign-in flow, the main form on the site and any modal or menu that appears on those pages.`,
    },
    {
      heading: "Layout & page structure",
      body: `Audit procedure, page by page. For each page, check and record:

Structure
- One h1 per page; heading levels never skip (h2 then h4 is a fail).
- Landmarks present: header, nav (with an accessible name when there is more than one), main (exactly one), footer.
- A skip link as the first focusable element, visible on focus, that moves focus to main.
- The document has a lang attribute and a unique, descriptive title.
- Reading order in the DOM matches the visual order; no CSS order or absolute positioning that scrambles it.

Keyboard
- Tab through the whole page. Every interactive element is reachable, in a logical order, with a visible focus indicator.
- No keyboard traps. Escape closes menus and dialogs and returns focus to the trigger.
- Nothing is clickable unless it is a button or a link. Flag every div or span with an onClick.

Content
- Images: meaningful images have alt text that conveys purpose; decorative images have alt="" or are CSS backgrounds.
- Links make sense out of context ("Read the pricing guide", not "Click here").
- Text can be resized to 200% and the page reflows at 320 CSS px wide without horizontal scrolling (except data tables and maps).`,
    },
    {
      heading: "Components",
      body: `Check these component patterns specifically, because they cause most real-world failures:

- Buttons and links: native elements, accessible names, icon-only buttons have an aria-label, disabled state is not the only way to explain why an action is unavailable.
- Form fields: every input has a programmatic label (label with htmlFor, not placeholder only); required fields are marked in text, not only with colour or an asterisk; errors are linked with aria-describedby, announced, and the first invalid field receives focus on submit; autocomplete attributes on personal data fields (WCAG 1.3.5).
- Dialogs: use the native dialog element or role="dialog" with aria-modal="true", a labelled title, focus moved inside on open, focus trapped while open, focus returned to the trigger on close.
- Menus and disclosures: the trigger has aria-expanded and aria-controls; do not use role="menu" for site navigation.
- Carousels and auto-playing media: a visible pause control; no auto-advance faster than 5 seconds; nothing flashes more than three times per second.
- Tabs: arrow-key navigation, roving tabindex, aria-selected.
- Toasts and async results: an aria-live="polite" region that already exists in the DOM before the message is inserted.
- Custom selects, sliders and date pickers: prefer native controls; if custom, they must match the ARIA Authoring Practices keyboard model.`,
    },
    {
      heading: "Colour",
      body: `Measure contrast with actual computed colours, not design-file values:
- Body text: at least 4.5:1 against its background.
- Large text (24px regular, or 18.66px bold and above): at least 3:1.
- Non-text UI (input borders, focus indicators, icons that convey meaning, chart lines): at least 3:1 against adjacent colours (1.4.11).
- Text over images or gradients: test the worst-case point, and add a scrim if needed.

Never convey status by colour alone (1.4.1). Errors need an icon and text; required fields need a word; links inside paragraphs need an underline or a 3:1 contrast against surrounding text plus a non-colour cue on hover and focus.

When a brand colour fails, propose the nearest passing value (state the hex and its ratio) and an alternative such as using the brand colour only for large text or fills while text uses a darker variant.`,
    },
    {
      heading: "Interaction",
      body: `Check the WCAG 2.2 additions explicitly, because older audits miss them:
- 2.4.11 Focus not obscured (minimum): sticky headers, cookie banners and chat widgets must not fully cover the focused element. Fix with scroll-padding-top on html equal to the sticky header height plus 16px.
- 2.5.7 Dragging movements: anything that requires dragging (sliders, sortable lists, maps) has a single-pointer alternative such as buttons.
- 2.5.8 Target size (minimum): interactive targets are at least 24 by 24 CSS px, or have enough spacing. Aim for 44 by 44 on touch-first surfaces.
- 3.2.6 Consistent help: help links or contact details appear in the same relative place across pages.
- 3.3.7 Redundant entry: do not ask for the same information twice in one flow; prefill or offer "same as billing".
- 3.3.8 Accessible authentication: no cognitive tests to sign in; allow paste into password and code fields, and support password managers.

Focus indicator: if the site removed outlines, restore a visible one. Recommended default: outline 2px solid in a colour with 3:1 contrast against both the element and the page, with outline-offset 2px, applied through :focus-visible.`,
    },
    {
      heading: "Animation sequence",
      body: `Motion audit:
- Every CSS animation and transition longer than 200ms is reduced or removed under @media (prefers-reduced-motion: reduce).
- JavaScript animation libraries check window.matchMedia('(prefers-reduced-motion: reduce)') and render the end state.
- Parallax, scroll-jacking and large zoom effects are disabled entirely under reduced motion (2.3.3 is AAA, but vestibular harm is real; treat it as required for this retrofit).
- Anything that moves for more than 5 seconds has a pause, stop or hide control (2.2.2).`,
    },
    {
      heading: "Accessibility",
      body: `Fix-priority order. Work top to bottom; do not start a lower tier while a higher tier on a priority journey is open.

1. Blockers: a user cannot complete a task. Keyboard traps, unlabelled form fields in checkout or sign-in, dialogs that cannot be closed, buttons that are not focusable, CAPTCHA with no alternative.
2. Serious: the task is possible but very hard. Missing focus indicators, contrast failures on body text, errors not announced, missing skip link, images of text.
3. Moderate: friction and confusion. Heading order, ambiguous link text, missing landmarks, small targets.
4. Minor: best-practice gaps. Redundant title attributes, decorative images with alt text, missing autocomplete on optional fields.

Testing protocol for every fix:
- Keyboard only (Tab, Shift+Tab, Enter, Space, Escape, arrow keys).
- One screen reader: NVDA with Firefox on Windows, or VoiceOver with Safari on macOS. Describe what you expect it to announce.
- Automated scan with axe-core (via @axe-core/playwright or the browser extension). Treat axe as a floor, not a pass.
- Zoom to 200% and resize to 320px wide.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Keep each fix small and in the shared component when the issue is in a shared component; fix once, not on every page.
- Prefer native HTML over ARIA. The first rule of ARIA is not to use it when a native element exists.
- Do not add an accessibility overlay or widget. They do not fix underlying issues.
- Do not change public component APIs without listing every call site you updated.
- If the project has eslint, add eslint-plugin-jsx-a11y (for React) with the recommended config, and fix the new warnings in files you touched only.
- If the project has Playwright, add one smoke test per priority journey that runs axe and fails on serious or critical violations.
- Keep the existing visual design. Focus rings and contrast fixes may change appearance slightly; call those out.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. Audit table (markdown), one row per issue, with columns: ID, page or component, WCAG criterion (number and name), severity (blocker, serious, moderate, minor), what a user experiences, proposed fix, status.
2. Code changes grouped by issue ID, each with a one-line explanation.
3. A report with these headings:
   - Summary: three sentences on where the site stands now.
   - Fixed: list of issue IDs and what changed.
   - Needs a decision: items that require design or content choices, with options.
   - Not in scope: anything you noticed outside the priority journeys.
   - How to verify: the manual test script for a reviewer, in numbered steps.
4. Any new tests or lint config.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Every priority journey can be completed with a keyboard alone, with focus always visible.
- axe reports zero serious or critical violations on the priority pages.
- All body text meets 4.5:1 and all meaningful UI boundaries meet 3:1.
- All form errors are announced and linked to their fields.
- Reduced-motion users see no parallax or auto-playing movement.
- The audit table and report are written in plain language with no unexplained acronyms beyond WCAG and ARIA.
- No visual regressions beyond the documented focus and contrast changes.`,
    },
  ],
  poster: "accessibility-retrofit",
  version: 1,
  updatedAt: "2026-12-08T09:00:00.000Z",
};
