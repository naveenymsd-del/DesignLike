import type { PromptEntry } from "@/types/catalog";

export const tidewaterClimate: PromptEntry = {
  slug: "tidewater-climate",
  title: "Tidewater climate website build brief",
  summary:
    "A build brief for an ocean carbon removal company site told through layered wave bands, a scroll-driven depth gauge and transparent measurement pages.",
  category: "websites",
  style: ["Immersive", "Scrollytelling", "Scientific"],
  industry: ["Climate", "Ocean science", "Carbon removal"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Start a new project and paste this brief. Replace every example tonnage and partner with verified data before publishing; the brief asks the model to label example data so nothing ships by accident. Build the home scroll story first, then the science and MRV pages.",
  expectedOutput:
    "A Next.js site with a scroll-told home page (depth gauge from 0 to 200 metres), science, measurement (MRV), buyers and about pages, with a reduced-motion version of the scroll story and example figures clearly labelled.",
  poster: "tidewater-climate",
  version: 1,
  updatedAt: "2026-12-05T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior designer-engineer who builds science communication websites. You know how to make a scroll story feel immersive without hiding information, and you are strict about the difference between measured data and illustration.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Tidewater, a company that grows seaweed offshore and sinks part of the biomass to the deep sea to remove carbon. The home page is a vertical journey from the surface to 200 metres: as the visitor scrolls, a depth gauge descends and each depth reveals one part of the process. The site must persuade carbon-removal buyers and scientific reviewers that the method is measured carefully, and it must never overstate results.`,
    },
    {
      heading: "Project context",
      body: `- Audience: sustainability leads buying carbon removal, scientists and registries reviewing methodology, journalists, job seekers.
- Copy direction: calm, specific, humble about uncertainty. Sample headline: "Carbon removal that starts at the surface and is measured all the way down." Sample line: "We grow kelp offshore, sink a share of it below 1,000 metres and publish how we measure what stays there."
- Example figures (label every one "Example data"): tonnes verified to date, hectares under cultivation, monitoring buoys deployed.
- Include an "Uncertainties we are working on" section; do not remove it for marketing reasons.`,
    },
    {
      heading: "Visual direction",
      body: `Deep, cool and layered. Horizontal wave bands in descending blues form the background of the home story; each band is a flat SVG shape with a soft top edge. Kelp illustrated as simple tall strokes in kelp green. Sunlit coral appears only for calls to action and highlighted numbers, like a marker buoy. Science pages switch to a light foam background with diagrams and tables for long reading.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: transparent header over the surface band (wordmark, Science, Measurement, Buyers, About, "Talk to us"). Scroll story with five stops: 0m surface (headline), 10m growing (kelp lines), 50m harvest and sinking, 120m monitoring sensors, 200m and below (where carbon is stored, with a note that storage happens deeper than the page shows). A fixed depth gauge on the right edge shows the current depth. After the story: figures band (example data), buyer CTA, latest research notes.
- Science: long-form article layout with sidebar table of contents, diagrams, citations list.
- Measurement (MRV): how measurement, reporting and verification work; a sensor table; "Uncertainties we are working on".
- Buyers: what a purchase includes, delivery timelines, enquiry form.
- About: team, advisors (placeholders), careers.
Grid: 12 columns, 24px gutters; story content constrained to 6 columns, left aligned.`,
    },
    {
      heading: "Components",
      body: `- DepthStory: sticky container with stops; each stop has depth, title, body, illustration.
- DepthGauge: vertical scale 0–200m with a moving marker and a text readout ("Depth 50 m").
- WaveBand: SVG band with configurable colour and wave amplitude.
- FigureStat: large number with unit and an "Example data" tag.
- ArticleLayout with TableOfContents (highlights current heading), Citation list.
- EnquiryForm: organisation, volume range select, timeline select, message.`,
    },
    {
      heading: "Typography system",
      body: `A grotesk with a slightly technical feel for display (e.g. "Space Grotesk") and a highly readable serif or sans for long text (e.g. "Source Serif 4" for science pages, IBM Plex Sans elsewhere).
- Display: clamp(2.75rem, 6vw, 5.5rem), line height 1.0.
- H2: 2.25rem / 1.75rem, 1.1.
- Article body: 1.125rem, line height 1.7, 66ch.
- UI body: 1rem, 1.6.
- Gauge and figures: tabular numerals; gauge readout 0.875rem.`,
    },
    {
      heading: "Colour",
      body: `Tokens:
- --deep: #06263A (deepest band, text on light)
- --kelp: #2F7D5B (illustration, secondary buttons)
- --foam: #E6F2EE (light pages, text on deep)
- --coral: #FF8A5B (CTAs, marker; use deep text on coral for contrast)
- Intermediate bands: #0B3A55, #0F4E6E, #14668A, #1B7FA6 (surface)
Text on bands is always foam; check each band reaches 4.5:1 (the surface band needs a darker overlay behind text if it fails).`,
    },
    {
      heading: "Interaction",
      body: `- Scrolling drives the gauge marker and reveals each stop's text when it is 40% into view.
- Gauge ticks are links: activating "120 m" scrolls to that stop (smooth scroll unless reduced motion).
- Figures band: hovering/focusing a figure reveals its source note ("Example data, replace with registry figure").
- Article table of contents highlights the current section and is keyboard navigable.`,
    },
    {
      heading: "Animation sequence",
      body: `- Load: surface band waves drift horizontally at 20s per cycle (CSS transform, very subtle 8px amplitude). Headline fades in over 520ms.
- Scroll: band colour interpolates between stops; kelp strokes sway with a 6s ease-in-out loop; sinking biomass particles move down at a speed tied to scroll progress, never autoplaying fast.
- Stop text: opacity 0 to 1 and 16px rise over 240ms, cubic-bezier(0.2, 0.8, 0.2, 1).
- Reduced motion: no drift, no sway, no particles; stops render as a normal stacked page with the gauge replaced by static depth labels on each section.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Mobile: gauge becomes a thin horizontal progress bar under the header with a depth readout; stop text uses full width with 20px margins; illustrations reduce to 60% height.
- Tablet: gauge stays vertical but narrower (40px).
- Desktop: sticky illustrations sit in columns 7–12.
Ensure the scroll story never traps scroll or hijacks wheel events.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. The scroll story is readable as plain sections with headings in order, even without CSS.
- Gauge has aria-hidden visuals plus a nav landmark of depth links with text.
- Decorative bands and particles are aria-hidden.
- All example figures include text "Example data", not only a tag colour.
- Pause control for any looping animation longer than 5 seconds.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with tokens.
- Use IntersectionObserver and CSS scroll-driven animations where supported, with a JS fallback that uses requestAnimationFrame and pauses when the tab is hidden.
- Science articles authored in MDX or typed content files.
- No WebGL; SVG and CSS only. Keep the home page under 120KB of JS.`,
    },
    {
      heading: "Expected deliverables",
      body: `- Routes: /, /science, /measurement, /buyers, /about.
- DepthStory, DepthGauge, WaveBand components and the content for five stops.
- Token file, placeholder figures file with a single EXAMPLE flag that controls the label.
- README listing every claim that must be verified before launch.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Depth gauge accurately reflects scroll position and gauge links move focus to the target section.
- Reduced-motion users get a calm stacked page with no movement.
- Every number on the site is either sourced or labelled as example data.
- Text contrast passes on every band. Lint and type check pass.`,
    },
  ],
};
