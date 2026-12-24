import type { PromptEntry } from "@/types/catalog";

export const selvedgeAtelier: PromptEntry = {
  slug: "selvedge-atelier",
  title: "Selvedge denim atelier website build brief",
  summary:
    "A premium build brief for an editorial, indigo-dyed website for a slow denim atelier, with lookbook, fit guide and made-to-order flow.",
  category: "websites",
  style: ["Editorial", "Luxury", "Textural"],
  industry: ["Fashion", "Retail"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  instructions:
    "Paste the brief into Claude Code, Cursor or Codex in a fresh Next.js project. Swap in your own brand name, garment names and fabric specs. Build in the suggested order (tokens, components, lookbook, product, made-to-order) and review after each step.",
  expectedOutput:
    "A six-route fashion site with an editorial lookbook, garment detail pages, an interactive fit guide, a multi-step made-to-order request flow, a token file and typed product data.",
  sections: [
    {
      heading: "Role",
      body: `You are an art director turned frontend engineer who has built e-commerce for small fashion labels. You know that a slow-fashion brand sells patience and craft: pages should feel like a printed lookbook, but buying (or requesting a made-to-order pair) must be as clear as any good shop.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Selvedge, a small atelier that cuts and sews jeans and jackets from Japanese and Italian selvedge denim, mostly made to order. The site should make denim feel like a material with a story: weight, weave, the red selvedge line, the way indigo fades.

Goals:
- Present each season as an editorial lookbook.
- Explain each garment's fabric and construction in precise, typographic detail.
- Help customers pick a fit and size with confidence.
- Convert interest into a made-to-order request (with deposit handled later by a payment provider).`,
    },
    {
      heading: "Project context",
      body: `Audience: people who already know what "14oz sanforised" means, and curious newcomers who need a glossary. Most traffic comes from Instagram on mobile; most orders are placed on desktop.

There is no live inventory: garments are made in batches of about 20. Each garment has a lead time (placeholder "6 to 8 weeks"). All product names, prices and specs you generate are placeholders and must sit in one typed data file. Do not invent customer reviews or press.`,
    },
    {
      heading: "Visual direction",
      body: `Indigo, cotton, thread. The page background is unbleached cotton; deep indigo blocks act like dyed panels. A thin selvedge-red line runs as the signature detail: along the edge of the header, under active links, down the spine of the lookbook.

Dashed stitch lines (1.5px, dash 6, gap 4) outline cards and form fields on focus, like a chain stitch. Garment names are sometimes set vertically along the left edge of images (writing-mode vertical-rl). Fabric specs (weight in oz, mill, weave, shrinkage) are typographic details set large, not hidden in accordions.

Photography is central but must be swappable: use placeholder colour panels in raw denim with an "Image placeholder" caption until real photos are added. Never use stock models.`,
    },
    {
      heading: "Layout & page structure",
      body: `Routes:
- Home: full-bleed indigo hero with the season title ("Autumn cut, no. 07" placeholder), vertical garment name, a featured garment and two actions: "View the lookbook" and "Start a made-to-order request". Then: the cloth (fabric story), three featured garments, fit guide teaser, atelier process in five steps, newsletter.
- Lookbook: an asymmetric editorial sequence of 12 spreads alternating full-bleed images, two-up images and text spreads.
- Garments index: filter by type (jeans, jackets, shirts), fit and fabric weight.
- Garment detail: gallery, name, price, lead time, fabric spec table, construction notes, fit selector, size chart, "Request this garment".
- Fit guide: interactive comparison of four fits with measurements.
- Made to order: a four-step request flow.
Grid: 12 columns, 1360px max, 32px gutters desktop, 16px mobile. Lookbook spreads break the grid deliberately with negative margins.`,
    },
    {
      heading: "Components",
      body: `- SelvedgeRule: the 2px red line with a 1px cotton gap, used as divider and active indicator.
- VerticalLabel: rotated garment name, decorative duplicate of the real heading (aria-hidden).
- SpecTable: weight, mill, weave, dye, shrinkage, hardware; values in large numerals.
- GarmentCard: image slot, name, price, weight badge, lead time. Hover reveals a second image slot.
- FitSelector: radio group of four fits (Straight, Tapered, Relaxed, Wide) with an SVG silhouette that morphs between leg shapes.
- SizeChart: accessible table with cm and inch toggle.
- MtoStepper: steps Garment, Fit and size, Details (hem length, hardware), Contact; progress indicator with step names.
- Newsletter form, Footer with care guide and repair service links.`,
    },
    {
      heading: "Typography system",
      body: `- Display: a sharp didone or modern serif such as Bodoni Moda or Playfair Display, 400 and italic. Use sparingly for season titles and garment names.
- Text and UI: a neutral grotesk such as Neue Haas Unica alternatives (Inter, Instrument Sans), 400 and 500.
- Spec numerals: the grotesk at weight 300 with tabular figures.
- Scale (desktop / mobile, line-height): season title 120/56px at 0.9; h1 64/40px at 1.0; h2 40/28px at 1.1; spec value 48/32px at 1.0; body 17/16px at 1.65; caption 13px at 1.4 with 0.01em tracking.
- Long text measure: 62 characters maximum.`,
    },
    {
      heading: "Colour",
      body: `- indigo #1C2A5A: hero panels, headings on light, footer.
- raw-denim #33457F: secondary panels, hover on indigo, image placeholders.
- selvedge-red #C8323C: the signature line, focus accents, sale-free highlights. Use for lines and small marks, not large fills.
- cotton #EFE9DC: page background.
- cotton-light #F8F5EE: cards and form fields.
- thread #2A2622: body text on cotton.
- faded #8C97B8: secondary text on indigo.
Contrast: cotton on indigo about 11:1; thread on cotton above 12:1; selvedge-red on cotton about 5:1, acceptable for 16px+ text but use thread for long text.`,
    },
    {
      heading: "Interaction",
      body: `- Fit selector updates the silhouette, the measurement table and the URL (?fit=tapered) so fits can be shared.
- Garment gallery: thumbnails are buttons; arrow keys move between images; swipe on touch.
- Made-to-order stepper keeps state in the URL and localStorage so a refresh does not lose answers. Back and next buttons; the final step shows a summary with "Edit" links per step.
- Submitting the request calls a server action; until email is configured it says "Requests are not connected yet. Email us at the address in the footer."
- Size chart unit toggle is a two-option radio group.`,
    },
    {
      heading: "Animation sequence",
      body: `1. Hero load: the selvedge line draws across the top of the hero from left to right over 700ms, cubic-bezier(0.65, 0, 0.35, 1).
2. 200ms later the season title reveals with a vertical clip (clip-path inset from 100% to 0%) over 650ms, cubic-bezier(0.2, 0.8, 0.2, 1).
3. The vertical garment label slides 16px upward and fades in over 500ms, starting at 450ms.
4. Lookbook: spreads use a subtle parallax (image moves at 0.9 of scroll speed), capped at 40px displacement.
5. Fit silhouettes morph over 320ms ease-out when the fit changes.
6. Stitch focus outlines animate their dash offset once over 400ms.
Under prefers-reduced-motion: no parallax, no morph (swap instantly), lines appear fully drawn.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Mobile: hero stacks; vertical label becomes horizontal under the title; lookbook becomes a single column of spreads with captions below; spec table becomes a two-column definition list; stepper shows "Step 2 of 4" plus the step name.
- Tablet: two-up lookbook spreads; filters in a slide-over panel.
- Desktop: full editorial grid, filters in a left rail, sticky buy box on garment detail (top 96px).
- Wide: content caps at 1360px, full-bleed images extend to viewport edges.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. Focus ring: 2px selvedge-red outline plus 2px cotton offset; on indigo use cotton.
- Vertical text is decorative; the real heading is a normal h1 or h2.
- Fit selector is a native radio group with visible labels; the silhouette is aria-hidden and the measurements table carries the information.
- Stepper: each step is a fieldset with a legend; moving steps moves focus to the step heading.
- Image placeholders have meaningful alt text slots ("Tapered jean, 14oz, front view").`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with tokens as CSS variables.
- content/garments.ts: typed garments with slug, name, type, fits, sizes, price in minor units, lead time, fabric spec object, images array.
- Garment detail uses generateStaticParams from that file.
- Client components only for gallery, fit selector, filters and stepper.
- zod validation for the made-to-order request.
- No payment integration in this build; leave a clearly named stub function and a comment where a provider will plug in.`,
    },
    {
      heading: "Expected deliverables",
      body: `- All routes above, working with placeholder content.
- Token file, component files, garments data file with 8 placeholder garments.
- An SVG silhouette set for four fits.
- README covering how to add a garment, a lookbook spread and real photography.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The made-to-order flow can be completed with keyboard only, survives a refresh, and shows an honest not-connected message.
- Changing fit updates silhouette, table and URL.
- Fabric specs on every garment page come from data, not hard-coded markup.
- Lookbook reads well at 375px and at 1440px with no horizontal scroll.
- Reduced-motion users get no parallax or drawing animations. Lint and types pass.`,
    },
  ],
  poster: "selvedge-atelier",
  version: 1,
  updatedAt: "2026-12-08T09:00:00.000Z",
};
