/**
 * Option sets for the prompt builder. Each option carries the concrete prompt
 * fragments it contributes (palettes, type scales, timings, page lists), so the
 * composer is a pure lookup + template fill with no AI involved.
 */

export interface BuilderOption {
  value: string;
  label: string;
  /** One short line shown under the control. */
  hint: string;
}

export interface IndustryOption extends BuilderOption {
  /** Noun phrase used in the title and objective, e.g. "an independent design studio". */
  subject: string;
  audience: string;
  copyDirection: string;
  trustSignals: string;
}

export interface WebsiteTypeOption extends BuilderOption {
  pages: string;
  components: string;
  primaryAction: string;
}

export interface Palette {
  background: string;
  surface: string;
  text: string;
  muted: string;
  rule: string;
  accent: string;
  accentText: string;
  secondary: string;
}

export interface VisualStyleOption extends BuilderOption {
  direction: string;
  light: Palette;
  dark: Palette;
  radius: string;
}

export interface ThemeOption extends BuilderOption {
  instruction: string;
}

export interface LayoutOption extends BuilderOption {
  structure: string;
}

export interface TypographyOption extends BuilderOption {
  families: string;
  scale: string;
  details: string;
}

export interface AnimationOption extends BuilderOption {
  interaction: string;
  sequence: string;
}

export interface FrameworkOption extends BuilderOption {
  stack: string;
  constraints: string;
  deliverables: string;
}

export interface AiToolOption extends BuilderOption {
  role: string;
  workflow: string;
}

export interface DeviceOption extends BuilderOption {
  responsive: string;
}

/* ----------------------------------------------------------------- industry */

