import type { PromptEntry } from "@/types/catalog";

export const commonAcreNonprofit: PromptEntry = {
  slug: "common-acre-nonprofit",
  title: "Common Acre land trust campaign landing page build brief",
  summary:
    "A warm, transparent donation campaign page for a community land trust, where a 40-acre plot map fills parcel by parcel as funds arrive.",
  category: "landing-pages",
  style: ["Warm", "Editorial", "Data-led"],
  industry: ["Nonprofit", "Agriculture", "Community"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "premium",
  price: { amountMinor: 300, currency: "USD" },
  instructions:
    "Paste the brief into your AI coding tool in a new Next.js project. Every figure in it is an example: before launch, replace them with your organisation's audited numbers and connect the donate button to your real payment provider. Ask for the plot map component first, then the rest of the page.",
  expectedOutput:
    "A campaign landing page with an accessible SVG plot map driven by a funding total, donation tiers with a custom amount, a transparent budget breakdown, local stories, FAQ and a footer with charity registration details.",
  poster: "common-acre-nonprofit",
  version: 1,
  updatedAt: "2026-12-11T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a designer-engineer who builds fundraising pages for small charities. You know trust comes from specifics: where the money goes, who decides, and what happens if the target isn't met. You design for older donors on phones as carefully as for anyone else.`,
    },
    {
      heading: "Objective",
      body: `Build a single campaign page for Common Acre, a community land trust raising money to buy 40 acres of farmland on the edge of town and keep it permanently affordable for new growers. The page must show progress honestly, explain the plan, and make donating take under a minute. Primary action: "Donate". Secondary: "Read the land plan" (PDF placeholder).`,
    },
    {
      heading: "Project context",
      body: `Example campaign figures (clearly placeholders, held in one content file): target 480,000 in local currency, 12,000 per acre, 40 acres, raised so far 214,800, 1,312 donors, deadline 31 March 2027.

Audience: local residents, allotment holders, small funders, and people who have never heard of a land trust. Copy should explain "community land trust" in one plain sentence near the top.

Tone: neighbourly, specific, never guilt-driven. Sample headline: "Forty acres, held in common, for good." Subhead: "We have until March to buy Hollins Farm and keep it in local hands. Every 12,000 secures one more acre."

No invented testimonials. Stories section uses props for real stories with a placeholder state that says "Stories from our growers will appear here."`,
    },
    {
      heading: "Visual direction",
      body: `Field notebook meets parish noticeboard. Warm off-white paper, soil-brown text, a crisp plot map as the hero image. The map is a 5 by 8 grid of irregular field parcels (slightly varied quadrilaterals) with hedge lines between them; funded parcels fill in field green, the next parcel to be funded pulses gently in harvest yellow. A thin sky band sits above the map.

Use hand-feel details sparingly: a dotted footpath line across the map, small parcel numbers. No stock photos of hands holding soil.`,
    },
    {
      heading: "Layout & page structure",
      body: `Max width 1160px, text measure 640px.

1. Header: wordmark, "How it works", "Where the money goes", "FAQ", Donate button.
2. Hero: two columns on desktop. Left: headline, subhead, progress summary (raised, target, acres secured, days left), Donate button. Right: plot map with a legend.
3. What a land trust is: one paragraph plus a three-step strip (we buy, the trust holds, growers lease affordably).
4. Donation tiers: four tiers with concrete outcomes (example: 25 plants a hedge metre, 120 buys tools for the shared shed, 600 funds a twentieth of an acre, 12,000 secures a whole acre) plus a custom amount and a monthly toggle.
5. Where the money goes: a stacked bar plus table (land purchase 86%, legal and survey 6%, soil restoration 5%, campaign costs 3%).
6. If we fall short: a plain-language paragraph explaining what happens to donations.
7. Stories: three cards (placeholder state when empty).
8. FAQ: six questions.
9. Footer: registered charity number placeholder, address, contact, privacy link.`,
    },
    {
      heading: "Components",
      body: `- PlotMap: props raised, perAcre, total acres; computes funded parcels with Math.floor(raised / perAcre). Each parcel is an SVG path with a title element ("Acre 17, funded" or "Acre 18, next to fund"). Includes a legend with patterns as well as colours.
- ProgressSummary: definition list with raised, target, percentage, acres, days left; numbers formatted with Intl.NumberFormat.
- ProgressBar: native progress element styled, with visible text label.
- DonationTiers (client): radio group of tiers plus "Other amount" input with validation (min 5, numbers only), monthly or one-off segmented radio, and a Donate button that links to the payment provider URL built from the selection (placeholder base URL, with TODO).
- BudgetBreakdown: stacked bar (aria-hidden) plus a real table with the same data.
- StoryCard, FaqItem (details/summary), SiteHeader, SiteFooter.`,
    },
    {
      heading: "Typography system",
      body: `A sturdy old-style serif for headings (Source Serif 4) and a friendly sans for body and UI (Work Sans).

- H1: clamp(2.3rem, 5vw, 3.6rem) (1.08), weight 600
- H2: 1.875rem (1.2), weight 600
- H3: 1.25rem (1.3), sans weight 600
- Body: 1.0625rem (1.65); minimum body size on mobile 17px for older readers
- Numbers in progress summary: 2rem sans, tabular-nums, weight 600
- Small: 0.875rem (1.5)

Sentence case throughout.`,
    },
    {
      heading: "Colour",
      body: `- --paper: #FBF8F1 (background)
- --soil: #3B2A1E (text, primary button background with paper text)
- --soil-2: #6B5646 (secondary text; verify 4.5:1)
- --field: #7BA05B (funded parcels; pair with a diagonal hatch pattern)
- --field-deep: #4E6E36 (parcel outlines, links)
- --sky: #DCE8F0 (sky band, info panels)
- --harvest: #F2C14E (next parcel, highlights; never behind small text)
- --hedge: #B9AE98 (parcel borders and rules)

Unfunded parcels: paper with a 1px hedge outline. Focus ring: 3px #3B2A1E, 2px offset.`,
    },
    {
      heading: "Interaction",
      body: `- Hovering or focusing a parcel shows a small tooltip with its number and status; parcels are focusable only through a "Explore the map" toggle so tab order isn't flooded with 40 stops by default.
- Choosing a tier updates a sentence under the button: "Your 600 funds a twentieth of an acre." Custom amounts compute the fraction of an acre.
- Monthly toggle changes the button label to "Donate monthly".
- FAQ items open independently. Footer links underline on hover.`,
    },
    {
      heading: "Animation sequence",
      body: `- On first view of the map (IntersectionObserver, once): funded parcels fill in sequence, 25ms stagger, each 300ms, easing cubic-bezier(0.2, 0.8, 0.2, 1). Total under 2s for 40 parcels.
- Progress bar fills from 0 to the current percentage over 900ms in step with the map.
- The next parcel pulses: opacity 0.55 to 1 over 1600ms, infinite, ease-in-out. Stops when off-screen.
- Tier selection: selected card border thickens from 1 to 2px over 140ms.

Reduced motion: map and bar render filled; the next parcel shows a static yellow fill with a dashed border instead of pulsing.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints 640, 1024, 1440px.

- Under 640px: hero stacks with the progress summary first, the map second (full width, 5 by 8 grid keeps proportions), donate button sticky at the bottom of the viewport after the hero scrolls away (with safe-area padding). Tiers stack as full-width radio cards.
- 640 to 1023px: tiers in a 2 by 2 grid; budget table under the bar.
- 1024px and up: hero two columns, tiers in a row of four plus a custom row.
- The sticky donate bar never covers focused elements: add scroll-padding-bottom equal to its height.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. Funded vs unfunded parcels are distinguished by fill pattern, not colour alone; the legend explains both.
- The map has a text alternative: a sentence "17 of 40 acres secured" adjacent to it, and the SVG has role="img" with that label when not in explore mode.
- Donation tiers are a fieldset with legend; the custom amount has a label, inputmode="decimal", and inline error text tied with aria-describedby.
- Budget chart duplicated as a table.
- Large tap targets (48px) for tier cards and donate buttons.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, no any, Tailwind CSS with the palette as tokens.
- Campaign figures live in src/content/campaign.ts with a clear comment that they are examples. The page reads them at build time; no fake live counter.
- Client components: DonationTiers, PlotMap explore mode, sticky bar. Everything else server-rendered.
- No payment SDK in this build; the button links out with query parameters. Do not collect card details on this page.
- Metadata and Open Graph exported from the page.`,
    },
    {
      heading: "Expected deliverables",
      body: `- app/page.tsx, app/layout.tsx.
- Components in src/components/campaign, with a pure function computeParcels(raised, perAcre, acres) and a unit test for edge cases (0, exact multiples, over target).
- src/content/campaign.ts with example data and comments.
- A placeholder list: charity number, payment URL, land plan PDF, stories.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Changing raised in campaign.ts updates the map, bar, summary and acres count consistently.
- Over-target totals cap the map at 40 parcels and show "Target reached" text.
- Donating flow is fully keyboard operable and announces validation errors.
- Every chart has a text or table equivalent.
- No number on the page is presented as real without coming from campaign.ts.
- tsc and eslint pass; no horizontal scroll at 320px.`,
    },
  ],
};
