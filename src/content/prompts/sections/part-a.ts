import type { PromptEntry, PromptSection } from "@/types/catalog";

const HEADINGS = [
  "Role",
  "Objective",
  "Context",
  "Layout",
  "Components and states",
  "Typography",
  "Colour",
  "Interaction and animation",
  "Responsive behaviour",
  "Accessibility",
  "Technology and constraints",
  "Deliverables",
  "Acceptance criteria",
] as const;

type Heading = (typeof HEADINGS)[number];

function brief(parts: Record<Heading, string>): PromptSection[] {
  return HEADINGS.map((heading) => ({ heading, body: parts[heading] }));
}

const UPDATED = "2026-12-01T00:00:00.000Z";
const TOOLS: PromptEntry["targetTools"] = ["Claude Code", "Cursor", "ChatGPT", "Codex"];
const STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS"];

const TECH_BASE =
  "Next.js App Router, React 19, TypeScript in strict mode, Tailwind CSS v4. No UI kits, no animation libraries unless stated, no external images or fonts beyond next/font. Server component by default; isolate any interactivity in the smallest possible client component. No `any`, no inline event handlers on non-interactive elements.";

export const sectionPromptsA: PromptEntry[] = [
  {
    slug: "aperture-split-hero",
    title: "Aperture split hero",
    summary: "A two-column product hero that pairs a confident headline with a framed, crop-marked product still.",
    category: "sections",
    style: ["Editorial", "Minimal"],
    industry: ["SaaS", "Developer tools"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "starter",
    tier: "free",
    instructions:
      "Paste the whole brief into your AI coding tool from the root of a Next.js project. Replace the placeholder product name and screenshot mock with your own before asking for refinements. Ask for one section at a time if your tool truncates long outputs.",
    expectedOutput:
      "A single responsive hero section component with a framed product still, ready to drop at the top of a marketing page.",
    sections: brief({
      Role: "You are a senior frontend engineer with a strong eye for editorial layout. You write accessible, typed React and keep visual detail in CSS rather than images.",
      Objective:
        "Build a split hero for a fictional analytics product called Fieldnote. The left column sells the product in under ten seconds; the right column shows the product itself, presented like a specimen on a light table.",
      Context:
        "This is the first section of a marketing homepage. Visitors arrive from search and social. The hero must explain what Fieldnote does, show it, and offer one clear next step without a carousel or autoplaying video.",
      Layout:
        "Max width 1280px, centred, horizontal padding clamp(16px, 4vw, 40px), vertical padding 96px top and 80px bottom. Two columns at 5fr / 7fr with a 64px gap. Left column, top to bottom: announcement pill, two-line headline, lead paragraph (max 46ch), button row, proof row of three items. Right column: a framed product still with a measurement-grid backdrop and a caption card overlapping the frame's bottom-left corner by 24px.",
      "Components and states":
        "Announcement pill: link with a small 'New' label and text, hover darkens the border. Primary button 'Start free' and secondary 'See a live report'; both have hover, active (translateY 1px) and focus-visible states. Proof row: three short facts with a 16px icon each. Product still: a CSS/HTML mock of a dashboard (no image), inside a white sheet with four L-shaped crop marks 12px long, 8px outside each corner. Caption card: title, one line of text, small status dot plus text label.",
      Typography:
        "Headline: display sans, clamp(2.6rem, 6vw, 4.75rem), weight 650, line-height 1.02, letter-spacing -0.02em. Lead: 1.25rem, line-height 1.55. Buttons and pill: 0.9375rem, weight 500. Proof row: 0.875rem. Sentence case everywhere; no uppercase eyebrows.",
      Colour:
        "Mat background #e8ebf0 with a 24px grid drawn by 1px lines at #dde1e8. Sheet #ffffff, text #141620, secondary text #565c6e, rules #c7ccd6. Primary button #2433ff with white text, hover #1a24c2. Status dot #0b7a52, always paired with the word 'Live'.",
      "Interaction and animation":
        "On load, the product still rises 12px and fades in over 520ms with cubic-bezier(0.2, 0.8, 0.2, 1), delayed 120ms after the text. Buttons transition background and transform over 140ms. No other entrance animation. Under prefers-reduced-motion: reduce, render everything in place with no transform.",
      "Responsive behaviour":
        "Below 900px, stack to one column: text first, then the frame, cropped to a 4:3 window with the dashboard anchored top-left. Below 480px the buttons become full width and stack, the proof row wraps to one item per line, and crop marks shrink to 8px.",
      Accessibility:
        "Use one h1. The product still is decorative mock UI: wrap it in a figure with a figcaption describing what it shows, and mark inner mock controls aria-hidden. Visible focus ring: 2px #2433ff with 2px white offset. Contrast at least 4.5:1 for body text.",
      "Technology and constraints": TECH_BASE,
      Deliverables:
        "One file `components/sections/aperture-split-hero.tsx` exporting `ApertureSplitHero` with props for headline, lead, primary and secondary actions (label + href), and proof items. Include a usage example in a comment at the top.",
      "Acceptance criteria":
        "Renders without client JavaScript except the entrance animation. No layout shift on load. Passes axe with zero violations. At 375px nothing overflows horizontally. Text remains readable with the frame removed.",
    }),
    poster: "section-aperture-split-hero",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "ticker-headline-hero",
    title: "Ticker headline hero",
    summary: "A dark hero whose first word sits in a split-flap departures board that flips letter by letter, with a row of figures flipping in step.",
    category: "sections",
    style: ["Bold", "Dark", "Kinetic type"],
    industry: ["SaaS", "Fintech", "Growth tools"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "advanced",
    tier: "premium",
    price: { amountMinor: 400, currency: "USD" },
    instructions:
      "Paste the full brief into your coding tool. Edit the word list and figures before generating, and keep every word within the board's cell count. Ask the tool to show the reduced-motion version alongside the animated one when you review it.",
    expectedOutput:
      "A hero section with an accessible split-flap word board, a smaller board of figures that flips in step, a Pause motion control and a static fallback for reduced motion.",
    sections: brief({
      Role: "You are a frontend engineer who specialises in kinetic typography and small physical mechanisms that stay accessible and cheap to render.",
      Objective:
        "Build a hero for a fictional release-management platform, Relay. The headline reads 'Ship it on Friday. Everyone reads one board.' The first word sits in a six-cell split-flap (Solari) board that flips through four alternatives: Ship, Test, Price, Launch.",
      Context:
        "Relay's audience is product engineers. The section sits on a dark stage at the top of the homepage. The board is the hook: it must feel like a real departures board, precise and calm, never blocking reading.",
      Layout:
        "Full-bleed dark section, min-height 88svh, content max width 1360px. Line 1 of the headline: the flap board, then 'it on Friday.' on the same line. Line 2: 'Everyone reads one board.' in italic, muted. Below it a 2-column row: lead paragraph (max 52ch) left, two actions right-aligned. At the bottom, separated by a 1px rule, three figures, each a label above a small five-cell flap board, with the Pause motion button on the right.",
      "Components and states":
        "Flap cell: static top and bottom halves, an upper leaf hinged at its bottom edge, a lower leaf hinged at its top edge, a dark hinge gap and two small axle pins. The top half is lit slightly lighter. The word board is a recessed black housing holding six cells (blank cells pad shorter words) with a thin colour tab on its left that changes per word, behind a faint acrylic sheen. Primary action 'Open the board' (ivory pill) and secondary 'See Friday’s release' (1px outline). Figure boards use the same cell at a smaller size, values right-aligned. Pause control: a button 'Pause motion' that toggles to 'Play motion'.",
      Typography:
        "Headline display serif (Fraunces via next/font, high optical size) at clamp(3rem, 7.6vw, 8.5rem), weight 400, line-height 1.02, letter-spacing -0.035em; line 2 italic, weight 300. Flap glyphs in the body grotesk (Geist), weight 600, uppercase, about 76% of the cell height, centred. Lead 1.25rem/1.55. Figure labels 0.875rem. Sentence case everywhere except the flap glyphs.",
      Colour:
        "Stage #0e0d0c with a faint warm key light from the top left. Text #efe8dc, muted #a39b8e, quiet labels #7d766b, rules #2a2825. Flap faces #312e2b to #1f1d1b (top half) and #1c1a19 to #141312 (bottom half), glyphs #f3ecdf, housing #050505. Word tabs: Ship #e8a33d, Test #6fb7a8, Price #e07a5f, Launch #8db3e2. Primary action #efe8dc with #16130f text.",
      "Interaction and animation":
        "Every 2600ms the board changes word. Each cell steps through the drum ' ABCDEFGHIJKLMNOPQRSTUVWXYZ' in order until it reaches its letter, one flap per step at about 78ms with ±18% random jitter, cells starting about 45ms apart. One flap: set the revealed top half to the next glyph, rotate the upper leaf rotateX(0 to -90deg) with an ease-in over 45% of the step while a shade on it darkens, then rotate the lower leaf rotateX(90 to 0deg) to land it; on a cell's final step the lower leaf bounces (0, 13deg, 0, 3deg, 0). Use the Web Animations API, perspective on the cell, backface-visibility hidden. The figure boards flip the same way with the drum ' +0123456789.,%', starting 160ms after the word; their labels dim while they flip and change when they land. Stop scheduling when the section is off-screen (IntersectionObserver) or document.hidden is true. Under prefers-reduced-motion never flip: show the first word on the board, a plain line 'Also on the board: test, price, launch.' under the headline, and hide the Pause button.",
      "Responsive behaviour":
        "Below 1024px the lead and actions stack. Below 640px the headline clamps to 3rem and the board cells shrink with it (the board keeps six cells, so the line never reflows), the actions go full width and the figures wrap two to a row.",
      Accessibility:
        "The h1 must read as a complete sentence to screen readers: give the visible board aria-hidden and include a visually hidden sentence using the first word, so flips are never announced. The Pause motion button satisfies WCAG 2.2.2, works by keyboard and has a focus ring that stays clear on the dark stage. Figures are a list with aria-label 'Release figures'. Nothing relies on the colour tab alone.",
      "Technology and constraints": `${TECH_BASE} The flap board is the only client component.`,
      Deliverables:
        "`components/sections/ticker-headline-hero.tsx` (server wrapper) and `split-flap-board.tsx` (client). Props: words with tab colours, the rest of the headline, figures per word, actions. Include a short comment explaining how to change the timing and cell count.",
      "Acceptance criteria":
        "No layout shift when words change. No timers running when off-screen or the tab is hidden. Pause works by keyboard. Reduced-motion users see no movement. Lighthouse accessibility 100.",
    }),
    poster: "section-ticker-headline-hero",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "quiet-launch-hero",
    title: "Quiet launch hero",
    summary: "A centred waitlist hero with generous whitespace, one email field and gentle social proof.",
    category: "sections",
    style: ["Minimal", "Calm"],
    industry: ["Consumer apps", "Startups"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "starter",
    tier: "free",
    instructions:
      "Paste the brief into your coding tool and replace the product name and launch date. Point the form action at your own endpoint or a server action stub. Keep the copy short; the layout depends on it.",
    expectedOutput: "A centred waitlist hero with a working, validated email form and clear success and error states.",
    sections: brief({
      Role: "You are a product engineer who builds pre-launch pages that feel considered rather than empty.",
      Objective:
        "Build a waitlist hero for a fictional journaling app called Slowpost. One message, one field, one button. It should feel calm and confident.",
      Context:
        "There is no product to show yet. The page is shared by the founders on social media, so most visitors are on phones and will decide in seconds.",
      Layout:
        "Centred column, max width 640px, vertically centred within min-height 80svh with 120px top padding on desktop. Order: announcement pill, headline, one-line lead, inline form (field + button on one row), social-proof line with three stacked initials avatars. A subtle paper grain covers the background.",
      "Components and states":
        "Announcement pill: 'Opening to the first 500 writers in March'. Form: labelled email input and button 'Join the waitlist'. States: idle, submitting (button shows a spinner and 'Joining'), success (form replaced by a message 'You're on the list. We'll write once, when it opens.'), error (inline message under the field explaining what to fix). Avatars: 28px circles with initials, overlapping by 8px, followed by '1,240 people are waiting'.",
      Typography:
        "Headline: display sans clamp(2.4rem, 6vw, 4rem), weight 600, line-height 1.05, centred, balanced with text-wrap: balance. Lead: 1.125rem, #565c6e. Field text 1rem so iOS does not zoom.",
      Colour:
        "Background #f7f5f0 with grain via an inline SVG feTurbulence filter at 6% opacity. Text #1d1b18, muted #6b665c. Field border #d8d3c8, focus border #2433ff. Button #1d1b18 with #f7f5f0 text, hover #33302b. Error #b3261e with an icon. Success #0b7a52 with an icon.",
      "Interaction and animation":
        "Field focus transitions border and a 3px ring over 140ms ease-out. On success the form cross-fades to the message over 240ms. No entrance animations. Reduced motion: swap instantly.",
      "Responsive behaviour":
        "Below 520px the field and button stack, both full width, button 48px tall. Top padding drops to 72px. The avatar line wraps under the avatars.",
      Accessibility:
        "Visible label (it may be visually small, never placeholder-only). Error message linked with aria-describedby and the input gets aria-invalid. A polite aria-live region announces success. Button stays a real button with type submit. Focus returns to the success message heading after submit.",
      "Technology and constraints": `${TECH_BASE} Use a server action validated with zod; never store the email client-side.`,
      Deliverables:
        "`components/sections/quiet-launch-hero.tsx`, `waitlist-form.tsx` (client), and `actions/join-waitlist.ts` with a zod schema and a TODO where persistence goes.",
      "Acceptance criteria":
        "Invalid emails show a specific message. Double submits are prevented. Works without JavaScript via progressive enhancement. Zero axe violations. Looks finished at 320px wide.",
    }),
    poster: "section-quiet-launch-hero",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "orbit-index-hero",
    title: "Orbit index hero",
    summary: "A dark product hero with a central mark circled by two slow orbits of linked feature chips.",
    category: "sections",
    style: ["Dark", "Technical", "Orbital"],
    industry: ["Developer tools", "AI", "Infrastructure"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "advanced",
    tier: "premium",
    price: { amountMinor: 450, currency: "USD" },
    instructions:
      "Paste the brief into your coding tool. List your real features (8 to 12) in the chip data before generating. Review the reduced-motion and mobile versions before the animated desktop one.",
    expectedOutput:
      "A hero with an orbiting, keyboard-reachable feature index, built with CSS transforms and paused when off-screen.",
    sections: brief({
      Role: "You are a creative frontend engineer who builds motion-led heroes that remain navigable and lightweight.",
      Objective:
        "Build a hero for a fictional data-pipeline platform, Meridian. A central disc carries the logo mark; two concentric rings carry feature chips that rotate slowly. Each chip links to a feature anchor further down the page.",
      Context:
        "Meridian has many capabilities and the orbit works as a visual index. The headline does the selling; the orbit invites exploration.",
      Layout:
        "Dark section, min-height 90svh, two columns at 5fr / 7fr. Left: headline, lead, two buttons. Right: a square stage (max 640px) with the central disc (22% of stage), inner ring (radius 32%) carrying 5 chips and outer ring (radius 46%) carrying 7 chips. Rings drawn as 1px dashed circles.",
      "Components and states":
        "Feature chip: pill with 14px icon and label, background #171a30, border #2a2f4d; hover and focus raise the border to #7d86ff and show a one-line tooltip. Central disc: radial gradient with the mark. Buttons 'Start building' and 'Read the docs'. A 'Pause orbit' toggle sits under the stage.",
      Typography:
        "Headline display sans clamp(2.6rem, 6.5vw, 5.4rem), weight 650, line-height 1, letter-spacing -0.025em. Lead 1.125rem/1.6. Chips 0.8125rem weight 500.",
      Colour:
        "Background #0a0c18 with a radial glow rgba(36, 51, 255, 0.28) behind the stage. Text #e9ebff, muted #9ca2c4. Rings #2a2f4d. Disc gradient from #2433ff to #0d0f1e. Accent #7d86ff for focus and hover.",
      "Interaction and animation":
        "Inner ring rotates clockwise one turn per 60s, outer ring anticlockwise per 90s, via CSS animation on the ring; each chip counter-rotates so its label stays upright. Hovering or focusing any chip pauses both rings (animation-play-state). Pause when off-screen with IntersectionObserver and when the tab is hidden. Reduced motion: no rotation; chips sit at fixed angles.",
      "Responsive behaviour":
        "Below 1024px the stage moves under the text and shrinks to 480px. Below 640px replace the orbit with a static two-column chip grid around a smaller disc; no rotation, all chips visible.",
      Accessibility:
        "Chips are anchors in a nav with aria-label 'Feature index', ordered logically in the DOM regardless of visual angle. Rotating content can be paused (WCAG 2.2.2). Rings and disc are aria-hidden. Tooltips appear on focus as well as hover and are referenced by aria-describedby.",
      "Technology and constraints": `${TECH_BASE} Position chips with CSS custom properties (--angle, --radius) computed at build time, not with JavaScript layout.`,
      Deliverables:
        "`components/sections/orbit-index-hero.tsx` plus `orbit-controls.tsx` (client, pause toggle and visibility observer). A typed `features` array prop with label, href, icon and ring.",
      "Acceptance criteria":
        "Tab order follows reading order. Main thread is idle while paused. No chip label is ever upside down. Mobile shows every feature without motion.",
    }),
    poster: "section-orbit-index-hero",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "dock-command-nav",
    title: "Dock command navigation",
    summary: "A floating pill navigation with a mega panel, a command palette and a bottom dock on mobile.",
    category: "sections",
    style: ["Floating", "Glass", "Product"],
    industry: ["SaaS", "Productivity"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "advanced",
    tier: "premium",
    price: { amountMinor: 350, currency: "USD" },
    instructions:
      "Paste the brief into your coding tool and supply your real route list as the nav data. Build the palette and mega panel in separate passes if your tool struggles with long outputs. Test keyboard behaviour before styling details.",
    expectedOutput:
      "A floating navigation with mega panel, command palette and mobile dock, fully keyboard operable, in light and dark themes.",
    sections: brief({
      Role: "You are a design engineer who builds navigation systems with the polish of a native app and the semantics of a document.",
      Objective:
        "Build the site navigation for a fictional workspace product, Tandem: a floating pill bar, a Products mega panel, and a command palette opened by a search trigger or Cmd/Ctrl+K.",
      Context:
        "The nav is shared across marketing and docs pages and must work in both light and dark themes via a data-theme attribute.",
      Layout:
        "Pill bar fixed 16px from the top, centred, max width 960px, height 56px, radius 999px, padding 0 8px. Contents: logo left, four links (Products, Pricing, Docs, Changelog) centre, search trigger and 'Sign in' / 'Get Tandem' right. Mega panel: 720px wide card 8px below the bar, two columns of items (icon, name, one-line description) plus a featured card on the right.",
      "Components and states":
        "Links: default, hover (background tint), current (aria-current with a 2px underline dot), focus-visible. Search trigger shows 'Search' and a kbd hint. Palette: modal dialog 560px wide with input, grouped results (Pages, Docs, Actions), highlighted row, empty state 'No matches for X. Try a shorter word.' Mega panel: open, closing, item hover.",
      Typography:
        "UI sans 0.875rem weight 500 for links; panel item names 0.9375rem weight 600, descriptions 0.8125rem. Palette input 1rem. Kbd hints use a monospace stack because they are key glyphs.",
      Colour:
        "Light: bar rgba(255,255,255,0.72) with backdrop-filter blur(14px) saturate(1.4), border #d9dde5, text #141620, hover tint #f4f6f9. Dark: bar rgba(23,26,48,0.72), border #2a2f4d, text #e9ebff, hover #232744. Accent #2433ff. Provide an opaque fallback when backdrop-filter is unsupported.",
      "Interaction and animation":
        "Mega panel opens on click and on hover after a 120ms intent delay, closes after 200ms when the pointer leaves; scale from 0.98 and fade over 180ms cubic-bezier(0.2, 0.8, 0.2, 1). Palette opens with fade 140ms and 8px rise. Arrow keys move the highlight, Enter navigates, Escape closes. Reduced motion: opacity only.",
      "Responsive behaviour":
        "Below 768px the pill hides its links; a bottom dock (64px, safe-area aware) shows Home, Search, Docs and Menu icons with labels. Menu opens a bottom sheet with all links grouped.",
      Accessibility:
        "nav landmark with aria-label 'Main'. Products is a button with aria-expanded and aria-controls. Palette uses role dialog with aria-modal, combobox pattern with aria-activedescendant, focus trapped and returned to the trigger on close. Cmd+K must not hijack typing inside text fields.",
      "Technology and constraints": `${TECH_BASE} Keep route data in one typed array shared by bar, panel, dock and palette.`,
      Deliverables:
        "`components/nav/dock-nav.tsx`, `mega-panel.tsx`, `command-palette.tsx`, `mobile-dock.tsx` and `nav-data.ts`.",
      "Acceptance criteria":
        "Every action works by keyboard alone. Palette filters 200 items without lag. No focus is lost on close. Both themes meet 4.5:1 contrast.",
    }),
    poster: "section-dock-command-nav",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "margin-rail-nav",
    title: "Margin rail navigation",
    summary: "A full-width top bar that condenses on scroll, marks the current page with a rail and opens a full-screen sheet on mobile.",
    category: "sections",
    style: ["Editorial", "Clean"],
    industry: ["Agencies", "Publishing", "SaaS"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "intermediate",
    tier: "free",
    instructions:
      "Paste the brief into your coding tool and replace the link list with your routes. Mount the component in your root layout. Check the condensed state by scrolling a long page.",
    expectedOutput: "A sticky, condensing header with an active-link rail and an accessible full-screen mobile menu.",
    sections: brief({
      Role: "You are a frontend engineer who values restraint: the navigation should feel inevitable, not decorated.",
      Objective:
        "Build the header for a fictional design studio, Northfold. Wordmark left, five links centred, two actions right. It condenses as the reader scrolls.",
      Context: "Northfold's site is long-form and editorial; the header must stay out of the way while reading.",
      Layout:
        "Sticky top, full width, inner max width 1280px with 24px padding. Height 72px at the top of the page, 56px once scrolled past 24px. Three-zone grid: 1fr auto 1fr so links stay optically centred.",
      "Components and states":
        "Wordmark link. Links: Work, Services, Journal, Studio, Contact. Active link has a 2px rail 6px below the text spanning its width. Actions: text link 'Client login', button 'Start a project'. Condensed state adds a 1px bottom rule and an opaque background. Mobile toggle button 'Menu' / 'Close'.",
      Typography:
        "Wordmark display sans 1.25rem weight 700. Links 0.9375rem weight 500, letter-spacing 0. Mobile sheet links display sans 2.25rem weight 600, line-height 1.15.",
      Colour:
        "Background transparent over #ffffff at top; condensed #ffffff with rule #d9dde5. Text #141620, hover #2433ff. Rail #2433ff. Button #141620 with white text. Mobile sheet #f4f6f9.",
      "Interaction and animation":
        "Height, padding and rule animate over 240ms cubic-bezier(0.2, 0.8, 0.2, 1). The rail slides between links on route change over 240ms using a shared element translated in X. Use a single scroll listener with passive: true and requestAnimationFrame, or an IntersectionObserver on a sentinel. Mobile sheet slides down from the top over 320ms. Reduced motion: no slides, state changes instantly.",
      "Responsive behaviour":
        "Below 900px links and actions hide; show the Menu button. The sheet covers the viewport, lists links large and stacked, with actions pinned at the bottom. Locks body scroll while open.",
      Accessibility:
        "Header element with a nav labelled 'Primary'. Current link uses aria-current='page'. Menu button has aria-expanded and aria-controls; the sheet traps focus, closes on Escape and returns focus. Add a 'Skip to content' link as the first focusable element.",
      "Technology and constraints": `${TECH_BASE} Use usePathname for the active link.`,
      Deliverables: "`components/nav/margin-rail-nav.tsx` (client) and a typed `links` prop. Example mounting in `app/layout.tsx`.",
      "Acceptance criteria":
        "No jank while scrolling: the condensed state toggles a single data attribute and never reads layout inside the scroll handler. The skip link becomes visible on focus and moves focus to main. The mobile menu is fully operable by keyboard and screen reader, and body scroll is restored on close. The header never covers anchored headings (set scroll-padding-top to the condensed height). Zero axe violations.",
    }),
    poster: "section-margin-rail-nav",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "colophon-footer",
    title: "Colophon footer",
    summary: "A dark editorial footer with link columns, a newsletter field, a colophon line and a huge cropped wordmark.",
    category: "sections",
    style: ["Editorial", "Dark", "Typographic"],
    industry: ["Agencies", "Publishing", "Studios"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "starter",
    tier: "free",
    instructions:
      "Paste the brief into your coding tool. Replace the wordmark text and link groups with your own. Connect the newsletter form to your provider through the provided server action stub.",
    expectedOutput: "A responsive dark footer with a working newsletter form and an oversized wordmark that scales with the viewport.",
    sections: brief({
      Role: "You are a frontend engineer with a typographer's habits. You let the type carry the design.",
      Objective:
        "Build the footer for a fictional independent magazine, Halftone. It ends the page with weight: link columns, a newsletter signup, a colophon, and the wordmark set enormous and cropped by the bottom edge.",
      Context: "Readers reach the footer after long articles. It should reward them with a clear next step: subscribe or keep reading. The footer is shared by every page, so it must not depend on page data, and it should feel like the closing spread of a printed issue rather than a sitemap dump.",
      Layout:
        "Full-bleed dark band. Inner max width 1360px. Top row: newsletter block (5 cols) and four link columns (7 cols). Then a 1px rule, a colophon line and a back-to-top link. Finally the wordmark, width 100%, overflowing the bottom so roughly the lower 18% of letters is clipped.",
      "Components and states":
        "Link columns: Read, Sections, Halftone, Elsewhere, each a heading and 4–6 links. Newsletter: label, email field, button 'Subscribe', success and error messages. Colophon: 'Set in Bricolage Grotesque and IBM Plex Sans. Built with Next.js. Printed nowhere.' Back to top: a link to #top.",
      Typography:
        "Column headings 0.875rem weight 600 in the muted colour, sentence case. Links 0.9375rem. Wordmark display sans weight 800, font-size 22vw, line-height 0.8, letter-spacing -0.05em.",
      Colour:
        "Background #0d0f1e. Text #e9ebff, muted #9ca2c4, rules #2a2f4d. Wordmark #171a30 so it reads as an embossed shape, not shouting. Field background #171a30, focus ring #7d86ff. Button #e9ebff with #0d0f1e text.",
      "Interaction and animation":
        "Links underline on hover with a 1px line growing from left over 240ms ease-out. Back to top uses smooth scroll only when reduced motion is not requested. No entrance animation.",
      "Responsive behaviour":
        "Below 1024px the newsletter takes a full row above a 2x2 grid of columns. Below 560px columns stack in one column. The wordmark keeps 22vw so it always spans edge to edge.",
      Accessibility:
        "footer element with nav groups labelled by their headings. Wordmark is aria-hidden because the brand name appears in the legal line. Newsletter has a visible label and aria-live feedback. Muted text keeps 4.5:1 against the background.",
      "Technology and constraints": `${TECH_BASE} Server action with zod validation for the newsletter.`,
      Deliverables: "`components/sections/colophon-footer.tsx`, `newsletter-form.tsx` (client) and `actions/subscribe.ts`.",
      "Acceptance criteria":
        "No horizontal scrollbar at any width despite the oversized wordmark (clip it inside an overflow-hidden wrapper rather than the body). The newsletter form works without JavaScript and shows server-side errors inline. Link columns read in a sensible order with a screen reader. The wordmark never covers interactive elements and has pointer-events: none. Zero axe violations, and the footer looks deliberate at 320px, 768px and 1440px.",
    }),
    poster: "section-colophon-footer",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "index-card-footer",
    title: "Index card footer",
    summary: "A compact light footer that sets link groups as bordered index cards with a status line and locale selector.",
    category: "sections",
    style: ["Clean", "Structured"],
    industry: ["SaaS", "Developer tools"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "starter",
    tier: "free",
    instructions:
      "Paste the brief into your coding tool. Supply your link groups and status page URL. If you do not have a live status source, keep the status line static and say so in the label.",
    expectedOutput: "A compact, card-based footer with a status line, locale selector and legal row.",
    sections: brief({
      Role: "You are a product engineer who builds tidy, information-dense interface furniture.",
      Objective:
        "Build the footer for a fictional API company, Parcelpoint. Link groups sit in small bordered cards, like a row of index cards, with a status line and locale selector below.",
      Context: "Developers use the footer to find docs, status and legal pages fast. Density beats spectacle. The footer appears on the marketing site and inside the docs, so it must read well at narrow content widths and must never pretend the status is live when it is a static value.",
      Layout:
        "Light section, max width 1200px, padding 64px 24px 32px. A row of five cards (Product, Developers, Company, Resources, Legal), equal width, gap 12px. Below, a 1px rule then a bottom row: status line left, locale selector centre-right, copyright right.",
      "Components and states":
        "Card: 1px border, radius 10px, padding 16px, heading and 4–5 links; hover on a link tints its background. Status line: 8px dot plus text 'All systems normal' linking to the status page, with warning and incident variants ('Degraded performance', 'Active incident'). Locale selector: native select with language and currency options.",
      Typography:
        "Card headings 0.8125rem weight 600, links 0.875rem, line-height 1.9. Bottom row 0.8125rem in the muted colour.",
      Colour:
        "Background #f4f6f9. Cards #ffffff with border #d9dde5. Text #141620, muted #565c6e. Status: normal #0b7a52, degraded #9a5b00, incident #b3261e; each paired with its text label.",
      "Interaction and animation":
        "Link hover tint fades in over 140ms. Cards do not animate. The status dot may pulse gently (opacity 1 to 0.5, 2s) only in the incident state, and not at all under reduced motion.",
      "Responsive behaviour":
        "Below 1024px cards wrap to a 3 + 2 grid. Below 640px cards become a 2-column grid; below 400px one column. The bottom row stacks, status first.",
      Accessibility:
        "footer landmark; each card is a nav with aria-labelledby pointing at its heading. Status is conveyed by text, not the dot. The select has a visible label 'Language and currency'.",
      "Technology and constraints": `${TECH_BASE} Status is a prop with a union type: 'normal' | 'degraded' | 'incident'.`,
      Deliverables: "`components/sections/index-card-footer.tsx` with typed props for groups, status, locales and legal text.",
      "Acceptance criteria":
        "Each status variant renders with the correct text, dot colour and link. Keyboard order follows visual card order, left to right. Changing the locale select updates a cookie or calls an onLocaleChange prop; it never reloads into a broken state. Cards keep equal heights in a row. No horizontal overflow at 320px, and zero axe violations in all three status variants.",
    }),
    poster: "section-index-card-footer",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "ledger-pricing-table",
    title: "Ledger pricing table",
    summary: "Three plan columns with a billing toggle, followed by a grouped comparison ledger with a sticky plan header.",
    category: "sections",
    style: ["Structured", "Editorial"],
    industry: ["SaaS", "B2B"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "advanced",
    tier: "premium",
    price: { amountMinor: 500, currency: "USD" },
    instructions:
      "Paste the brief into your coding tool with your real plan data in the typed config it asks for. Generate the plan cards first, then the comparison ledger. Verify prices in both billing modes before shipping.",
    expectedOutput:
      "A pricing section with plan cards, a billing toggle and an accessible comparison table that becomes tabs on mobile.",
    sections: brief({
      Role: "You are a senior frontend engineer who has shipped pricing pages that convert without tricks.",
      Objective:
        "Build pricing for a fictional design-ops tool, Stencil: Starter, Studio (recommended) and Enterprise, a monthly/annual toggle, and a full comparison ledger.",
      Context: "Buyers compare carefully and often share the page with finance. Clarity and honest numbers matter more than urgency.",
      Layout:
        "Max width 1200px. Header: heading, lead, centred segmented toggle. Three plan cards in a row, gap 16px; Studio is raised and outlined. Below, the ledger: a table with grouped rows (Workspace, Collaboration, Security, Support) and a header row with plan names and mini CTAs that sticks at top: 72px while scrolling the table.",
      "Components and states":
        "Toggle: two options, 'Monthly' and 'Annual', annual carries a badge '2 months free'. Plan card: name, one-line fit statement, price with currency and period, billed-annually note, CTA, 6 key features. Studio has a 'Recommended' badge. Enterprise shows 'Talk to us'. Ledger cells: check icon with visually hidden 'Included', dash with 'Not included', or a value like '10 GB'.",
      Typography:
        "Prices display sans 3rem weight 650, tabular numerals. Plan names 1.125rem weight 600. Ledger 0.9375rem; group headings 0.8125rem weight 600 muted. Sentence case.",
      Colour:
        "Page #ffffff, cards #f4f6f9 with border #d9dde5, Studio card #ffffff with 2px #2433ff border and lift shadow 0 24px 48px -22px rgba(22,26,60,0.45). Text #141620, muted #565c6e. Badge background #e4e7ff, text #1a24c2. Ledger zebra rows #f9fafc.",
      "Interaction and animation":
        "Toggle thumb slides over 240ms cubic-bezier(0.34, 1.4, 0.5, 1). Price figures cross-fade and shift 6px vertically over 240ms when billing changes. Reduced motion: instant swap. The sticky ledger header gains a shadow once stuck (IntersectionObserver sentinel).",
      "Responsive behaviour":
        "Below 960px plan cards stack with Studio first. Below 768px the ledger becomes a tablist of three plans; each tab panel lists features grouped, so nobody reads a 4-column table on a phone.",
      Accessibility:
        "Toggle is a radiogroup with two radios (or buttons with aria-pressed). Announce the price change through an aria-live polite region ('Annual billing selected, Studio is $24 per month'). Ledger is a real table with scope attributes and a caption. Mobile tabs follow the WAI tabs pattern with arrow-key support.",
      "Technology and constraints": `${TECH_BASE} All prices live in one typed config in minor units; format with Intl.NumberFormat.`,
      Deliverables:
        "`components/pricing/ledger-pricing.tsx`, `billing-toggle.tsx` (client), `comparison-ledger.tsx`, `plans.ts`.",
      "Acceptance criteria":
        "Annual prices are computed from the monthly config, not hardcoded, and the saving shown matches the maths. The sticky header never overlaps the site nav. The comparison table passes axe and reads correctly in a screen reader table mode. Mobile tabs work with arrow keys, Home and End. No layout shift when billing changes, and every plan CTA has a distinct accessible name such as 'Choose Studio'.",
    }),
    poster: "section-ledger-pricing-table",
    version: 1,
    updatedAt: UPDATED,
  },
  {
    slug: "meter-usage-pricing",
    title: "Meter usage pricing",
    summary: "A dark usage-based pricing section where a log-scale slider drives a live estimate and a tiered bar chart.",
    category: "sections",
    style: ["Dark", "Data", "Technical"],
    industry: ["Infrastructure", "API platforms", "AI"],
    targetTools: TOOLS,
    stack: STACK,
    difficulty: "advanced",
    tier: "premium",
    price: { amountMinor: 400, currency: "USD" },
    instructions:
      "Paste the brief into your coding tool and replace the tier table with your real rates. Ask for unit tests of the pricing function before styling. Double-check rounding against your billing system.",
    expectedOutput: "A usage-pricing estimator with a tested pricing function, accessible slider, tier chart and breakdown card.",
    sections: brief({
      Role: "You are a frontend engineer comfortable with both data visualisation and careful money maths.",
      Objective:
        "Build a usage pricing section for a fictional image-rendering API, Kiln. A slider sets monthly renders from 1,000 to 1,000,000; an estimate updates live with a base fee plus graduated usage.",
      Context: "Developers want to know what they will pay before they sign up. The estimate must match the invoice logic exactly.",
      Layout:
        "Dark section, max width 1120px, two columns 7fr / 5fr. Left: heading, slider with value readout, stepped bar chart of four tiers. Right: estimate breakdown card. Footnote row below.",
      "Components and states":
        "Slider: log scale, 0–100 internal steps mapped to renders, value shown as '120,000 renders a month' and editable via a number input. Tiers: first 10k free, 10k–100k $0.004, 100k–500k $0.003, above $0.002, base $19. Chart: four bars whose height is the per-unit rate; the active tier is highlighted and labelled. Breakdown card: base, each tier line with units × rate, total per month, and a CTA 'Start with 10,000 free renders'.",
      Typography:
        "Total display sans 3.5rem weight 650, tabular numerals. Breakdown lines 0.9375rem with right-aligned tabular figures. Labels 0.8125rem muted.",
      Colour:
        "Background #0d0f1e, card #171a30, rules #2a2f4d, text #e9ebff, muted #9ca2c4. Slider track #2a2f4d, fill and thumb #59e3b5. Active tier bar #59e3b5, inactive #2a2f4d with labels in muted text.",
      "Interaction and animation":
        "Slider updates on input with no debounce. Total counts toward the new value over 240ms (cancel on next input). Bar highlight transitions over 140ms. Reduced motion: values jump directly.",
      "Responsive behaviour":
        "Below 900px the breakdown card moves under the chart. Below 480px the chart becomes a vertical list of tiers with the active one marked. The thumb is at least 28px for touch.",
      Accessibility:
        "Native input type range with aria-valuetext ('120,000 renders'). Number input labelled and kept in sync. The total sits in an aria-live polite region, throttled to announce once the user pauses for 500ms. Active tier is marked with text, not colour alone.",
      "Technology and constraints": `${TECH_BASE} Write a pure function estimate(renders): { lines, totalMinor } in integer cents; no floating-point money.`,
      Deliverables:
        "`components/pricing/meter-usage-pricing.tsx`, `usage-slider.tsx` (client), `lib/pricing/estimate.ts` and `estimate.test.ts` covering tier boundaries.",
      "Acceptance criteria":
        "Tests pass at 0, 10,000, 10,001, 100,000, 500,000 and 1,000,000 renders, including the base fee. Slider and number input never disagree, and typing a value outside the range clamps it with a visible note. Screen readers hear the total once the user pauses, without spam. The estimate card states that it is an estimate and links to full billing terms.",
    }),
    poster: "section-meter-usage-pricing",
    version: 1,
    updatedAt: UPDATED,
  },
];
