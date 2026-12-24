import type { PromptEntry } from "@/types/catalog";

export const ledgerlightFintech: PromptEntry = {
  slug: "ledgerlight-fintech",
  title: "Ledgerlight fintech website build brief",
  summary:
    "A build brief for a cash-flow forecasting product site with a 13-week forecast drawn across ledger paper, calm tabular figures and honest trust and security pages.",
  category: "websites",
  style: ["Calm", "Data-led", "Editorial"],
  industry: ["Fintech", "Small business", "SaaS"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "SVG"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 800, currency: "USD" },
  instructions:
    "Use this brief at the start of a new project in your AI coding tool. Swap in your product name, real pricing and verified security facts before launch; the brief instructs the model to leave clear placeholders wherever a claim needs evidence.",
  expectedOutput:
    "A multi-page marketing site (home, product, pricing, security, customers, about) with an animated SVG forecast hero, an interactive runway calculator, accessible pricing table and placeholder figures labelled as examples.",
  poster: "ledgerlight-fintech",
  version: 1,
  updatedAt: "2026-12-04T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior product designer and front-end engineer specialising in financial products. You know that trust in fintech comes from clarity, precise numbers and plain language, not from glossy gradients. You build accessible, typed React and you never invent compliance claims.`,
    },
    {
      heading: "Objective",
      body: `Build the marketing website for Ledgerlight, a cash-flow forecasting tool for small businesses (5–50 staff). It connects to bank feeds and accounting software and shows a 13-week forecast with a clear "runway" figure. The site must convert owners and finance leads to a free trial while making the product's precision tangible: the hero shows a forecast line drawn across ledger-ruled paper with the runway band highlighted.`,
    },
    {
      heading: "Project context",
      body: `- Audience: owner-operators who do their own books, part-time finance directors, bookkeepers who manage several clients.
- Pain points to address in copy: surprise cash crunches, spreadsheets that break, payroll anxiety.
- Sample headline: "See the next 13 weeks of cash before they happen." Supporting line: "Ledgerlight reads your bank and accounting data and draws a forecast you can actually plan with."
- Pricing (placeholder, mark as such): Starter, Growth, Advisor (for bookkeepers, per client).
- Every figure in examples is labelled "Example figures". Customer quotes are placeholders with "Customer name" until real, approved quotes exist.
- Security page lists only facts the team supplies; use bracketed placeholders like [Encryption standard] rather than inventing certifications.`,
    },
    {
      heading: "Visual direction",
      body: `Receipt paper and ink green, like a ledger book redesigned by a careful typographer. Thin ruled lines (every 32px) appear behind data visuals. Numbers are the hero: large tabular figures, aligned decimals, minus signs that are real minus characters. One highlighter yellow is used to mark the runway band and key figures, the way an accountant would mark a printout. No 3D coins, no stock photos of people pointing at laptops.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: header (wordmark, Product, Pricing, Security, Customers, Sign in, primary "Start free trial"). Hero: left 5 columns copy and CTAs, right 7 columns a ledger sheet with the 13-week forecast chart, week labels, a dashed zero line and the highlighted runway band with the label "Runway: 11 weeks (example)". Below: three-step "Connect, forecast, decide" band; feature rows alternating text and UI snippets; runway calculator; integrations strip (text logos as placeholders); security summary; pricing preview; final CTA.
- Product: deeper feature explanations with annotated UI crops built in HTML/CSS (not images).
- Pricing: three-tier table, monthly/annual toggle, FAQ.
- Security: data handling, access controls, hosting region, contact for security reports. Placeholders only where facts are missing.
- Customers: placeholder case-study cards.
- About: team mission, contact.
Grid: 12 columns, 24px gutters, max width 1280px.`,
    },
    {
      heading: "Components",
      body: `- ForecastChart: SVG line chart, 13 points, props for data, runway threshold and labels. Includes an accessible data table fallback.
- LedgerSheet: background with ruled lines and a left margin rule.
- RunwayCalculator: inputs for cash on hand, monthly income and monthly costs; outputs weeks of runway, with a small bar.
- PricingTable with BillingToggle (radio group), feature comparison rows using check icons with text labels.
- FeatureRow, StepBand, IntegrationStrip, FaqAccordion (native details/summary), CtaBand.
States: inputs show focus, invalid (with message) and disabled styles; buttons show hover, focus-visible, active and loading.`,
    },
    {
      heading: "Typography system",
      body: `A precise grotesk with excellent tabular figures (e.g. IBM Plex Sans or Inter) for everything, and a mono (e.g. JetBrains Mono) only for code snippets in API docs.
- Display: 4.5rem desktop / 2.75rem mobile, line height 1.02, tracking -0.025em.
- H2: 2.5rem / 1.875rem, 1.1.
- H3: 1.25rem, 1.3, weight 600.
- Body: 1.0625rem, 1.6.
- Figures: big number style 3.5rem, weight 500, tabular-nums, with units at 40% size.
- Small: 0.875rem, 1.45.`,
    },
    {
      heading: "Colour",
      body: `Tokens:
- --ink-green: #0F2A24 (text, primary buttons, chart line)
- --mint: #CFF5E1 (soft panels, positive values background)
- --paper: #FBFAF5 (page)
- --highlight: #E8FF6A (runway band, key figure marks; never text colour)
- --rule: #D9E2DC (ledger lines)
- --negative: #B3261E (negative cash, always paired with a minus sign and label)
Primary button: ink-green background, paper text. Focus ring: 2px ink-green with 2px paper offset. Check all text pairs reach 4.5:1.`,
    },
    {
      heading: "Interaction",
      body: `- Hovering or focusing a week on the forecast shows a tooltip card with week, opening balance, in, out and closing balance (example figures). Arrow keys move between weeks when the chart is focused.
- Runway calculator updates live with debounced input (150ms) and announces the result in an aria-live region: "About 9 weeks of runway at current rates."
- Billing toggle switches prices instantly and shows "Save 2 months" on annual.
- Start free trial buttons link to /signup (create a simple placeholder page stating sign-up is not connected yet).`,
    },
    {
      heading: "Animation sequence",
      body: `- Hero: ledger lines fade in 0–200ms; forecast line draws left to right over 1200ms with cubic-bezier(0.2, 0.8, 0.2, 1); data points pop in as the line passes them (scale 0.6 to 1, 140ms); runway band sweeps in from the left at 1100–1500ms; the runway label counts from 0 to 11 over 600ms.
- Calculator bar animates width over 240ms.
- Reduced motion: chart renders complete, counter shows final value, no sweep.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1280px.
- Mobile: hero stacks copy above chart; chart shows every second week label; tooltips become a fixed readout below the chart; pricing table becomes stacked cards with a "Compare features" disclosure.
- Tablet: feature rows stack; calculator inputs sit in a two-column grid.
- Desktop: full layout; sticky header shrinks from 80px to 64px after 40px scroll.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA throughout. The forecast chart has role="img" with a summary label plus a visually hidden table of all 13 weeks.
- Negative values use a minus sign and the word "short" in tooltips, never colour alone.
- Pricing comparison uses a real table with row and column headers.
- All form fields have visible labels and input mode set (inputmode="decimal").
- Currency formatting via Intl.NumberFormat.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS mapped to the tokens.
- Charts hand-built in SVG; no chart library.
- Static generation for all marketing pages. No analytics scripts by default.
- Number formatting isolated in a lib/format.ts helper with unit tests.
- No claims of regulation, certification or bank partnerships unless supplied; use bracketed placeholders.`,
    },
    {
      heading: "Expected deliverables",
      body: `- Routes: /, /product, /pricing, /security, /customers, /about, /signup (placeholder).
- ForecastChart and RunwayCalculator components with typed props and tests for the runway maths.
- Token CSS file, typed content files for features, pricing and FAQ.
- A list in the README of every placeholder that needs real data before launch.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Runway calculator returns correct weeks for known inputs (e.g. 60,000 cash, 20,000 income, 32,000 costs per month gives about 21.7 weeks).
- Chart is navigable by keyboard and has a table fallback.
- All example figures and quotes are visibly labelled as examples.
- Lighthouse accessibility 100, performance 95 or above on mobile.
- Lint and type check pass.`,
    },
  ],
};
