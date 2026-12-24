import type { Price, Resource, ResourceType, ThemeTone, Tier } from "@/types/catalog";
import { studio } from "./creators";

/**
 * Website and landing-page concepts. Each one is an original art direction shipped
 * as a poster preview plus a complete build brief (the linked prompt). They are not
 * coded templates: there is no downloadable source code or design file.
 */

interface ConceptInput {
  slug: string;
  title: string;
  summary: string;
  description: string;
  type: Extract<ResourceType, "website" | "landing-page">;
  tags: string[];
  tech: string[];
  styles: string[];
  industries: string[];
  tone: ThemeTone;
  animation: string[];
  tier: Tier;
  /** USD minor units, premium only. */
  amountMinor?: number;
  featured?: boolean;
  publishedAt: string;
  updatedAt: string;
}

const usd = (amountMinor: number): Price => ({ amountMinor, currency: "USD" });

function concept(c: ConceptInput): Resource {
  return {
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    description: c.description,
    type: c.type,
    category: c.type === "website" ? "websites" : "landing-pages",
    tags: c.tags,
    tech: c.tech,
    styles: c.styles,
    industries: c.industries,
    tone: c.tone,
    animation: c.animation,
    tier: c.tier,
    price: c.tier === "premium" && c.amountMinor ? usd(c.amountMinor) : undefined,
    license: c.tier === "premium" ? "dl-standard" : "dl-free",
    creator: studio,
    preview: { kind: "poster", key: c.slug },
    promptSlug: c.slug,
    files: [{ name: `${c.slug}-build-brief.txt`, description: "Complete build prompt", source: "prompt" }],
    featured: c.featured,
    sample: true,
    publishedAt: c.publishedAt,
    updatedAt: c.updatedAt,
  };
}

const NEXT_STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS"];

