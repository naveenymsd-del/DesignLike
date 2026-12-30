import type { LicenseType, Price, Resource, ThemeTone } from "@/types/catalog";
import { studio } from "./creators";

// Website sections. Owned by the sections workstream.
//
// Each section is sold as a poster preview plus a build prompt. There is no
// downloadable code or design file behind these records: the prompt is the
// deliverable, written so an AI coding tool can build the section in your stack.

interface SectionInput {
  slug: string;
  title: string;
  summary: string;
  description: string;
  tags: string[];
  styles: string[];
  industries: string[];
  tone: ThemeTone;
  animation: string[];
  /** Price in US cents. Present only for premium sections. */
  priceMinor?: number;
  featured?: boolean;
  publishedAt: string;
  updatedAt?: string;
}

function section(input: SectionInput): Resource {
  const premium = input.priceMinor !== undefined;
  const price: Price | undefined = premium ? { amountMinor: input.priceMinor as number, currency: "USD" } : undefined;
  const license: LicenseType = premium ? "dl-standard" : "dl-free";
  return {
    slug: input.slug,
    title: input.title,
    summary: input.summary,
    description: input.description.trim(),
    type: "section",
    category: "sections",
    tags: input.tags,
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    styles: input.styles,
    industries: input.industries,
    tone: input.tone,
    animation: input.animation,
    tier: premium ? "premium" : "free",
    price,
    license,
    creator: studio,
    preview: { kind: "poster", key: `section-${input.slug}` },
    promptSlug: input.slug,
    files: [{ name: `${input.slug}-build-brief.txt`, description: "Build prompt for this section", source: "prompt" }],
    featured: input.featured,
    sample: true,
    publishedAt: input.publishedAt,
    updatedAt: input.updatedAt ?? input.publishedAt,
  };
}

const included =
  "What you get is a poster preview and a build prompt. The prompt spells out layout, states, colour values, motion timings, breakpoints and acceptance criteria, so Claude Code, Cursor, ChatGPT or Codex can build the section in your own codebase. It isn't a code download or a design file.";

