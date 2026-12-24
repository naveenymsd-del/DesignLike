import type { PromptEntry } from "@/types/catalog";

export const smallMachinesMuseum: PromptEntry = {
  slug: "small-machines-museum",
  title: "Museum of Small Machines website build brief",
  summary:
    "A premium build brief for a playful, precise museum website built around exploded diagrams, with visit info, a collection explorer and school visits.",
  category: "websites",
  style: ["Diagrammatic", "Playful", "Bold colour"],
  industry: ["Museum", "Culture", "Education"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "premium",
  price: { amountMinor: 600, currency: "USD" },
  instructions:
    "Paste the brief into your AI coding tool in an empty Next.js project. Replace museum name, address, prices and opening times with your own. Build the exploded-diagram hero first and confirm it works with keyboard and reduced motion before moving on.",
  expectedOutput:
    "A museum website with home, visit, collection explorer, object detail, exhibitions, learning and about pages, an interactive exploded-diagram hero, typed collection data and a token file.",
  sections: [
    {
      heading: "Role",
      body: `You are a designer and frontend engineer experienced with cultural institutions. You know museum sites have two jobs that pull in different directions: practical visit planning for families and tourists, and inviting curiosity about the collection. You make both work.`,
    },
    {
      heading: "Objective",
      body: `Build the website for the Museum of Small Machines, a museum of clockwork, pocket mechanisms, music boxes, typewriter parts and other small devices. The site should feel like a beautifully printed museum label crossed with an engineer's exploded diagram: precise, numbered, a little bit joyful.

Goals:
- Answer "Is it open, how much, how do I get there?" within one tap from every page.
- Make the collection explorable online, object by object.
- Promote the current exhibition and school visits.`,
    },
    {
      heading: "Project context",
      body: `Audience: families planning a weekend visit, teachers booking school groups, tourists on mobile, and enthusiasts browsing the collection on desktop. Staff update opening hours and exhibitions through typed data files.

All names, dates, prices and objects are placeholders: "Free for under 16s, adults 12 (placeholder)", "Open Wed to Sun, 10:00 to 17:00 (placeholder)". Do not invent visitor reviews, awards or real artefact provenance. Objects should be generic and fictional (for example "Pocket counter, maker unknown, c. 1890 (sample)").`,
    },
    {
      heading: "Visual direction",
      body: `Museum-card yellow and enamel blue, black line drawings, off-white paper. The signature hero is an exploded diagram of a pocket mechanism: a case, a dial, three gears, a spring and a crown separated along a diagonal axis, drawn in 2px black lines with enamel-blue fills on selected parts. Numbered callouts (1 to 6) connect to a parts legend.

Numbered callouts become the site's language: navigation items, visit steps and gallery sections are numbered like parts. Object labels mimic museum wall cards: object name, maker, date, material, accession number. Use large flat colour blocks rather than shadows.`,
    },
    {
      heading: "Layout & page structure",
      body: `Routes:
- Home: status bar ("Open today until 17:00" computed from the hours data on the client), hero with diagram and headline ("Tiny machines, taken apart." placeholder), buttons "Plan your visit" and "Explore the collection", current exhibition panel, collection highlights (six objects), family and school blocks, newsletter.
- Visit: hours table, admission, getting here, accessibility of the building, facilities, FAQ.
- Collection: grid of objects with filters (type, century, material) and search.
- Object detail: large image slot, wall-card details, a mini exploded diagram if available, related objects.
- Exhibitions: current, upcoming, past.
- Learning: school visits with booking enquiry form, family trails.
- About.
Grid: 12 columns, 1280px max, 24px gutters. The hero diagram spans columns 6 to 12; the legend sits in columns 1 to 5 under the headline.`,
    },
    {
      heading: "Components",
      body: `- OpenStatus: reads hours data and current time on the client only, renders "Open today until 17:00" or "Closed today, opens Wednesday at 10:00", with a server-rendered fallback "See opening hours".
- ExplodedDiagram: SVG with named parts; each part is linked to a legend item by number.
- PartsLegend: ordered list of parts; each item is a button that highlights its part.
- WallCard: object metadata in a label layout with accession number.
- ObjectCard, FilterPanel, SearchField, ExhibitionPanel (dates, location in building), HoursTable, AdmissionTable, FaqAccordion, SchoolEnquiryForm, Footer with address and hours.`,
    },
    {
      heading: "Typography system",
      body: `- Display: a sturdy grotesk with character such as Space Grotesk or Bricolage Grotesque, 600 and 700.
- Text: a highly legible sans such as Atkinson Hyperlegible or IBM Plex Sans, 400 and 600; chosen for younger readers and low-vision visitors.
- Callout numerals: the display face at weight 700 inside 28px circles.
- Scale (desktop / mobile, line-height): hero 84/46px at 0.95; h1 56/36px at 1.05; h2 36/26px at 1.15; h3 22/19px at 1.25; body 18/17px at 1.6; wall-card 15px at 1.45.
- Accession numbers use tabular figures, not a monospace.`,
    },
    {
      heading: "Colour",
      body: `- card-yellow #F6C945: hero background, exhibition panel, highlights.
- enamel-blue #1F4E9C: primary actions, selected parts, links.
- black #121212: line drawings, text.
- paper #FAF7EF: page background.
- paper-2 #EFEADB: cards and table stripes.
- signal-red #D8432F: closed status and error, always with text.
- success-green #2F7A4D: open status, always with text.
Contrast: black on card-yellow about 13:1; white on enamel-blue about 8:1; enamel-blue on paper about 7.5:1.`,
    },
    {
      heading: "Interaction",
      body: `- Hovering or focusing a legend item highlights the matching part (fill enamel-blue, others drop to 40% opacity) and draws its callout line.
- Clicking a part (also a focusable SVG group with role="button") does the same in reverse.
- A toggle "Assemble" or "Take apart" moves parts between assembled and exploded positions.
- Collection filters update the URL and show "24 objects" in an aria-live region.
- School enquiry form validates on submit and returns an honest message until email is configured.`,
    },
    {
      heading: "Animation sequence",
      body: `1. Hero load: diagram starts assembled; at 300ms parts separate along the diagonal axis over 900ms, cubic-bezier(0.34, 1.4, 0.5, 1) for a slight mechanical overshoot, staggered 60ms per part from the case outward.
2. 1100ms: callout lines draw in over 300ms each, staggered 50ms; numbers fade in.
3. Idle: the largest gear rotates 360 degrees over 24s linear, infinite. Pause when off-screen (IntersectionObserver) or when the tab is hidden.
4. Assemble toggle reverses step 1 over 600ms.
Under prefers-reduced-motion: render the exploded state, no rotation, the toggle swaps instantly.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Mobile: open status pinned at top; diagram sits above the headline at full width with the axis vertical; legend becomes a horizontally scrollable row of numbered chips; filters in a bottom sheet dialog.
- Tablet: diagram and legend side by side, headline above.
- Desktop: full composition as described.
- The visit page tables become stacked cards below 640px.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA plus attention to cognitive load: short sentences, clear headings, plain-language visit info.
- Diagram: role="group" with an accessible name; every part has a title; the legend is the primary accessible interface.
- Open status never relies on red or green alone; it states the words.
- Accessibility page section covers step-free access, seating, quiet hours and assistance animals (placeholder content).
- Visible focus rings, 2px black with a 2px card-yellow offset on yellow backgrounds.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with tokens.
- content/hours.ts, content/objects.ts, content/exhibitions.ts as typed data; object pages generated with generateStaticParams.
- OpenStatus is a small client component; any current-time logic runs only in the browser.
- Diagram parts positions defined as data so other objects can get their own diagrams.
- zod for the school enquiry form.`,
    },
    {
      heading: "Expected deliverables",
      body: `- All routes, 18 placeholder objects, 3 exhibitions, the hero diagram and two smaller object diagrams.
- Token file, components, README on updating hours and adding objects.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Every legend item and diagram part works with mouse, touch and keyboard.
- Opening hours and admission are reachable in one tap from every page.
- The gear rotation pauses when off-screen and is absent under reduced motion.
- No invented provenance, reviews or awards; sample data is labelled.
- Lint and types pass; no console errors.`,
    },
  ],
  poster: "small-machines-museum",
  version: 1,
  updatedAt: "2026-12-10T09:00:00.000Z",
};