export const industryOptions: IndustryOption[] = [
  {
    value: "creative-studio",
    label: "Creative studio",
    hint: "Identity, type and design practice",
    subject: "an independent creative studio",
    audience: "brand leads and founders commissioning identity work, plus designers deciding whether to apply for a job",
    copyDirection: "Confident and specific. Lead with the work, not adjectives. Sample headline: \"We draw letters, then build brands around them.\"",
    trustSignals: "Selected client names (placeholder until approved), project outcomes in one line each, and a clear studio address and contact.",
  },
  {
    value: "saas",
    label: "SaaS product",
    hint: "B2B software with trials and plans",
    subject: "a B2B software product",
    audience: "operations leads evaluating tools and the hands-on users who will live in the product every day",
    copyDirection: "Plain, benefit-first, no buzzwords. Sample headline: \"Close the month in two days, not ten.\"",
    trustSignals: "Security overview, uptime status link, integration logos (placeholders) and a pricing table with no hidden tiers.",
  },
  {
    value: "fintech",
    label: "Fintech",
    hint: "Money, payments, forecasting",
    subject: "a fintech product for small businesses",
    audience: "owners and finance leads at 5–50 person companies who need clarity about cash without hiring a CFO",
    copyDirection: "Calm and exact. Use real-looking numbers but label them as example data. Sample headline: \"Know your cash position thirteen weeks out.\"",
    trustSignals: "Regulatory status stated plainly (placeholder text to be confirmed by legal), encryption and data-handling summary, support hours.",
  },
  {
    value: "ecommerce",
    label: "E-commerce brand",
    hint: "Direct-to-consumer products",
    subject: "a direct-to-consumer product brand",
    audience: "shoppers comparing a considered purchase on mobile, often arriving from social or search",
    copyDirection: "Sensory and concrete: materials, dimensions, care. Sample headline: \"A chair built for the next forty years.\"",
    trustSignals: "Returns policy in one sentence, delivery estimates, review summary (placeholder data clearly marked) and materials sourcing.",
  },
  {
    value: "health-wellness",
    label: "Health and wellness",
    hint: "Apps, clinics, practices",
    subject: "a wellness practice and companion app",
    audience: "adults looking for a gentle, evidence-informed routine who are wary of hype",
    copyDirection: "Warm and careful. No medical claims beyond what is sourced. Sample headline: \"Four minutes to a slower breath.\"",
    trustSignals: "Practitioner credentials (placeholders), cited research links, a privacy promise about personal data.",
  },
  {
    value: "hospitality",
    label: "Restaurant and hospitality",
    hint: "Restaurants, hotels, bars",
    subject: "an independent restaurant",
    audience: "locals planning a dinner and visitors deciding on one special meal; most arrive on a phone",
    copyDirection: "Short, appetising, human. Sample headline: \"Cooked over oak, served until late.\"",
    trustSignals: "Opening hours, address with map link, dietary information and a real booking path.",
  },
  {
    value: "nonprofit",
    label: "Nonprofit",
    hint: "Campaigns and donations",
    subject: "a community nonprofit",
    audience: "local supporters, first-time donors and partner organisations checking accountability",
    copyDirection: "Direct and hopeful, grounded in specifics. Sample headline: \"Forty acres, held in common, forever.\"",
    trustSignals: "Registered charity number (placeholder), budget breakdown, annual report link and named trustees.",
  },
  {
    value: "education",
    label: "Education",
    hint: "Courses, schools, learning tools",
    subject: "an online learning programme",
    audience: "working adults deciding whether a course is worth their evenings, and the employers who may pay for it",
    copyDirection: "Encouraging and concrete about outcomes and time commitment. Sample headline: \"Ship your first design system in six weeks.\"",
    trustSignals: "Syllabus by week, instructor bios, refund policy and sample lesson.",
  },
  {
    value: "real-estate",
    label: "Real estate",
    hint: "Developments and agencies",
    subject: "a residential development",
    audience: "prospective buyers comparing homes, and agents who need floor plans and availability fast",
    copyDirection: "Specific about light, space and location; never generic luxury language. Sample headline: \"Thirty-two homes, all facing south.\"",
    trustSignals: "Developer and architect names, completion timeline, energy rating and a register-interest form with a clear privacy note.",
  },
  {
    value: "developer-tool",
    label: "Developer tool",
    hint: "CLIs, APIs, infrastructure",
    subject: "a developer tool",
    audience: "engineers who will judge the product in under a minute by the install command and the docs",
    copyDirection: "Terse and technical, show commands and output. Sample headline: \"Mock any API locally in one command.\"",
    trustSignals: "Open-source licence, GitHub link, changelog, docs depth and a copyable install command.",
  },
  {
    value: "publishing",
    label: "Publishing",
    hint: "Presses, magazines, newsletters",
    subject: "an independent publisher",
    audience: "readers who buy books directly, booksellers and literary agents",
    copyDirection: "Literate and understated; let excerpts do the work. Sample headline: \"Six books a year, chosen slowly.\"",
    trustSignals: "Author list, press quotes (placeholders until sourced), shipping regions and a subscription explained in one paragraph.",
  },
  {
    value: "architecture",
    label: "Architecture",
    hint: "Practices and studios",
    subject: "an architecture practice",
    audience: "public clients, developers and competition juries scanning for relevant built work",
    copyDirection: "Measured and factual: site, programme, area, year. Sample headline: \"Civic buildings that age in public.\"",
    trustSignals: "Project data tables, awards (placeholders until verified), team and office locations.",
  },
];

/* ----------------------------------------------------------------- website type */