export const sectionResources: Resource[] = [
  section({
    slug: "aperture-split-hero",
    title: "Aperture split hero",
    summary: "A two-column product hero that frames a screenshot like a mounted print, with crop marks and a caption card.",
    description: `
A confident split hero for products that have something real to show. The left column carries a small announcement link, a two-line display headline, a short lead and a primary and secondary button, closed by a row of three proof points. The right column mounts a product still on a light sheet with corner crop marks over a faint measurement grid, and a caption card overlaps the frame's lower-left corner to name what the screenshot shows.

Motion is restrained: the frame settles into place once on load and the caption card follows a beat later, both skipped under reduced motion. Below 900px the columns stack with the text first and the frame beneath it, cropped to a 4:3 window, and on the smallest screens the buttons go full width.

${included}`,
    tags: ["hero", "split layout", "product screenshot", "saas"],
    styles: ["Editorial", "Minimal"],
    industries: ["SaaS", "Developer tools"],
    tone: "light",
    animation: ["entrance"],
    featured: true,
    publishedAt: "2026-11-03T09:00:00.000Z",
  }),
  section({
    slug: "ticker-headline-hero",
    title: "Ticker headline hero",
    summary: "A dark hero whose first word sits in a split-flap departures board, flipping letter by letter through four alternatives.",
    description: `
A large serif headline on a warm, dark stage, with its first word set in a six-cell split-flap board, the kind that hangs over a station concourse. Each cell is a working flap: the upper leaf falls from the hinge, the lower leaf lands with a small bounce, and every letter steps through the alphabet to reach the next word, so a change ripples across the board with slightly uneven timing. A thin colour tab on the board changes with each word. Under the headline sit a lead, two actions and a smaller board of three figures that flips in step with the word.

The board has a fixed number of cells, so the line never reflows as it changes. It stops when the hero leaves the viewport or the tab is hidden, and a Pause motion button stops it at any time. Screen readers get the full sentence once rather than every flip. With reduced motion nothing flips: the first word stays on the board and the other three are listed as plain text under the headline. On small screens the headline steps down in size, the actions go full width and the figures wrap two to a row.

${included}`,
    tags: ["hero", "kinetic type", "headline", "dark", "split-flap"],
    styles: ["Bold", "Kinetic"],
    industries: ["SaaS", "Marketing", "Fintech"],
    tone: "dark",
    animation: ["text", "loop"],
    priceMinor: 600,
    featured: true,
    publishedAt: "2026-11-05T09:00:00.000Z",
  }),
  section({
    slug: "quiet-launch-hero",
    title: "Quiet launch hero",
    summary: "A centred waitlist hero with generous space, an inline email field and a modest line of social proof.",
    description: `
A pre-launch hero that trusts whitespace. An announcement pill sits above a centred headline, followed by a one-line lead, an inline email field joined to a "Join the waitlist" button, and a line of stacked initials with a short count of people already waiting. A faint paper grain keeps the page from feeling empty.

The form has real states: idle, focused, submitting, success and a specific error for an invalid address, announced through a polite live region. On phones the field and button stack to full width and the pill shortens its text rather than wrapping onto two lines.

${included}`,
    tags: ["hero", "waitlist", "email capture", "launch"],
    styles: ["Minimal", "Calm"],
    industries: ["Startups", "Consumer apps"],
    tone: "light",
    animation: ["entrance"],
    publishedAt: "2026-11-07T09:00:00.000Z",
  }),
  section({
    slug: "orbit-index-hero",
    title: "Orbit index hero",
    summary: "A dark hero with a central product mark circled by two slow orbits of feature chips that link into the page.",
    description: `
A product mark sits at the centre of two concentric rings, and each ring carries feature chips that drift slowly around it in opposite directions. Each chip is a real link to a feature section further down the page, so the hero doubles as an index. The headline and lead sit to the left on wide screens and above the orbit on narrow ones.

Rotation pauses on hover and focus so chips can be read and clicked, stops when the hero is off-screen, and is replaced by a still arrangement under reduced motion. Below 640px the orbit is replaced by a static grid of chips around a smaller mark, because tiny rotating targets are hard to tap.

${included}`,
    tags: ["hero", "orbit", "feature index", "dark"],
    styles: ["Futuristic", "Technical"],
    industries: ["AI", "Developer tools", "SaaS"],
    tone: "dark",
    animation: ["loop", "hover"],
    priceMinor: 700,
    publishedAt: "2026-11-10T09:00:00.000Z",
  }),
  section({
    slug: "dock-command-nav",
    title: "Dock command navigation",
    summary: "A floating pill navigation bar with a command palette trigger, a products mega panel and a mobile bottom dock.",
    description: `
A navigation bar detached from the top edge and set as a blurred pill: wordmark, four links, a search trigger with its keyboard shortcut and one primary action. The products link opens a mega panel with two columns of items, each with an icon and one-line description, beside a featured card. The search trigger opens a command palette that filters pages and actions as you type.

The palette and panel follow proper dialog and disclosure patterns: focus moves in, Escape closes, focus returns to the trigger, and arrow keys move through results. On phones the bar becomes a bottom dock with four icon buttons and labels, and a sheet slides up for the full menu.

${included}`,
    tags: ["navigation", "command palette", "mega menu", "mobile dock"],
    styles: ["Glass", "Modern"],
    industries: ["SaaS", "Developer tools"],
    tone: "both",
    animation: ["transition", "hover"],
    priceMinor: 500,
    publishedAt: "2026-11-12T09:00:00.000Z",
  }),
  section({
    slug: "margin-rail-nav",
    title: "Margin rail navigation",
    summary: "A full-width top bar that condenses on scroll, marks the current page with an underline rail and opens a full-screen mobile sheet.",
    description: `
A straightforward, well-made top navigation: wordmark on the left, links in the centre and actions on the right. As the page scrolls the bar condenses from 72px to 56px and gains a hairline bottom rule, and the current page is marked by an underline rail that slides between links rather than by colour alone.

On phones the links move into a full-screen sheet with large, easy-to-tap entries and the actions pinned to the bottom. The sheet traps focus, closes on Escape and restores scroll position when it closes.

${included}`,
    tags: ["navigation", "header", "sticky", "mobile menu"],
    styles: ["Minimal", "Editorial"],
    industries: ["Agencies", "SaaS", "Publishing"],
    tone: "light",
    animation: ["scroll"],
    publishedAt: "2026-11-14T09:00:00.000Z",
  }),
  section({
    slug: "colophon-footer",
    title: "Colophon footer",
    summary: "A dark editorial footer with link columns, a newsletter field, a colophon line and an oversized cropped wordmark.",
    description: `
A footer that ends the page with some ceremony. Four link columns and a newsletter field sit above a colophon line that names the typefaces and how the site was built, and the whole thing rests on a wordmark set so large it is cropped by the bottom edge of the page. A back-to-top link sits at the right of the colophon.

The wordmark is decorative and hidden from assistive technology, while the brand name stays available as text in the footer. On narrow screens the columns fold into two, then one, and the wordmark scales with the viewport width so its crop stays consistent.

${included}`,
    tags: ["footer", "newsletter", "wordmark", "editorial"],
    styles: ["Editorial", "Bold"],
    industries: ["Agencies", "Publishing", "Studios"],
    tone: "dark",
    animation: [],
    publishedAt: "2026-11-17T09:00:00.000Z",
  }),
  section({
    slug: "index-card-footer",
    title: "Index card footer",
    summary: "A compact light footer with link groups set as small bordered cards, a status line and a locale selector.",
    description: `
A practical footer for products with many pages. Link groups are set as small bordered index cards in a single row, each with a short heading, which makes a long list of links easy to scan. Under them run a status line, written out in words beside its indicator, a locale and currency selector, and the legal line.

The cards wrap into smaller grids as the screen narrows, down to a single column on the smallest phones, keeping their headings visible. The status text is the source of truth, so it reads correctly without the coloured dot.

${included}`,
    tags: ["footer", "sitemap", "status", "locale"],
    styles: ["Minimal", "Utilitarian"],
    industries: ["SaaS", "Developer tools", "E-commerce"],
    tone: "light",
    animation: [],
    publishedAt: "2026-11-19T09:00:00.000Z",
  }),
  section({
    slug: "ledger-pricing-table",
    title: "Ledger pricing table",
    summary: "Three plan columns with a monthly and annual toggle, followed by a grouped comparison ledger with a sticky plan header.",
    description: `
A complete pricing section for products with real plan differences. Three plan columns, with the middle one recommended, sit under a monthly and annual segmented control; switching to annual updates every price and notes the saving in words. Below the plans, a comparison ledger lists features in labelled groups, using checks, dashes and values, with the plan names held in a sticky header row as you scroll.

Checks and dashes carry text alternatives so the table reads correctly to screen readers, and the toggle is a proper radio group. On narrower screens the plan cards stack with the recommended plan first, and on phones the ledger becomes plan tabs that show one plan at a time against the feature list instead of squeezing columns side by side.

${included}`,
    tags: ["pricing", "comparison table", "billing toggle", "plans"],
    styles: ["Editorial", "Structured"],
    industries: ["SaaS", "Developer tools"],
    tone: "light",
    animation: ["transition"],
    priceMinor: 800,
    featured: true,
    publishedAt: "2026-11-21T09:00:00.000Z",
  }),
  section({
    slug: "meter-usage-pricing",
    title: "Meter usage pricing",
    summary: "A dark usage-based pricing section where a slider drives a live estimate, a stepped tier chart and a breakdown card.",
    description: `
Usage pricing is hard to read as a table, so this section lets visitors try it. A logarithmic slider sets monthly volume, and the estimate updates live as a base fee plus usage, with a stepped bar chart of price tiers highlighting the tier you're in and a breakdown card showing the arithmetic.

The slider supports keyboard steps and has a text input beside it for exact values, and the estimate is announced politely after the value settles rather than on every step. On tablets the breakdown card moves under the chart, and on phones the chart becomes a vertical list of tiers with the current one marked.

${included}`,
    tags: ["pricing", "usage-based", "calculator", "slider"],
    styles: ["Technical", "Data"],
    industries: ["Infrastructure", "AI", "Developer tools"],
    tone: "dark",
    animation: ["transition"],
    priceMinor: 600,
    publishedAt: "2026-11-24T09:00:00.000Z",
  }),
  section({
    slug: "plainspoken-pricing",
    title: "Plainspoken two-plan pricing",
    summary: "Two plan cards that state their limits in plain sentences and explain exactly what happens when you reach one.",
    description: `
A pricing section for products with one free plan and one paid plan, written to be trusted. Each card states its limits as sentences rather than feature bullets, and a short note under the cards explains what happens when you reach a limit, so nobody is surprised later. A single link points to the full FAQ.

The cards sit side by side from 768px and stack on phones with the paid plan first, so the recommended option is seen without scrolling past the free one. Buttons say exactly what they do, such as starting free or upgrading.

${included}`,
    tags: ["pricing", "two plans", "honest copy", "freemium"],
    styles: ["Minimal", "Calm"],
    industries: ["Consumer apps", "SaaS", "Tools"],
    tone: "light",
    animation: [],
    publishedAt: "2026-11-26T09:00:00.000Z",
  }),
  section({
    slug: "specimen-bento-features",
    title: "Specimen bento features",
    summary: "An asymmetric bento grid of feature tiles, each mounted like a specimen with crop marks and a small illustration.",
    description: `
A feature grid with rhythm: one large tile, two tall ones and three small ones, each presenting a single feature with a heading, one sentence and a small illustration. Every tile is mounted like a specimen on a light table, with crop marks at its corners, which gives the grid a consistent frame while the tile sizes vary.

The grid drops to two columns at tablet width and to one on phones, with the large tile staying first. Tiles lift slightly on hover only when they link somewhere, so the affordance stays honest.

${included}`,
    tags: ["features", "bento grid", "cards", "illustration"],
    styles: ["Editorial", "Playful"],
    industries: ["SaaS", "Design tools"],
    tone: "light",
    animation: ["hover"],
    publishedAt: "2026-11-28T09:00:00.000Z",
  }),
  section({
    slug: "sticky-chapter-features",
    title: "Sticky chapter features",
    summary: "A scrolling story of four numbered chapters beside a sticky visual that changes with each one.",
    description: `
For products that are best explained in steps. A sticky visual holds the left column while four numbered chapters scroll on the right, and the visual changes as each chapter becomes active. A thin progress rail tracks where you are, and each chapter number is a link you can jump to.

Active chapters are detected with an intersection observer rather than scroll listeners, and the visual swap is a short crossfade that becomes an instant swap under reduced motion. Below 900px the sticky column is dropped and each chapter carries its own visual inline.

${included}`,
    tags: ["features", "scrollytelling", "sticky", "steps"],
    styles: ["Editorial", "Product"],
    industries: ["SaaS", "Fintech", "AI"],
    tone: "both",
    animation: ["scroll", "transition"],
    priceMinor: 500,
    publishedAt: "2026-12-01T09:00:00.000Z",
  }),
  section({
    slug: "margin-note-features",
    title: "Margin note features",
    summary: "An editorial feature list where hand-drawn margin notes point to details in a small illustration.",
    description: `
Three feature rows, each with a headline and a short paragraph, sit beside a small illustration that is annotated with margin notes in a handwritten style, joined to the details they describe by thin leader lines. It reads like a designer's marked-up proof, which suits products with a craft story.

The annotations are real text, not part of an image, and are also listed in order for screen readers. On phones the leader lines are dropped and the notes become a numbered list under each illustration.

${included}`,
    tags: ["features", "annotations", "editorial", "illustration"],
    styles: ["Editorial", "Handmade"],
    industries: ["Design tools", "Agencies", "Education"],
    tone: "light",
    animation: [],
    publishedAt: "2026-12-03T09:00:00.000Z",
  }),
  section({
    slug: "pinboard-testimonial-wall",
    title: "Pinboard testimonial wall",
    summary: "A masonry wall of quotes with a featured quote, a few pinned notes and filter chips by role.",
    description: `
A testimonial wall that feels collected rather than templated. Quote cards of varying length fill a masonry layout, a few are set as slightly rotated pinned notes, and one larger featured quote anchors the top. Filter chips narrow the wall by role, and a "Show more" button reveals the next batch.

Filtering updates a live region with the number of quotes shown, and "Show more" moves focus to the first new card. Masonry drops from three columns to two, then one, and rotation is removed on phones so text stays easy to read.

${included}`,
    tags: ["testimonials", "social proof", "masonry", "filters"],
    styles: ["Playful", "Editorial"],
    industries: ["SaaS", "Consumer apps", "Education"],
    tone: "light",
    animation: ["hover"],
    publishedAt: "2026-12-05T09:00:00.000Z",
  }),
  section({
    slug: "split-ledger-faq",
    title: "Split ledger FAQ",
    summary: "A two-column FAQ with a sticky introduction on the left and a ruled, numbered accordion on the right.",
    description: `
A sticky introduction holds the left column, with a heading, a sentence and a link to contact support, while the right column lists questions as a numbered accordion separated by fine rules. One item opens by default so visitors can see the answer style straight away.

Each question is a button that controls its panel, and the open and closed state is shown by an icon and by aria-expanded, not by colour. On phones the introduction moves above the list and stops being sticky.

${included}`,
    tags: ["faq", "accordion", "support", "two column"],
    styles: ["Minimal", "Structured"],
    industries: ["SaaS", "E-commerce", "Services"],
    tone: "light",
    animation: ["transition"],
    publishedAt: "2026-12-08T09:00:00.000Z",
  }),
  section({
    slug: "signal-cta-band",
    title: "Signal CTA band",
    summary: "A full-bleed dark call-to-action band with a cobalt glow, two buttons and a slowly drawn signal line.",
    description: `
A closing call to action that earns its place at the end of a page. A dark full-bleed band with a soft cobalt glow holds a short headline, one line of supporting copy and two buttons, while a thin signal line draws itself across the background once.

The signal line is decorative and hidden from assistive technology, and it appears fully drawn under reduced motion. The buttons stack on phones with the primary action first and the band's padding scales with the viewport.

${included}`,
    tags: ["cta", "conversion", "band", "dark"],
    styles: ["Bold", "Technical"],
    industries: ["SaaS", "AI", "Developer tools"],
    tone: "dark",
    animation: ["entrance"],
    publishedAt: "2026-12-10T09:00:00.000Z",
  }),
  section({
    slug: "contact-sheet-team-grid",
    title: "Contact sheet team grid",
    summary: "A team section presented as a photographic contact sheet, with frame numbers and a grease-pencil mark.",
    description: `
A team grid laid out like a photographer's contact sheet: each person sits in a numbered frame along a film strip, and one frame is circled in grease pencil to highlight a featured person. Frames use photos if you have them and fall back to initials or abstract silhouettes when you don't, so the layout never depends on a full set of portraits.

Hover and focus reveal each person's role and links, and the same details are always available to keyboard and screen reader users. The sheet wraps to three frames per row on tablets, then two, then one, and on touch screens roles are always shown because hover isn't available.

${included}`,
    tags: ["team", "about", "people", "grid"],
    styles: ["Editorial", "Analog"],
    industries: ["Agencies", "Studios", "Startups"],
    tone: "light",
    animation: ["hover"],
    priceMinor: 400,
    publishedAt: "2026-12-12T09:00:00.000Z",
  }),
  section({
    slug: "masthead-press-strip",
    title: "Masthead press strip",
    summary: "A strip of publication wordmarks under a large pull quote, with an optional slow marquee.",
    description: `
A press section in two parts: a large pull quote with its source, and beneath it a row of publication wordmarks in varied type styles. With more mentions than fit, the row can become a slow marquee that pauses on hover and focus and stops entirely under reduced motion.

Each wordmark is real text or an image with alternative text, and links to the article when there is one. On phones the row wraps into a two-column grid instead of scrolling.

${included}`,
    tags: ["press", "logos", "social proof", "marquee"],
    styles: ["Editorial", "Classic"],
    industries: ["Consumer apps", "Startups", "Publishing"],
    tone: "light",
    animation: ["loop"],
    publishedAt: "2026-12-15T09:00:00.000Z",
  }),
  section({
    slug: "plate-figures-stats",
    title: "Plate figures stats",
    summary: "An impact section of four large figures, each with a small chart plate, a caption and a source note.",
    description: `
Four headline figures set large, each paired with a small chart plate, either a sparkline or a short bar run, plus a caption and a footnote marker that links to its source. A methodology note closes the section so every number can be traced.

Figures use tabular numerals and count up once when they enter the viewport, showing the final value immediately under reduced motion. The charts have text summaries for screen readers, and the grid goes from four columns to two, then one.

${included}`,
    tags: ["stats", "impact", "numbers", "charts"],
    styles: ["Data", "Editorial"],
    industries: ["Non-profit", "Fintech", "SaaS"],
    tone: "both",
    animation: ["entrance"],
    priceMinor: 300,
    publishedAt: "2026-12-17T09:00:00.000Z",
  }),
];