export const conceptResources: Resource[] = [
  concept({
    slug: "kiln-and-kern-studio",
    title: "Kiln & Kern studio website",
    summary: "A type-and-identity studio site led by a giant kerning specimen and a project index set like a type catalogue.",
    description: `Kiln & Kern is a website concept for a small studio that draws typefaces and builds identities around them. The art direction treats the homepage as a specimen sheet: bone paper (#F2ECE1), kiln terracotta (#C4512B), near-black ink and a single glaze blue for links. The hero is an oversized "Kk" pair with its metric lines exposed, baseline, x-height and sidebearings drawn as hairlines, so the first thing a visitor sees is the studio's actual craft.

The page structure runs from the specimen hero to a project index laid out as a typographic table (client, discipline, year, typeface used), then a short studio statement, a typefaces-for-licence section and a contact block. Case-study pages alternate full-bleed identity work with narrow, footnoted text columns on a 12-column grid.

Interaction is quiet and specific: letter pairs re-space on hover to show the kerning, the project table expands rows inline instead of jumping to a new page, and the type tester accepts the visitor's own text. Motion is limited to metric lines drawing in once on load, with a still frame for reduced motion.

It suits type foundries, identity studios and independent designers who want a portfolio that demonstrates taste rather than describes it. What you get is a poster preview and a complete build brief you can paste into Claude Code, Cursor, ChatGPT or Codex; it is a starting direction, not a coded template.`,
    type: "website",
    tags: ["portfolio", "studio", "typography", "specimen", "case studies"],
    tech: NEXT_STACK,
    styles: ["Editorial", "Typographic", "Swiss grid"],
    industries: ["Creative studio", "Type design"],
    tone: "light",
    animation: ["line draw", "hover"],
    tier: "free",
    featured: true,
    publishedAt: "2026-11-04T09:00:00.000Z",
    updatedAt: "2026-12-02T09:00:00.000Z",
  }),
  concept({
    slug: "plinth-architecture",
    title: "Plinth architecture practice website",
    summary: "A civic architecture practice presented through hairline elevations, a year-indexed project archive and drawings that build as you scroll.",
    description: `Plinth is a concept for a mid-sized practice known for concrete civic buildings: libraries, transit halls, schools. The palette is taken from the work itself, concrete (#D9D6D0), charcoal (#222320), a signal ochre (#D69A2D) used sparingly for wayfinding, and a drafting blue for line work. The hero is a hairline elevation of a building resting on an ochre plinth, with a dimension line and grid behind it.

The structure is a practice site in five parts: home, projects (indexed by year with site coordinates), practice and people, research and writing, and contact. Project pages open with a single large drawing, then move through a facts table, a plain-language narrative and a photo sequence, with the drawing set kept in a side rail.

Drawings draw in along their paths as they enter the viewport, measured lines snap to the grid, and the archive filters by typology and decade without reloading. Every animated drawing has a fully drawn static version for reduced motion and for print.

It is written for architecture and engineering practices, landscape studios and planners who need a calm, credible archive for competition juries and public clients. The download is a build brief and poster preview, not source code or drawings.`,
    type: "website",
    tags: ["architecture", "portfolio", "archive", "line drawing"],
    tech: NEXT_STACK,
    styles: ["Minimal", "Technical drawing", "Swiss grid"],
    industries: ["Architecture"],
    tone: "light",
    animation: ["scroll-driven", "line draw"],
    tier: "premium",
    amountMinor: 2400,
    publishedAt: "2026-11-06T09:00:00.000Z",
    updatedAt: "2026-12-03T09:00:00.000Z",
  }),
  concept({
    slug: "ledgerlight-fintech",
    title: "Ledgerlight cash-flow forecasting website",
    summary: "A calm, precise fintech site that sells a 13-week cash forecast with a ledger-ruled hero and honest security pages.",
    description: `Ledgerlight is a concept for a cash-flow forecasting product for small businesses. The art direction avoids the usual neon dashboard: ink green (#0F2A24), ledger mint (#CFF5E1) and receipt-paper white (#FBFAF5), with a single highlighter yellow (#E8FF6A) marking the runway band on the forecast chart. Numbers use tabular figures everywhere.

The site covers home, product (forecast, scenarios, alerts), pricing, security, customers and a help centre entry. The hero draws a 13-week forecast line across a ledger-ruled sheet and highlights the weeks where cash runs thin. Below it sit a three-step "connect, forecast, decide" explainer, a scenario comparison, a pricing table with a monthly/annual switch and a security section that uses clearly marked placeholders for any certifications rather than inventing them.

Interaction is about trust: the hero chart can be scrubbed by week with the keyboard, the scenario toggle animates the line between states in 320 ms, and every figure on the marketing site is labelled as example data.

It is aimed at fintech and B2B SaaS teams who need a credible, accessible marketing site that reads as careful rather than flashy. You receive a poster preview and a full build brief, not a coded template.`,
    type: "website",
    tags: ["saas", "fintech", "pricing", "data visualisation", "marketing site"],
    tech: NEXT_STACK,
    styles: ["Precise", "Calm", "Data-led"],
    industries: ["Fintech", "SaaS"],
    tone: "light",
    animation: ["chart draw", "state transition"],
    tier: "premium",
    amountMinor: 2800,
    featured: true,
    publishedAt: "2026-11-09T09:00:00.000Z",
    updatedAt: "2026-12-04T09:00:00.000Z",
  }),
  concept({
    slug: "tidewater-climate",
    title: "Tidewater ocean carbon website",
    summary: "A seaweed carbon-removal company explained through layered water, a scroll-driven depth gauge and transparent measurement pages.",
    description: `Tidewater is a concept for a climate company that grows kelp and sinks it to store carbon. The art direction uses deep sea (#06263A), kelp green (#2F7D5B), foam (#E6F2EE) and a sunlit coral (#FF8A5B) as the single warm accent. Layered wave bands frame the hero, and a depth gauge from 0 m to 200 m runs down the side of the homepage as the visitor scrolls.

The site has a home page told as a descent, a "how it works" process page, a science and measurement page explaining measurement, reporting and verification in plain language, a buyers page for carbon-removal purchasers, team and careers. A tonnes-removed counter appears on the home page, explicitly labelled as example data until real figures are connected, and an "uncertainties we are working on" section keeps the claims honest.

The depth gauge and wave layers move with scroll position, not on timers, and fall back to a static stacked illustration for reduced motion. Charts are readable as tables.

It is built for climate tech, research groups and impact-led startups that need to explain a physical process to buyers, scientists and the public at once. The resource is a poster preview plus a complete build brief.`,
    type: "website",
    tags: ["climate", "science", "storytelling", "scroll"],
    tech: NEXT_STACK,
    styles: ["Immersive", "Layered", "Organic"],
    industries: ["Climate", "Science"],
    tone: "dark",
    animation: ["scroll-driven", "parallax"],
    tier: "free",
    publishedAt: "2026-11-11T09:00:00.000Z",
    updatedAt: "2026-12-05T09:00:00.000Z",
  }),
  concept({
    slug: "low-hum-records",
    title: "Low Hum Records label website",
    summary: "A dark, dense label site for ambient and electronic releases, with vinyl-groove art and a player that follows you.",
    description: `Low Hum Records is a concept for an independent label releasing ambient and electronic music. The palette is near-black (#0B0B0C), oxide red (#E03E2D), tape beige (#E9E1D3) and dust grey. The hero is a set of concentric vinyl grooves crossed by a single waveform line, with the current release's catalogue number (LH-014) set large.

The structure is catalogue-first: home, releases (a dense grid sorted by catalogue number), artists, events, shop links and an about page. Release pages show artwork, a tracklist with preview buttons, credits and format availability. A persistent mini player sits at the bottom of the viewport and survives navigation.

Interaction centres on listening: previews start only on explicit play, the waveform scrubs with pointer or arrow keys, and the grooves rotate slowly only while audio is playing, stopping for reduced motion.

It suits labels, collectives, radio shows and artists who want their catalogue to feel like an archive rather than a feed. This is a build brief and poster preview, not a coded template or audio player package.`,
    type: "website",
    tags: ["music", "label", "audio player", "catalogue", "dark mode"],
    tech: NEXT_STACK,
    styles: ["Dark", "Minimal", "Archival"],
    industries: ["Music"],
    tone: "dark",
    animation: ["audio-reactive", "rotation"],
    tier: "premium",
    amountMinor: 1800,
    publishedAt: "2026-11-13T09:00:00.000Z",
    updatedAt: "2026-12-06T09:00:00.000Z",
  }),
  concept({
    slug: "osteria-fumo",
    title: "Osteria Fumo restaurant website",
    summary: "A wood-fire trattoria site with an ember-sun hero, a hand-set daily menu and booking that takes two taps.",
    description: `Osteria Fumo is a concept for a neighbourhood trattoria that cooks everything over wood. The palette is smoke cream (#F4EDE2), ember red (#B8341B), olive (#55602F) and char (#1E1A17). A large ember-sun circle rises behind a hand-set daily menu card in the hero, with a soft serif display face doing most of the talking.

Pages are the ones a restaurant actually needs: home, today's menu, reservations, the fire (a short story of the kitchen), private dining and visit (hours, address, access). The menu is real text, not a PDF, with allergens marked in words as well as symbols, and the reservations block sits in the hero on mobile.

Motion is warm but small: the ember sun breathes slightly on load, wisps of smoke drift once, and the menu card settles into place. Everything is still under reduced motion, and the booking flow never waits on animation.

It suits restaurants, bakeries, wine bars and food producers who want a site with character that still loads fast on a phone in the street. The resource is a poster preview plus a complete build brief.`,
    type: "website",
    tags: ["restaurant", "menu", "reservations", "hospitality"],
    tech: NEXT_STACK,
    styles: ["Warm", "Editorial", "Hand-set"],
    industries: ["Restaurant", "Hospitality"],
    tone: "light",
    animation: ["ambient", "load sequence"],
    tier: "free",
    publishedAt: "2026-11-16T09:00:00.000Z",
    updatedAt: "2026-12-06T12:00:00.000Z",
  }),
  concept({
    slug: "selvedge-atelier",
    title: "Selvedge denim atelier website",
    summary: "An indigo editorial lookbook for a slow denim atelier, with stitched details, vertical type and a made-to-order flow.",
    description: `Selvedge is a concept for a small atelier that cuts jeans and jackets to order from selvedge denim. The art direction is indigo (#1C2A5A), raw denim (#33457F), unbleached cotton (#EFE9DC) and the red selvedge line (#C8323C) used as the only accent. Dashed stitch lines, vertical set type and fabric weights in ounces become typographic details.

The site moves from an editorial lookbook home page to collections, a product page with fabric specs and a fit guide, a made-to-order flow (measurements, fabric, hardware, review), the workshop story and care and repairs. Product pages pair large imagery placeholders with a spec strip: weight, mill, weave, shrinkage.

Interaction is tactile: the stitch line draws along section edges as you scroll, the fit guide compares two cuts side by side, and the made-to-order steps keep progress in the URL so nothing is lost on refresh.

It is for fashion labels, makers and craft brands that sell fewer, better things and need the site to carry the story of how they are made. What you receive is a poster preview and a complete build brief, not a theme or source files.`,
    type: "website",
    tags: ["fashion", "ecommerce", "lookbook", "made to order"],
    tech: NEXT_STACK,
    styles: ["Editorial", "Craft", "Luxury quiet"],
    industries: ["Fashion", "Retail"],
    tone: "both",
    animation: ["line draw", "scroll-driven"],
    tier: "premium",
    amountMinor: 3000,
    featured: true,
    publishedAt: "2026-11-18T09:00:00.000Z",
    updatedAt: "2026-12-07T09:00:00.000Z",
  }),
  concept({
    slug: "halcyon-research-lab",
    title: "Halcyon AI research lab website",
    summary: "A sober, legible site for an interpretability lab, led by an attention-matrix hero and a citable research index.",
    description: `Halcyon is a concept for an AI research lab focused on interpretability. The art direction is deliberately un-hyped: paper white (#F7F7F4), graphite (#1A1C1E), one signal violet (#5B3DF5) and an amber (#FFB84D) used only inside data. The hero is a grid of squares shaded from violet to amber like an attention matrix, beside a plain statement of what the lab studies.

The structure is home, research (an index of papers with authors, date, venue and a "copy BibTeX" action), notebook-style article pages with figures and footnotes, people, careers and a policy page. Articles support inline citations, figure captions, and a reading-progress rail.

Interaction stays in service of reading: hovering a matrix cell reveals the token pair and weight, citations open in a popover without losing your place, and figures can be expanded to full width. No ambient motion runs behind text.

It suits research labs, university groups, think tanks and technical writers who publish long-form work and need it to be cited correctly. The resource is a poster preview plus a complete build brief.`,
    type: "website",
    tags: ["research", "ai", "publishing", "citations", "long-form"],
    tech: [...NEXT_STACK, "MDX"],
    styles: ["Minimal", "Academic", "Data-led"],
    industries: ["AI research", "Education"],
    tone: "light",
    animation: ["hover reveal"],
    tier: "premium",
    amountMinor: 2600,
    publishedAt: "2026-11-20T09:00:00.000Z",
    updatedAt: "2026-12-08T09:00:00.000Z",
  }),
  concept({
    slug: "small-machines-museum",
    title: "Museum of Small Machines website",
    summary: "A museum site with an exploded-diagram hero, clear visit information and a collection explorer built for curious kids and adults.",
    description: `The Museum of Small Machines is a concept for a museum of clocks, calculators, music boxes and other pocket mechanisms. The palette borrows from museum labels: card yellow (#F6C945), enamel blue (#1F4E9C), black and off-white. The hero is an exploded diagram of a mechanism with numbered callouts, each linking to an object in the collection.

Pages cover visit (hours, prices, access and getting here, placed first), what's on, the collection explorer, learning and school visits, support and membership, and about. Object pages show a numbered parts diagram, a plain-language "how it works", dimensions and provenance.

Interaction invites tinkering: callouts highlight their part on hover and focus, the collection can be browsed by mechanism type or decade, and a "how it moves" toggle animates a diagram slowly or shows numbered still frames for reduced motion.

It suits museums, science centres, archives and heritage organisations that must serve visitors, families and teachers on the same site. You get a poster preview and a full build brief; no collection data or code is included.`,
    type: "website",
    tags: ["museum", "culture", "collection", "education", "visit"],
    tech: NEXT_STACK,
    styles: ["Diagrammatic", "Bold", "Playful"],
    industries: ["Museum", "Culture"],
    tone: "light",
    animation: ["hover reveal", "diagram"],
    tier: "premium",
    amountMinor: 2200,
    publishedAt: "2026-11-23T09:00:00.000Z",
    updatedAt: "2026-12-09T09:00:00.000Z",
  }),
  concept({
    slug: "foxed-press",
    title: "Foxed Press publisher website",
    summary: "An independent literary press site with a shelf-of-spines hero, a browsable catalogue and a year-of-books subscription.",
    description: `Foxed Press is a concept for a small literary publisher. The palette is foxed paper (#EFE4CF), ink brown (#2B1E16), rust (#A4471F) and bookcloth green (#2E4A3B). The hero is a shelf of book spines of varying heights and colours with titles set vertically; each spine links to its book.

The site includes home, catalogue (filterable by genre and season), book pages with an excerpt to read in the browser, authors, the subscription ("the year's books"), events and submissions. Book pages put the opening pages first, then the details and where to buy, including independent bookshops.

Interaction is bookish: spines tilt slightly on hover and focus, excerpts open in a comfortable reading view with adjustable text size, and the subscription explains exactly what arrives and when.

It is for independent publishers, magazines, bookshops and literary organisations that want their site to feel like a well-made book. The resource is a poster preview and a complete build brief, not a coded template.`,
    type: "website",
    tags: ["publishing", "books", "catalogue", "subscription", "reading"],
    tech: NEXT_STACK,
    styles: ["Editorial", "Bookish", "Warm"],
    industries: ["Publishing"],
    tone: "light",
    animation: ["hover"],
    tier: "free",
    publishedAt: "2026-11-25T09:00:00.000Z",
    updatedAt: "2026-12-10T09:00:00.000Z",
  }),
  concept({
    slug: "patchbay-devtool",
    title: "Patchbay developer tool landing page",
    summary: "A dark landing page for a local-first API mocking CLI, with a patch-bay hero wired into a live-looking terminal.",
    description: `Patchbay is a landing-page concept for a command-line tool that mocks APIs locally. The art direction is a terminal-dark panel (#0E1116 and #161B22) with patch cables in four signal colours: red, amber, green and blue. The hero is a grid of jacks with curved cables running into a terminal window showing the tool's serve command.

The page tells one story in order: what it does in a sentence, a copyable install command, three feature rows (record, mock, replay) each with a short code sample, a comparison with hand-written mocks, a docs and changelog block, and a closing install call to action. Code is real-looking but clearly illustrative.

Cables settle into their jacks once on load, the terminal types a short scripted session, and the install command copies with a confirmation announced to screen readers. Under reduced motion the terminal shows the final state.

It is for developer tools, open-source projects and API companies whose audience will judge the product by its first code sample. The resource is a poster preview plus a full build brief.`,
    type: "landing-page",
    tags: ["developer tool", "cli", "open source", "dark mode", "code samples"],
    tech: NEXT_STACK,
    styles: ["Technical", "Dark", "Playful"],
    industries: ["Developer tools", "SaaS"],
    tone: "dark",
    animation: ["typing", "load sequence"],
    tier: "free",
    featured: true,
    publishedAt: "2026-11-27T09:00:00.000Z",
    updatedAt: "2026-12-10T12:00:00.000Z",
  }),
  concept({
    slug: "stillwater-wellness",
    title: "Stillwater breathwork landing page",
    summary: "A soft, slow landing page for a breathwork app, built around a breathing circle you can follow.",
    description: `Stillwater is a landing-page concept for a breathwork app. The palette is mist (#F3F1F7), dusk lilac (#CFC6E8), water blue (#8FB8C9) and deep plum (#2D2240) for text. The hero is a breathing circle that expands and contracts in a 4-7-8 rhythm with a quiet count beside it, so the page itself is a short session.

The page runs from the hero to how it works (three short exercises), what the research says (with claims kept modest and sources to be supplied), a day-in-the-app sequence, pricing with a free tier and an app store call to action. No invented reviews are included; the testimonial area is a marked placeholder.

The breathing circle can be paused, has a visible text count, and becomes static concentric rings under reduced motion. Gradients shift slowly only while the visitor is on the hero.

It is for wellness apps, therapists, meditation teachers and health brands that need calm, trustworthy pages. The resource is a poster preview and a complete build brief.`,
    type: "landing-page",
    tags: ["wellness", "app", "breathing", "mobile app launch"],
    tech: NEXT_STACK,
    styles: ["Soft", "Calm", "Organic"],
    industries: ["Wellness", "Health"],
    tone: "light",
    animation: ["ambient", "breathing loop"],
    tier: "premium",
    amountMinor: 1600,
    publishedAt: "2026-11-30T09:00:00.000Z",
    updatedAt: "2026-12-11T09:00:00.000Z",
  }),
  concept({
    slug: "moth-lantern-game",
    title: "Moth & Lantern game launch page",
    summary: "A night-forest launch page for a narrative game, with a lantern-lit hero, a trailer slot and a wishlist call to action.",
    description: `Moth & Lantern is a landing-page concept for a small studio's narrative adventure game. The palette is night (#0C0A14), lantern glow (#FFC15E), moth-wing dust (#B9A6C9) and ember (#F0653A). The hero layers forest silhouettes in depth, with a lantern's radial glow and a single moth circling it.

The page is a launch funnel: hero with wishlist button, trailer slot, the premise in three short beats, screenshots (placeholders until supplied), platforms and release window, a press kit block and a newsletter sign-up. Every external store link is labelled with where it goes.

The lantern glow follows the pointer gently on desktop, the forest layers shift with scroll, and the moth's flight loop pauses when off-screen or under reduced motion. The trailer never autoplays with sound.

It is for indie game studios, publishers and interactive storytellers preparing a store page push. The resource is a poster preview plus a complete build brief.`,
    type: "landing-page",
    tags: ["game", "launch", "trailer", "wishlist", "dark mode"],
    tech: NEXT_STACK,
    styles: ["Atmospheric", "Dark", "Illustrative"],
    industries: ["Games", "Entertainment"],
    tone: "dark",
    animation: ["parallax", "pointer-follow"],
    tier: "premium",
    amountMinor: 2000,
    publishedAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-11T12:00:00.000Z",
  }),
  concept({
    slug: "common-acre-nonprofit",
    title: "Common Acre land trust campaign page",
    summary: "A donation campaign page where a 40-acre plot map fills as money comes in, with a transparent budget and local stories.",
    description: `Common Acre is a landing-page concept for a community land trust raising money to buy farmland. The palette is paper (#FBF8F1), soil (#3B2A1E), field green (#7BA05B), sky (#DCE8F0) and harvest yellow (#F2C14E). The hero is a plot-grid map of 40 parcels that fill in as funds arrive; all figures are labelled as example data until connected to real totals.

The page moves from the map and a single donation button to why this land, donation tiers explained in terms of what each buys, a transparent budget breakdown, stories from local growers (placeholders for real, consented stories), FAQs on tax and governance, and a closing donate block.

Parcels fill with a short stagger when the section enters the viewport, the progress bar reports its value in text, and the donation form validates inline with clear error messages. Reduced motion shows the filled state immediately.

It is for nonprofits, community groups, cooperatives and civic campaigns that need to make a fundraising goal tangible and accountable. You receive a poster preview and a complete build brief; no payment integration is included.`,
    type: "landing-page",
    tags: ["nonprofit", "fundraising", "donation", "campaign", "community"],
    tech: NEXT_STACK,
    styles: ["Warm", "Illustrative", "Friendly"],
    industries: ["Nonprofit", "Agriculture"],
    tone: "light",
    animation: ["staggered reveal", "progress"],
    tier: "premium",
    amountMinor: 1400,
    publishedAt: "2026-12-02T09:00:00.000Z",
    updatedAt: "2026-12-12T09:00:00.000Z",
  }),
  concept({
    slug: "northlight-residences",
    title: "Northlight Residences launch page",
    summary: "A register-interest page for a timber apartment building, led by a sun-path diagram and a floor-plan selector.",
    description: `Northlight Residences is a landing-page concept for a mass-timber apartment development. The palette is birch (#EDE6DA), pine (#2F3B2F), daylight (#FFE7A8) and slate (#4A4F55). The hero draws the sun's path as an arc over a section through the building, showing how light reaches every home.

The page covers the building in a sentence, residence types with a floor-plan selector (studio to three bedrooms), materials and why timber, the neighbourhood, an indicative timeline, and a register-interest form. All prices, sizes and dates are clearly marked as indicative placeholders for the developer to replace.

The sun-path arc can be scrubbed through the day to move the light across the section, the floor-plan selector is a proper tab set, and the form explains what happens to submitted details. Reduced motion shows the midday state.

It is for property developers, housing associations and architects marketing a single building before completion. The resource is a poster preview and a complete build brief, not floor plans or code.`,
    type: "landing-page",
    tags: ["real estate", "property", "floor plans", "lead capture"],
    tech: NEXT_STACK,
    styles: ["Natural", "Architectural", "Calm"],
    industries: ["Real estate", "Architecture"],
    tone: "light",
    animation: ["scrubbable", "line draw"],
    tier: "premium",
    amountMinor: 2500,
    publishedAt: "2026-12-03T09:00:00.000Z",
    updatedAt: "2026-12-12T12:00:00.000Z",
  }),
];