export const websiteTypeOptions: WebsiteTypeOption[] = [
  {
    value: "marketing-site",
    label: "Marketing website",
    hint: "Multi-page site with home, about, work",
    pages: "- Home: hero, proof, three key offerings, featured work or product, closing call to action\n- About: story, team, values written as behaviours\n- Work or product detail template\n- Pricing or services\n- Contact with a working form and address\n- 404 page with a route back home",
    components: "Site header with skip link and mobile menu, hero, feature rows, case or product cards, testimonial slot (placeholder content clearly marked), pricing table, FAQ accordion, contact form, footer with sitemap.",
    primaryAction: "Start a project",
  },
  {
    value: "landing-page",
    label: "Landing page",
    hint: "One page, one decision",
    pages: "- One page, in this order: hero with single primary action, problem, how it works in three steps, proof, details or pricing, FAQ, final call to action\n- A thank-you state after the form submits",
    components: "Minimal header with one action, hero, step list, proof strip, comparison or pricing block, FAQ accordion, sticky mobile call-to-action bar, signup form with inline validation.",
    primaryAction: "Join the waitlist",
  },
  {
    value: "portfolio",
    label: "Portfolio",
    hint: "Personal or studio body of work",
    pages: "- Index: name, one-line positioning, filterable project grid\n- Project page template: cover, role and credits, process, outcome, next project\n- About and contact on one page\n- 404 page",
    components: "Project grid with filters (buttons with aria-pressed), project cover with caption, credits table, media figure with captions, next-project link, contact block.",
    primaryAction: "Get in touch",
  },
  {
    value: "ecommerce-store",
    label: "E-commerce store",
    hint: "Catalogue, product, cart",
    pages: "- Home: hero collection, best sellers, story strip\n- Collection listing with filters and sort\n- Product page: gallery, variant picker, price, add to bag, details, reviews\n- Cart drawer and cart page\n- Shipping and returns",
    components: "Product card, filter panel, variant picker (radio group), quantity stepper, add-to-bag button with loading and success states, cart drawer, review summary, breadcrumb.",
    primaryAction: "Add to bag",
  },
  {
    value: "web-app-dashboard",
    label: "Web app dashboard",
    hint: "Signed-in product surface",
    pages: "- Overview dashboard: KPI tiles, main chart, recent activity table\n- List view with filters, search and pagination\n- Detail view with tabs\n- Settings with forms\n- Empty, loading and error states for every view",
    components: "App shell with collapsible sidebar, top bar with search, KPI tile, chart card with accessible data table fallback, data table with sortable headers, tabs, form fields, toasts, empty state.",
    primaryAction: "Create report",
  },
  {
    value: "documentation",
    label: "Documentation site",
    hint: "Docs with navigation and search",
    pages: "- Docs home with quick start\n- Guide template with table of contents\n- API reference template\n- Changelog\n- Search results",
    components: "Sidebar navigation tree, on-this-page table of contents, code block with copy button, callout (note, warning), tabs for package managers, previous/next links, search dialog.",
    primaryAction: "Read the quick start",
  },
];

/* ----------------------------------------------------------------- visual style */

