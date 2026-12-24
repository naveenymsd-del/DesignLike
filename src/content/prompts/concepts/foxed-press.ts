import type { PromptEntry } from "@/types/catalog";

export const foxedPress: PromptEntry = {
  slug: "foxed-press",
  title: "Foxed Press publisher website build brief",
  summary:
    "A free build brief for a bookish, tactile website for an independent literary press, with a shelf-of-spines hero, catalogue, authors and a subscription.",
  category: "websites",
  style: ["Bookish", "Warm", "Editorial"],
  industry: ["Publishing", "Books"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Paste the brief into your AI coding tool in a new Next.js project. Replace the press name, books and authors with your own data. Build the spine shelf and the book page first; the rest of the site reuses their components.",
  expectedOutput:
    "A publisher website with home, catalogue, book detail with excerpt, authors, subscription and about pages, a shelf-of-spines component, typed book data and a token file.",
  sections: [
    {
      heading: "Role",
      body: `You are a book designer who also builds websites. You understand spines, trim sizes, colophons and the pleasure of browsing a shelf, and you translate those into an interface that is fast and accessible.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Foxed Press, a small independent publisher of literary fiction, essays and translations, about eight books a year. "Foxed" refers to the brown spots that appear on old paper; the site should feel aged in the best way: warm paper, brown ink, bookcloth green, a rust accent.

Goals:
- Make browsing the catalogue feel like scanning a shelf.
- Give every book a page good enough to sell it: cover, description, excerpt, details, where to buy.
- Grow "The year's books", a subscription that sends every new title.`,
    },
    {
      heading: "Project context",
      body: `Audience: readers who follow small presses, booksellers, reviewers and translators. Many arrive from a newsletter link to a specific book.

All titles, authors and prices are fictional placeholders, for example "The Salt Ledger, a novel (sample)". Do not use real authors or real books. Do not invent review quotes; leave a typed field for real quotes with an empty default and render nothing when empty. Buying links point to placeholder bookseller URLs marked as such.`,
    },
    {
      heading: "Visual direction",
      body: `Paper, cloth, ink. The signature hero is a shelf of 14 book spines standing in a row, varying in height (between 78% and 100% of the shelf) and width (32 to 64px), coloured from the palette (bookcloth green, rust, ink brown, a muted ochre, cream), with titles and author names set vertically. One or two spines lean slightly. A thin shelf line runs underneath.

Use subtle foxing: a few soft, low-opacity brown spots (radial gradients, 3 to 6% opacity) in the page background, generated deterministically. Ornaments are restrained: a small fleuron between sections, a colophon-style footer. No skeuomorphic leather or wood.`,
    },
    {
      heading: "Layout & page structure",
      body: `Routes:
- Home: headline ("Books worth keeping." placeholder), short intro, the spine shelf (each spine links to its book), "This season" with two featured books, subscription pitch, an excerpt of the week, events placeholder list, newsletter.
- Catalogue: shelf view and list view toggle; filters for genre (fiction, essays, translation, poetry) and year.
- Book: cover slot, title, author, translator, description, "Read an excerpt", details (format, pages, ISBN placeholder, trim size, publication date), where to buy, related books.
- Authors index and author page.
- Subscription ("The year's books"): what you get, price placeholder, FAQ, sign-up flow placeholder.
- About and submissions guidelines.
Grid: 12 columns, 1200px max, 24px gutters; reading excerpts use a 620px measure.`,
    },
    {
      heading: "Components",
      body: `- SpineShelf: renders spines from book data; each spine is a link with an accessible name "The Salt Ledger by A. Placeholder".
- Spine: colour, height, width and vertical title derived from book data (spineColour, pageCount maps to width).
- BookCover: typographic cover generated from data when no image exists.
- BookDetails: definition list of format, pages, ISBN, trim, date.
- Excerpt: long-form reading component with drop cap and page-like margins.
- ViewToggle (shelf or list), FilterBar, AuthorCard, SubscriptionCard, Fleuron, Colophon footer (typefaces, printer placeholder, address).`,
    },
    {
      heading: "Typography system",
      body: `- Display and text: a book serif with real italics such as EB Garamond, Cormorant or Literata. Headlines 500; body 400.
- UI: a small humanist sans such as Source Sans 3 for buttons, filters and metadata, 400 and 600.
- Scale (desktop / mobile, line-height): h1 64/40px at 1.05; h2 38/28px at 1.15; h3 24/20px at 1.3; excerpt body 21/19px at 1.65; body 18/17px at 1.6; UI 15px at 1.4; spine title 13 to 15px depending on width.
- Old-style figures in text, small caps for author names on book pages (font-variant-caps: small-caps, never all caps).
- Drop cap on excerpts: 4 lines tall, rust colour.`,
    },
    {
      heading: "Colour",
      body: `- foxed-paper #EFE4CF: page background.
- paper-light #F7F0E1: cards, excerpt panels.
- ink-brown #2B1E16: text, shelf line.
- rust #A4471F: links, drop caps, primary actions.
- bookcloth-green #2E4A3B: secondary actions, footer background, spines.
- ochre #C29A4A and cream #E8DCC2: additional spine colours only.
- foxing spots: ink-brown at 3 to 6% opacity.
Contrast: ink-brown on foxed-paper about 12:1; white on rust about 5.6:1; paper on bookcloth-green about 8.5:1. Spine text colour is chosen per spine to keep 4.5:1.`,
    },
    {
      heading: "Interaction",
      body: `- Spines lift 6px on hover or focus and show a small tooltip with title, author and year; Enter follows the link.
- Shelf supports horizontal scrolling with arrow buttons ("Scroll shelf left", "Scroll shelf right") and keyboard focus moving spine to spine.
- View toggle remembers the choice in localStorage and updates the URL (?view=list).
- "Read an excerpt" jumps to the excerpt and moves focus to its heading.
- Subscription and newsletter forms validate and show an honest not-connected message until a provider is configured.`,
    },
    {
      heading: "Animation sequence",
      body: `1. Home load: spines rise from translateY(24px) to rest, staggered 40ms left to right, each 420ms with cubic-bezier(0.34, 1.4, 0.5, 1); total about 980ms.
2. The leaning spines settle into their final tilt (-3 and 2 degrees) at the end of the sequence over 300ms.
3. Spine hover: 180ms lift, ease-out; tooltip 140ms fade.
4. Catalogue view toggle: crossfade 200ms.
No other scroll animations. Under prefers-reduced-motion: spines render in place, hover lift is replaced by an outline change only.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1280px.
- Mobile: shelf becomes a horizontally scrollable row with snap points and visible arrow buttons; list view is the default catalogue view; book page stacks cover, details, description.
- Tablet: shelf fits about 10 spines; catalogue shows a 3-column cover grid in list view.
- Desktop: full shelf, book page with cover on the left (columns 1 to 5) and text on the right.
- Spines keep minimum 44px tap width on touch devices by widening slim spines.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. Vertical spine text is duplicated in the link's accessible name.
- The shelf is a list of links inside a labelled region "Our books"; scroll buttons have clear labels and disable at the ends.
- Excerpts are real text with proper headings, never images.
- Visible focus: 2px rust outline, 2px offset.
- Small caps implemented with CSS so screen readers read normal text.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS with tokens.
- content/books.ts and content/authors.ts as typed data; excerpts in MDX files per book.
- Book and author pages via generateStaticParams.
- Foxing spots generated from a seeded function so the server and client render identically.
- Structured data (schema.org Book) on book pages using placeholder values.
- zod validation for forms.`,
    },
    {
      heading: "Expected deliverables",
      body: `- All routes with 14 placeholder books, 10 authors and 3 excerpts.
- SpineShelf, BookCover and Excerpt components; token file; README on adding a new book.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Every spine is a working link with a correct accessible name and visible focus.
- The shelf scrolls with keyboard, touch and the arrow buttons.
- Book pages show all details from data and render nothing for empty review fields.
- No real authors, books or reviews appear.
- Reduced-motion users see no rise animation; lint and types pass.`,
    },
  ],
  poster: "foxed-press",
  version: 1,
  updatedAt: "2026-12-11T09:00:00.000Z",
};
