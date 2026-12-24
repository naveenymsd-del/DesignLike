import type { PromptEntry } from "@/types/catalog";

export const northlightResidences: PromptEntry = {
  slug: "northlight-residences",
  title: "Northlight Residences real estate landing page build brief",
  summary:
    "A calm, daylight-led landing page for a timber apartment development, with a sun-path hero, a floor-plan selector and a register-interest form.",
  category: "landing-pages",
  style: ["Minimal", "Natural", "Architectural"],
  industry: ["Real estate", "Architecture"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 700, currency: "USD" },
  instructions:
    "Paste the brief into your AI coding tool inside a new Next.js project. Replace the example residences, prices and floor areas with the developer's verified schedule before publishing, and connect the form to your CRM or a server action. Ask the assistant to build the residence selector as an isolated component first.",
  expectedOutput:
    "A landing page with an SVG sun-path hero over a building section, a residence-type selector with switchable floor plans and specs, materials and sustainability sections, a location block and a validated register-interest form.",
  poster: "northlight-residences",
  version: 1,
  updatedAt: "2026-12-12T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior designer-engineer who builds sales sites for architect-led residential developments. You let drawings and daylight do the selling, you present specifications precisely, and you treat lead forms with care for privacy.`,
    },
    {
      heading: "Objective",
      body: `Build the pre-launch landing page for Northlight Residences, 38 apartments in a six-storey cross-laminated timber building, designed around daylight. The page must convey the quality of light and materials, let buyers compare residence types, and collect registrations of interest. Primary action: "Register interest". Secondary: "Download the brochure" (placeholder PDF).`,
    },
    {
      heading: "Project context",
      body: `Example schedule (placeholders in one content file): one-bedroom from 52 square metres, two-bedroom from 74, three-bedroom from 98, two penthouses at 131. Prices "from" values are placeholders and must be labelled "Indicative, subject to change". Completion "Autumn 2028" (placeholder).

Buyers: owner-occupiers, often downsizers and young families, who care about energy bills, noise and light. They compare carefully and return several times.

Copy direction: quiet confidence, concrete details. Sample headline: "Every home faces the light." Subhead: "Thirty-eight timber apartments, planned around the path of the sun. Registrations are open ahead of release."

No fabricated awards, ratings or "only 3 left" urgency.`,
    },
    {
      heading: "Visual direction",
      body: `Scandinavian architectural restraint. Birch-coloured backgrounds, pine-green text, and a single warm daylight colour. The hero is a line drawing: a building section (six floors, balconies, timber grain hinted by fine parallel lines) under a dotted sun-path arc, with the sun at its winter and summer positions and light rays falling into the floors.

Photography slots exist (interiors, materials) but render as tinted placeholder panels with captions until real images are supplied. Thin 1px rules, generous spacing (section padding 120px desktop), square corners except buttons (6px).`,
    },
    {
      heading: "Layout & page structure",
      body: `12-column grid, max width 1280px, 24px gutters.

1. Header: wordmark, links (Residences, Materials, Location), "Register interest" button.
2. Hero: headline and subhead across columns 1 to 6, sun-path drawing across 6 to 12. Below, a facts strip: 38 homes, 6 storeys, CLT structure, target energy rating (placeholder).
3. Light: a short essay with a seasonal toggle (winter, equinox, summer) that moves the sun on the drawing.
4. Residences: tabbed selector (1 bed, 2 bed, 3 bed, penthouse). Each tab shows a floor plan (SVG), a spec list (area, bedrooms, bathrooms, aspect, outdoor space) and an indicative price.
5. Materials: four tiles (timber frame, wood-fibre insulation, triple glazing, lime plaster) with a one-line reason each.
6. Location: simple stylised map (SVG, not an embedded map) with walking times to placeholder points.
7. Register interest: form plus privacy note.
8. Footer: developer and architect credits (placeholders), legal note about indicative information.`,
    },
    {
      heading: "Components",
      body: `- SunPath (client for the toggle, server-renderable static): props season: "winter" | "equinox" | "summer"; positions the sun along the arc and adjusts ray angles (example elevations 15, 38, 61 degrees).
- ResidenceSelector (client): accessible tabs; FloorPlan SVGs drawn as simple wall outlines with room labels and a north arrow; SpecList as a dl.
- FactsStrip, MaterialTile, LocationMap (SVG with a text list of the same walking times), ImageSlot (placeholder panel with caption and aspect ratio prop).
- RegisterForm (client): fields name, email, phone (optional), residence type interest (checkbox group), timeframe (select), consent checkbox (unchecked by default). Validates with zod; submits to a server action stub that returns success without storing anything and says so in a code comment.`,
    },
    {
      heading: "Typography system",
      body: `A refined grotesk for everything (Neue Haas-style, use "Instrument Sans" or "Inter" via next/font) plus a light serif italic for pull quotes (Newsreader).

- H1: clamp(2.5rem, 5.6vw, 4.5rem) (1.04), weight 500, letter-spacing -0.025em
- H2: clamp(1.75rem, 3vw, 2.5rem) (1.12), weight 500
- H3: 1.25rem (1.3), weight 600
- Body: 1.0625rem (1.65)
- Spec values: 1rem tabular-nums; labels 0.8125rem secondary colour
- Pull quote: 1.75rem serif italic (1.35)

Sentence case; numbers with units use a thin space ("74 m²").`,
    },
    {
      heading: "Colour",
      body: `- --birch: #EDE6DA (background)
- --birch-2: #E3DACB (alternate sections, image placeholders)
- --pine: #2F3B2F (text, primary button background with birch text)
- --slate: #4A4F55 (secondary text, rules at 30% opacity)
- --daylight: #FFE7A8 (sun, light rays, selected tab indicator background)
- --daylight-deep: #C98A1B (sun outline, small accents; not for body text)

Drawings use pine at 1px for structure and slate at 0.5px for timber grain. Focus ring: 2px #2F3B2F with 3px offset.`,
    },
    {
      heading: "Interaction",
      body: `- Season toggle is a radio group; changing it moves the sun and rays and updates a caption ("21 December, noon: the sun reaches 4 metres into living rooms", example text).
- Residence tabs: arrow keys move between tabs, Home and End jump; the URL hash updates (#two-bed) so plans are shareable.
- Floor plans: hovering a room highlights its label; rooms are not interactive targets.
- Form: validate on blur after first submit; success state replaces the form with a confirmation and a link to the brochure. Errors summarised at the top with links to fields.`,
    },
    {
      heading: "Animation sequence",
      body: `- Load: the building section draws in with stroke-dashoffset over 1100ms, floors staggered bottom to top by 90ms, easing cubic-bezier(0.65, 0, 0.35, 1). The sun-path arc draws next over 700ms, then the sun fades in at the equinox position (300ms).
- Season change: the sun moves along the arc over 900ms (animate an angle and compute x and y per frame, or use offset-path), rays rotate in step, caption cross-fades in 200ms.
- Tab change: plan cross-fades 220ms; specs update without animation.
- No scroll-jacking and no parallax.

Reduced motion: drawings appear complete, season changes are instant.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints 640, 1024, 1440px.

- Under 640px: hero headline first, drawing below at full width; facts strip becomes a 2 by 2 grid. Residence tabs become a horizontally scrollable tab list with the selected tab scrolled into view. Plans scale to width with pinch-zoom permitted. Form fields full width, 48px tall.
- 640 to 1023px: drawing beside text at 50/50 if width allows, otherwise stacked; materials 2 by 2.
- 1024px and up: layout as specified; plan and specs side by side (7/5).
- 1440px and up: max width 1280px centred, section padding 140px.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. The sun-path drawing has a caption that conveys the same information as the animation.
- Floor plans have role="img" and an aria-label summarising rooms and aspect; the spec list carries the detail in text.
- Tabs follow the ARIA tabs pattern correctly.
- Form: visible labels, autocomplete attributes (name, email, tel), consent text adjacent to the checkbox, error summary focused on submit failure, success announced via aria-live.
- Daylight yellow never carries text; contrast checked for slate on birch-2.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with palette tokens.
- Residence data in src/content/residences.ts typed as an array of { id, label, areaSqm, beds, baths, aspect, outdoorSqm, priceFrom, plan }.
- Server action for the form with zod validation; no database in this build, no third-party form services.
- SVG drawings inline; no map embeds or tracking pixels. Images via next/image once real assets exist.
- Metadata, Open Graph and a canonical URL exported from the page.`,
    },
    {
      heading: "Expected deliverables",
      body: `- app/page.tsx, app/layout.tsx, app/actions.ts (form action stub).
- Components in src/components/northlight.
- src/content/residences.ts with example data and comments.
- A README note listing every placeholder (prices, areas, completion date, rating, credits, brochure URL).`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Season toggle and residence tabs are fully keyboard operable and announce state changes.
- Selected residence persists in the URL hash and survives reload.
- Form rejects invalid email, requires consent, and returns a clear success state; nothing is stored.
- All prices labelled indicative; no invented awards or scarcity messaging.
- Reduced motion renders static drawings.
- tsc and eslint pass; no horizontal scroll at 320px.`,
    },
  ],
};