export const visualStyleOptions: VisualStyleOption[] = [
  {
    value: "editorial",
    label: "Editorial",
    hint: "Magazine grids, big type, captions",
    direction: "Treat each page like a magazine spread: a strong typographic hierarchy, generous margins, captions and pull quotes, images cropped with intent. Use rules (1px lines) rather than boxes to separate content.",
    light: { background: "#F6F3EC", surface: "#FFFFFF", text: "#1A1714", muted: "#5E574E", rule: "#D8D1C4", accent: "#B5391F", accentText: "#FFFFFF", secondary: "#2F4A3E" },
    dark: { background: "#14120F", surface: "#1E1B17", text: "#F1ECE2", muted: "#A79F92", rule: "#3A352D", accent: "#E2674A", accentText: "#14120F", secondary: "#8DB59F" },
    radius: "0–2px; corners stay sharp",
  },
  {
    value: "swiss-minimal",
    label: "Swiss minimal",
    hint: "Strict grid, few colours",
    direction: "A strict 12-column grid, flush-left text, one accent colour used only for action and emphasis. Whitespace does the work; nothing decorative that does not carry information.",
    light: { background: "#FFFFFF", surface: "#F4F4F2", text: "#111111", muted: "#5C5C5C", rule: "#DADADA", accent: "#E4002B", accentText: "#FFFFFF", secondary: "#1F3FBF" },
    dark: { background: "#0F0F0F", surface: "#1A1A1A", text: "#F2F2F2", muted: "#A3A3A3", rule: "#333333", accent: "#FF3B4F", accentText: "#0F0F0F", secondary: "#7C93FF" },
    radius: "0px everywhere except focus rings",
  },
  {
    value: "brutalist",
    label: "Raw brutalist",
    hint: "Exposed structure, heavy borders",
    direction: "Expose the structure: thick 2px borders, visible grid lines, system-like labels, blocky buttons with hard offset shadows. Keep it legible and accessible; raw does not mean broken.",
    light: { background: "#F2F0E6", surface: "#FFFFFF", text: "#000000", muted: "#4A4A4A", rule: "#000000", accent: "#FFE500", accentText: "#000000", secondary: "#0047FF" },
    dark: { background: "#000000", surface: "#111111", text: "#FFFFFF", muted: "#BDBDBD", rule: "#FFFFFF", accent: "#FFE500", accentText: "#000000", secondary: "#5C8BFF" },
    radius: "0px; shadows are hard offsets (4px 4px 0)",
  },
  {
    value: "soft-organic",
    label: "Soft organic",
    hint: "Rounded, warm, calm",
    direction: "Soft shapes, warm neutrals and gentle gradients. Rounded containers, plenty of air, illustrations made of simple blobs and arcs. Calm, never sugary.",
    light: { background: "#F7F3EE", surface: "#FFFFFF", text: "#2A2420", muted: "#6B625A", rule: "#E6DED4", accent: "#5E7F5B", accentText: "#FFFFFF", secondary: "#D98B6A" },
    dark: { background: "#1C1916", surface: "#26221E", text: "#F3EDE6", muted: "#B3A99E", rule: "#3B352F", accent: "#9CC198", accentText: "#1C1916", secondary: "#F0A889" },
    radius: "12px for controls, 24px for cards, full for pills",
  },
  {
    value: "technical-precise",
    label: "Technical and precise",
    hint: "Data, diagrams, hairlines",
    direction: "Engineering-drawing precision: hairline rules, measurement ticks, tabular numerals, small diagrams that explain how things work. Information-dense but ordered.",
    light: { background: "#F7F8FA", surface: "#FFFFFF", text: "#0E1116", muted: "#57606A", rule: "#D0D7DE", accent: "#2F5BEA", accentText: "#FFFFFF", secondary: "#0F8A6A" },
    dark: { background: "#0E1116", surface: "#161B22", text: "#D7DEE8", muted: "#8B949E", rule: "#30363D", accent: "#4EA8FF", accentText: "#0E1116", secondary: "#27C93F" },
    radius: "4px for controls, 8px for panels",
  },
  {
    value: "playful-bold",
    label: "Playful and bold",
    hint: "Saturated colour, big shapes",
    direction: "Big saturated colour fields, oversized type, chunky shapes and stickers-as-labels. Energetic but disciplined: one idea per section and real contrast.",
    light: { background: "#FFF8EC", surface: "#FFFFFF", text: "#1B1033", muted: "#5A4F6E", rule: "#EADFCB", accent: "#6B2BFF", accentText: "#FFFFFF", secondary: "#FF6B3D" },
    dark: { background: "#150C28", surface: "#211539", text: "#FFF4E6", muted: "#C4B8D9", rule: "#3A2D55", accent: "#B79BFF", accentText: "#150C28", secondary: "#FF8F66" },
    radius: "16px for controls, 28px for cards",
  },
  {
    value: "luxury-quiet",
    label: "Quiet luxury",
    hint: "Restraint, fine detail, space",
    direction: "Restraint: a small palette, fine type, long line lengths avoided, full-bleed imagery with lots of negative space. Details (hairlines, small caps numerals) signal care.",
    light: { background: "#F4F1EA", surface: "#FBF9F4", text: "#1F1D1A", muted: "#6D675E", rule: "#DDD6C9", accent: "#3C4A3E", accentText: "#F4F1EA", secondary: "#9A7B4F" },
    dark: { background: "#121211", surface: "#1B1A18", text: "#EDE8DE", muted: "#A39C90", rule: "#34322E", accent: "#C9B58D", accentText: "#121211", secondary: "#8FA393" },
    radius: "2px for controls; images square",
  },
];

/* ----------------------------------------------------------------- theme */

