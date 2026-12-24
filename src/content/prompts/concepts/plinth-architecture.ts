import type { PromptEntry } from "@/types/catalog";

export const plinthArchitecture: PromptEntry = {
  slug: "plinth-architecture",
  title: "Plinth architecture practice website build brief",
  summary:
    "A build brief for an architecture practice site where hairline elevation drawings draw themselves in, projects are indexed by year and coordinates, and whitespace does the talking.",
  category: "websites",
  style: ["Minimal", "Architectural", "Line drawing"],
  industry: ["Architecture", "Civic buildings", "Urban design"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "SVG"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 600, currency: "USD" },
  instructions:
    "Paste the brief into a new session of your AI coding tool. Supply your own project list and drawings as SVG where you have them; the brief tells the model to generate simple placeholder elevations otherwise. Build in the order given under Expected deliverables.",
  expectedOutput:
    "A Next.js site with home, projects index, project detail, practice and contact pages, a reusable line-drawing component that animates SVG strokes on scroll, and a filterable year/coordinates index with placeholder projects.",
  poster: "plinth-architecture",
  version: 1,
  updatedAt: "2026-12-03T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior designer-engineer who has built websites for architecture practices. You understand orthographic drawings, the value of whitespace and the way architects want their work framed: calmly, precisely and without marketing noise. You write accessible, typed React and keep JavaScript to the minimum the interactions need.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Plinth, a 20-person architecture practice known for concrete civic buildings: libraries, transport halls, schools. The site must read like a well-set monograph: a hairline elevation drawing of a building on a heavy plinth opens the home page, the projects index is organised by year and site coordinates, and every project page balances drawings and photographs. The goal is credibility with public-sector clients and competition juries, plus recruitment.`,
    },
    {
      heading: "Project context",
      body: `- Audience: municipal client teams, competition juries, collaborating engineers, prospective staff.
- Content: 14 projects (use placeholders "Project name", "City", year, status: built, on site, competition). Each has a short description, a facts block (client, area in m², status, team), 4–8 images and 1–3 drawings.
- Copy direction: factual and spare. Sample home statement: "Plinth designs public buildings that are meant to be used hard and loved for a long time." Sample project sentence: "A district library raised on a stepped concrete base that doubles as the town's outdoor reading room."
- No fabricated awards; leave an "Awards" list empty-state-ready.`,
    },
    {
      heading: "Visual direction",
      body: `Concrete and paper. Large fields of warm concrete grey, charcoal hairlines, one signal ochre used sparingly for the current state (active filter, current page, hovered row). Drafting-blue lines appear only inside drawings as construction lines. Imagery is architectural photography with generous margins, never edge-to-edge carousels. Drawings are first-class: section, elevation and axonometric line art at 1px stroke weight, rendered as inline SVG so they stay sharp.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: header with wordmark "Plinth" left, Projects, Practice, Contact right. Hero: a wide SVG elevation of a building sitting on a solid plinth block, occupying 70% of viewport height, with a dimension line underneath and the statement set below in 6 columns. Then "Selected projects" as three large image-plus-caption rows, then a short practice paragraph and a news list (3 items).
- Projects index: a list grouped by year (descending). Each row: year, project name, city, coordinates (e.g. 52.37° N, 4.89° E as placeholder), status. Filter bar above: status (all, built, on site, competition) and typology (library, transport, education, housing).
- Project detail: title and facts block in a two-column header, then a rhythm of one full-width image, one drawing on concrete background, two half-width images. End with credits and next project.
- Practice: approach, people grid (name and role only, placeholder portraits as grey blocks), careers section with open roles or an empty state.
- Contact: offices with address, map link (external link, no embedded map required), press email.
Grid: 12 columns, 32px gutters desktop, 20px tablet, 16px mobile. Max width 1600px. Section spacing 160px desktop, 96px mobile.`,
    },
    {
      heading: "Components",
      body: `- LineDrawing: accepts an SVG path list and animates strokes on first view. Props: paths, viewBox, strokeColor, duration, label.
- ElevationHero: specific composition of LineDrawing with a filled plinth rectangle and dimension annotations.
- ProjectIndex, YearGroup, ProjectRow (link row with hover state).
- FilterBar: two radio groups styled as segmented controls, synced to the URL query string.
- FactsBlock: dl.
- ImageRhythm: lays out a project's media array using the pattern described above.
- PeopleGrid, RoleList with empty state.`,
    },
    {
      heading: "Typography system",
      body: `A condensed grotesk for headings (e.g. "Archivo Narrow" or a comparable open-source condensed face) and a neutral grotesk for text (e.g. "Inter Tight" or IBM Plex Sans). All sentence case.
- Display: clamp(3rem, 7vw, 6.5rem), line height 0.95, tracking -0.02em.
- H2: 2.25rem desktop, 1.75rem mobile, 1.1.
- H3: 1.25rem, 1.3.
- Body: 1rem, 1.65, max width 62ch.
- Captions and facts: 0.8125rem, 1.45, colour charcoal at 75% opacity.
- Coordinates and years use tabular numerals.`,
    },
    {
      heading: "Colour",
      body: `Tokens:
- --concrete: #D9D6D0 (page background)
- --concrete-2: #CBC7BF (drawing panels)
- --charcoal: #222320 (text, hairlines)
- --ochre: #D69A2D (active and current state only; never for body text)
- --draft: #2D5DA8 (construction lines inside drawings, focus ring)
- --white: #F7F6F3 (form fields, image mats)
Charcoal on concrete is above 11:1. Ochre is decorative or paired with an underline and text so status never depends on colour alone.`,
    },
    {
      heading: "Interaction",
      body: `- Project rows: on hover/focus, the row's rule turns ochre, the name shifts 8px right and a 160px thumbnail appears aligned to the right edge (desktop only).
- FilterBar updates the list instantly, writes ?status=&type= to the URL with router.replace, and announces "Showing 6 projects" in an aria-live region.
- Drawings: click opens a full-screen viewer with pan (drag) and zoom (buttons plus keyboard + and -). Escape closes it.
- Images open in the same viewer with left/right arrow navigation.`,
    },
    {
      heading: "Animation sequence",
      body: `- Home hero: the plinth block fades in first (0–300ms). Then building lines draw via stroke-dashoffset from ground up, total 1400ms, staggered 40ms per path, easing cubic-bezier(0.65, 0, 0.35, 1). Dimension line and label appear at 1500ms over 240ms.
- Project drawings: draw once when 30% visible (IntersectionObserver), 1000ms.
- Index filter: removed rows collapse height over 240ms; added rows fade in 140ms.
- Reduced motion: drawings render fully drawn, no collapse animation, viewer opens without scale.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Mobile: hero drawing crops to the central bay and keeps the plinth; index rows show name, city and year only; filters move into a disclosure labelled "Filter projects".
- Tablet: two-column project header becomes single column; image rhythm uses full width for all images.
- Wide: drawings scale with viewport up to 1600px; never upscale photographs beyond their intrinsic size.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. Each drawing has a text description (e.g. "South elevation of the district library on its stepped base").
- Viewer is a proper modal dialog with focus trap, labelled close button and keyboard zoom.
- Filters are native radio inputs with visible labels.
- Coordinates are presented as text, not images.
- Respect prefers-reduced-motion and prefers-contrast (increase hairline weight to 1.5px).`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with the tokens above.
- Server components by default; LineDrawing, FilterBar and the viewer are client components.
- Projects in a typed data file with generateStaticParams for detail pages.
- Use next/image with blur placeholders. Keep total JS for the home page under 90KB gzipped.
- No map embeds or third-party trackers.`,
    },
    {
      heading: "Expected deliverables",
      body: `- Routes: /, /projects, /projects/[slug], /practice, /contact.
- LineDrawing component with a placeholder elevation path set for the hero (simple rectilinear facade with a colonnade and stepped plinth).
- Typed project data with 14 placeholder entries marked "Replace with real project".
- README section on adding drawings exported from CAD as cleaned SVG.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The hero drawing animates once on load in under 2 seconds and is fully drawn with reduced motion.
- Filters work by keyboard, reflect in the URL and survive reload.
- Viewer supports keyboard zoom and closes with Escape, returning focus.
- No layout shift above 0.05 CLS; images have explicit dimensions.
- Lint and type check pass; no hardcoded colours outside tokens.`,
    },
  ],
};