export const themeOptions: ThemeOption[] = [
  { value: "light", label: "Light", hint: "Light theme only", instruction: "Ship a light theme only. Still define colours as CSS custom properties so a dark theme can be added later." },
  { value: "dark", label: "Dark", hint: "Dark theme only", instruction: "Ship a dark theme only. Avoid pure #000 large surfaces unless the style calls for it, and check every text colour against its surface." },
  { value: "both", label: "Light and dark", hint: "Follows system, with a toggle", instruction: "Ship both themes as CSS custom properties. Default to the user's prefers-color-scheme, offer a toggle button with aria-pressed, persist the choice in localStorage and set it before first paint to avoid a flash." },
];

/* ----------------------------------------------------------------- layout */

export const layoutOptions: LayoutOption[] = [
  { value: "asymmetric-grid", label: "Asymmetric grid", hint: "12 columns, offset blocks", structure: "Use a 12-column grid with a 24px gutter (16px under 640px). Offset content blocks: headlines span columns 1–8, supporting text starts at column 7 or 8, images bleed to one edge. Alternate the bias left and right between sections so the page has rhythm." },
  { value: "single-column-narrative", label: "Single-column narrative", hint: "Story read top to bottom", structure: "Use a centred reading column of 680px max for text, with full-bleed breakout figures up to 1280px. Sections follow a story order; each opens with a short heading and one paragraph before any visuals." },
  { value: "bento", label: "Bento grid", hint: "Tiles of mixed sizes", structure: "Use a bento grid: 4 columns on desktop with tiles spanning 1×1, 2×1 and 2×2, 2 columns on tablet, 1 on mobile. Every tile has one job and one heading. Keep 16px gaps and consistent inner padding (24px)." },
  { value: "split-screen", label: "Split screen", hint: "Two halves, one fixed", structure: "Use a two-pane split on desktop: a sticky left pane (40%) holding the headline and primary action, and a scrolling right pane (60%) with content. Below 1024px the panes stack and the sticky behaviour is removed." },
  { value: "sidebar-app", label: "Sidebar app shell", hint: "Navigation rail plus content", structure: "Use an app shell: a 248px sidebar (collapsible to a 64px rail), a 56px top bar and a content area with max width 1280px and 24px padding. Content pages use a 12-column grid for tiles and full width for tables." },
];

/* ----------------------------------------------------------------- typography */

export const typographyOptions: TypographyOption[] = [
  {
    value: "grotesk-display",
    label: "Grotesk display",
    hint: "Contemporary sans, tight headlines",
    families: "Display: a contemporary grotesk such as Bricolage Grotesque or Inter Display (variable, 600–800). Body: Inter or IBM Plex Sans (400/500). Load with next/font or font-display: swap.",
    scale: "Major third on 16px: 12, 14, 16, 20, 25, 31, 39, 49, 61, 76px. Display headlines use clamp(2.6rem, 7vw, 5.4rem) with line-height 1.0 and letter-spacing -0.03em. Body 16–18px at line-height 1.6.",
    details: "Headlines in sentence case. Body measure 60–72 characters. Use tabular numerals for prices and stats.",
  },
  {
    value: "serif-editorial",
    label: "Serif editorial",
    hint: "Literary serif with a sans partner",
    families: "Display: a high-contrast serif such as Fraunces or Newsreader (optical sizes on). Body: Source Serif 4 for long reading, or a neutral sans such as Inter for UI. Load with font-display: swap.",
    scale: "Perfect fourth on 17px: 13, 17, 23, 30, 40, 53, 71px. Display headlines use clamp(2.4rem, 6vw, 4.4rem), line-height 1.05, letter-spacing -0.01em. Body 18px at line-height 1.65.",
    details: "Use real italics for emphasis, old-style numerals in running text and lining numerals in tables. Captions 13px in the sans.",
  },
  {
    value: "mono-technical",
    label: "Mono technical",
    hint: "Mono accents for a technical feel",
    families: "Display and body: a neutral grotesk such as Geist or IBM Plex Sans. Code, commands and data values only: JetBrains Mono or Geist Mono. Never use the mono for paragraphs or labels.",
    scale: "Minor third on 16px: 13, 16, 19, 23, 28, 33, 40, 48px. Display headlines use clamp(2.2rem, 5vw, 3.6rem), line-height 1.05. Body 16px at line-height 1.6. Code 14px at line-height 1.55.",
    details: "Tabular numerals for all metrics. Keep code blocks horizontally scrollable with a visible focus ring.",
  },
  {
    value: "humanist-friendly",
    label: "Humanist and friendly",
    hint: "Open, rounded, approachable",
    families: "Display: a rounded or humanist sans such as Nunito Sans, Figtree or DM Sans (700). Body: the same family at 400/500 for warmth and consistency.",
    scale: "Major second on 17px: 13, 15, 17, 19, 21, 24, 27, 34, 42, 52px. Display headlines use clamp(2.2rem, 5.5vw, 3.8rem), line-height 1.1. Body 17px at line-height 1.65.",
    details: "Avoid weights below 400. Generous letter-spacing (+0.01em) on small text under 14px.",
  },
];

/* ----------------------------------------------------------------- animation */

export const animationOptions: AnimationOption[] = [
  {
    value: "none",
    label: "None",
    hint: "Static, instant state changes",
    interaction: "Hover and focus states change colour and underline only; no movement. State changes are instant.",
    sequence: "No entrance animation. The only transitions allowed are colour and opacity at 120ms linear on interactive elements.",
  },
  {
    value: "subtle",
    label: "Subtle",
    hint: "Short fades and lifts",
    interaction: "Buttons darken 8% on hover and move down 1px when pressed. Cards lift 2px with a soft shadow on hover. Links animate an underline from left to right over 180ms.",
    sequence: "- Hero: headline fades in and rises 12px over 480ms, cubic-bezier(0.2, 0.8, 0.2, 1); supporting text follows at +80ms; primary action at +160ms\n- Sections: only the first heading in each section reveals (opacity 0 to 1, 360ms) when 20% in view, once\n- Micro-interactions: 140–240ms; nothing longer than 600ms",
  },
  {
    value: "expressive",
    label: "Expressive",
    hint: "Choreographed, scroll-linked",
    interaction: "Magnetic primary buttons (max 6px pull), image hover zoom to 1.04 over 400ms, cursor-following highlight on cards, view transitions between list and detail pages.",
    sequence: "- Hero: words of the headline stagger in (60ms apart, 600ms each, cubic-bezier(0.16, 1, 0.3, 1)); the hero artwork draws or scales in over 900ms starting at 200ms\n- Scroll: one signature scroll-linked moment (e.g. artwork progresses with scroll via CSS scroll-driven animations, with a JS fallback)\n- Page transitions: 320ms crossfade with 8px slide\n- Use transform and opacity only; keep 60fps; pause any loops when off-screen",
  },
];

/* ----------------------------------------------------------------- framework */

export const frameworkOptions: FrameworkOption[] = [
  {
    value: "nextjs",
    label: "Next.js",
    hint: "App Router, React, TypeScript",
    stack: "Next.js (App Router), React, TypeScript (strict), Tailwind CSS",
    constraints: "- Server components by default; add \"use client\" only for interactive leaves\n- Use next/font for fonts and next/image for images with explicit sizes\n- Export metadata per route; generate a sitemap and robots file\n- No any types; no unused dependencies; animation via CSS or a single small library",
    deliverables: "app/ routes for every page, components/ for shared UI, a tokens stylesheet (CSS custom properties mapped into Tailwind), and a README with setup commands.",
  },
  {
    value: "react-vite",
    label: "React + Vite",
    hint: "Client-rendered React app",
    stack: "React, TypeScript (strict), Vite, Tailwind CSS, React Router",
    constraints: "- Code-split each route with lazy imports\n- Set document titles per route\n- No any types; keep dependencies minimal and justified",
    deliverables: "src/routes for pages, src/components for shared UI, src/styles/tokens.css, and a README with dev and build commands.",
  },
  {
    value: "astro",
    label: "Astro",
    hint: "Content-first, islands",
    stack: "Astro, TypeScript, Tailwind CSS, with React islands only where interaction is needed",
    constraints: "- Ship zero JavaScript by default; hydrate islands with client:visible\n- Content in content collections with typed schemas\n- Use Astro's image component with explicit dimensions",
    deliverables: "src/pages for routes, src/components (Astro and React islands), src/content collections, src/styles/tokens.css and a README.",
  },
  {
    value: "html-css",
    label: "HTML and CSS",
    hint: "No framework, no build step",
    stack: "Semantic HTML, modern CSS (custom properties, grid, container queries) and a small amount of vanilla JavaScript",
    constraints: "- No build step and no dependencies\n- JavaScript is progressive enhancement; the page works without it\n- One CSS file organised as tokens, base, layout, components, utilities",
    deliverables: "index.html (plus one HTML file per page), styles.css, main.js, and a short README describing structure.",
  },
];

/* ----------------------------------------------------------------- AI tool */

export const aiToolOptions: AiToolOption[] = [
  {
    value: "claude-code",
    label: "Claude Code",
    hint: "Agent working in your repo",
    role: "You are a senior product designer and frontend engineer working directly in this repository with Claude Code.",
    workflow: "Inspect the existing project first. Plan the file structure, then create files in small, reviewable steps. Run the type checker and linter after each major step and fix what they report before moving on.",
  },
  {
    value: "cursor",
    label: "Cursor",
    hint: "Editor agent with project context",
    role: "You are a senior product designer and frontend engineer working inside Cursor with access to the whole project.",
    workflow: "Read the relevant files before editing. Make changes file by file, keeping each diff focused, and summarise what changed after each step.",
  },
  {
    value: "chatgpt",
    label: "ChatGPT",
    hint: "Chat; returns code blocks",
    role: "You are a senior product designer and frontend engineer. You cannot run code, so be precise and complete.",
    workflow: "First reply with a short plan and the file tree. Then output each file in full in its own fenced code block, headed by its path. Do not abbreviate with comments like \"rest of code here\".",
  },
  {
    value: "codex",
    label: "Codex",
    hint: "Autonomous coding agent",
    role: "You are a senior frontend engineer with strong design judgement, working autonomously in this repository.",
    workflow: "Work through the deliverables in order. After implementing, run the project's checks (types, lint, tests) and include their output in your final summary.",
  },
  {
    value: "v0",
    label: "v0",
    hint: "Generates React UI",
    role: "You are a senior product designer generating production-quality React and Tailwind UI.",
    workflow: "Generate the page as composable components. Use semantic HTML, keep styling in Tailwind utilities that reference CSS custom properties, and avoid placeholder lorem ipsum.",
  },
];

/* ----------------------------------------------------------------- device */

export const deviceOptions: DeviceOption[] = [
  {
    value: "mobile-first",
    label: "Mobile first",
    hint: "Most visitors on phones",
    responsive: "Design at 375px first, then enhance at 640px, 1024px and 1440px. Primary actions sit within thumb reach; on mobile, a sticky bottom action bar appears after the hero scrolls out. Tap targets at least 44×44px. Test at 320px with no horizontal scrolling.",
  },
  {
    value: "desktop-first",
    label: "Desktop first",
    hint: "Large-screen, data-heavy use",
    responsive: "Design at 1440px first, then adapt down at 1024px, 768px and 375px. Dense layouts collapse into stacked cards; tables become horizontally scrollable regions with a visible label, or card lists under 640px. Nothing important is hidden on mobile; it is reorganised.",
  },
  {
    value: "balanced",
    label: "Balanced",
    hint: "Equal weight across sizes",
    responsive: "Use fluid type and spacing with clamp() between 375px and 1440px, and layout breakpoints at 640px, 1024px and 1280px. Prefer container queries for components that appear in different column widths. Test at 320, 375, 768, 1024, 1440 and 1920px.",
  },
];
