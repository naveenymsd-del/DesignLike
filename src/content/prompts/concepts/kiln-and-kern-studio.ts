import type { PromptEntry } from "@/types/catalog";

export const kilnAndKernStudio: PromptEntry = {
  slug: "kiln-and-kern-studio",
  title: "Kiln & Kern studio website build brief",
  summary:
    "A complete build brief for a type and identity studio site built around a giant kerning specimen, a typographic project index and letter pairs that re-space on hover.",
  category: "websites",
  style: ["Editorial", "Typographic", "Swiss grid"],
  industry: ["Creative studio", "Type foundry", "Branding"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Paste the whole brief into your AI coding tool at the start of a fresh project. Replace the placeholder studio name, projects and contact details with your own before you ship. If your tool works best in steps, ask it to build the home page first, then the work index, then the project and studio pages.",
  expectedOutput:
    "A Next.js App Router site with four page types (home, work index, project detail, studio), a token-driven Tailwind theme, an accessible kerning-specimen hero with a reduced-motion fallback, and placeholder content clearly marked for replacement.",
  poster: "kiln-and-kern-studio",
  version: 1,
  updatedAt: "2026-12-02T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior product designer and front-end engineer who has shipped sites for type foundries and identity studios. You care about optical spacing, honest grids and fast pages. You write production-quality TypeScript and you explain decisions briefly in code comments only where they are not obvious.`,
    },
    {
      heading: "Objective",
      body: `Build the marketing website for Kiln & Kern, a small independent studio that designs typefaces and visual identities. The site must feel like a type specimen that happens to be a website: the letterforms are the hero, the work is presented as a precise typographic index, and every page proves the studio's attention to spacing. The primary goal is to win identity commissions; the secondary goal is to sell retail fonts later (leave a clearly labelled "Fonts" link that goes to a simple "Coming soon" page rather than a dead link).`,
    },
    {
      heading: "Project context",
      body: `- Audience: brand leads at cultural institutions, founders of design-literate companies, and other designers who will judge the craft.
- Team size shown on site: three partners and two designers (use placeholder names such as "Partner name" and mark them for replacement).
- Content available: 8 case studies, each with a 2–3 sentence summary, discipline tags (identity, typeface, signage, editorial), year and client.
- Tone of copy: plain, confident, slightly dry. Sample headline: "We draw letters, then build identities around them." Sample supporting line: "Kiln & Kern is a type and identity studio. Custom typefaces, fired slowly." Avoid superlatives and buzzwords.`,
    },
    {
      heading: "Visual direction",
      body: `Warm, kiln-fired and exact. Think of a specimen sheet printed on bone paper with terracotta proof marks. Large letterforms with visible metric lines (baseline, x-height, cap height, sidebearings) drawn as hairlines in glaze blue. Restraint everywhere else: no gradients, no drop shadows, no stock photography. Imagery is project photography placed in strict 12-column crops. Decoration comes only from typography and measurement marks.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: slim header (wordmark left, Work, Studio, Fonts, Contact right). Hero is a full-viewport kerning specimen: the pair "Kk" set at roughly 60vw total width with metric lines and sidebearing brackets, plus the headline and a single "See the work" link. Below: a 3-project feature strip, a short studio statement in a 7-column measure, and a contact band.
- Work index: a typographic table, not a card grid. Columns: number (01–08), project, client, discipline, year. Each row expands on hover/focus to show a small image thumbnail aligned to columns 9–12.
- Project detail: title set at display size, a facts list (client, year, disciplines, collaborators), alternating full-bleed and 8-column images, a "Specimen" block showing the custom typeface glyph set, and next/previous project links.
- Studio: approach in three short paragraphs, people list, clients list in two columns, press and talks list.
- Contact: email (mailto link), studio address, a short enquiry form (name, email, budget range select, message).
Grid: 12 columns, 24px gutters on desktop, 16px on mobile, max content width 1440px, 5vw outer margins.`,
    },
    {
      heading: "Components",
      body: `- SpecimenHero: SVG letter pair with metric lines and draggable-free hover kerning (see Interaction).
- MetricLine: hairline with a small label ("baseline", "x-height") in the body face at 12px.
- WorkTable and WorkRow: semantic table on desktop, stacked definition list under 640px.
- FactsList: dl with dt/dd pairs.
- GlyphGrid: responsive grid of glyph cells (A–Z, a–z, 0–9) with a hover enlargement.
- EnquiryForm: labelled fields, inline validation, success and error states.
- SiteHeader, SiteFooter, SkipLink.
Every interactive component needs default, hover, focus-visible, active and disabled states documented in code.`,
    },
    {
      heading: "Typography system",
      body: `Use a characterful display grotesk (e.g. Bricolage Grotesque, variable) for display and a humanist sans (e.g. IBM Plex Sans) for text. Load both via next/font with display swap and subsetting.
Scale (desktop / mobile, size and line height):
- Mega specimen: clamp(10rem, 28vw, 26rem), line height 0.8, tracking -0.04em.
- H1: 5.4rem / 3rem, 1.0.
- H2: 3rem / 2rem, 1.05.
- H3: 1.5rem / 1.25rem, 1.2.
- Body: 1.0625rem / 1rem, 1.6, max 68ch.
- Small and labels: 0.8125rem, 1.4, sentence case, no letter-spaced capitals.
Use tabular numerals in the work table (font-variant-numeric: tabular-nums).`,
    },
    {
      heading: "Colour",
      body: `Define CSS custom properties and map them into the Tailwind theme:
- --paper: #F2ECE1 (bone paper, page background)
- --ink: #1B1712 (text, rules)
- --kiln: #C4512B (terracotta accent, links, active states)
- --glaze: #3E5C76 (metric lines, focus ring)
- --paper-2: #E8E0D2 (subtle panels)
Check contrast: ink on paper passes AAA; kiln on paper is for large text and underlines only unless you darken it to #A9431F for body-size links. Focus ring: 2px glaze outline with 2px paper offset.`,
    },
    {
      heading: "Interaction",
      body: `- Hovering or focusing a letter pair in the hero tightens its kerning by 40 units and reveals the numeric kerning value next to the sidebearing bracket. Return on leave.
- Work rows: hover/focus highlights the row with --paper-2, underlines the project title in kiln and reveals the thumbnail. The whole row is one link.
- Glyph cells enlarge to 2x on hover/focus in a popover-style cell that does not reflow neighbours.
- Contact form: validate on blur, then on change once an error is shown. Submit shows a spinner state and an aria-live message. Without a backend, post to a route handler that returns a clear "Form not connected yet" message.`,
    },
    {
      heading: "Animation sequence",
      body: `Home hero load sequence (respect prefers-reduced-motion by skipping straight to the end state):
1. 0–400ms: metric lines draw in from left (stroke-dashoffset), ease cubic-bezier(0.2, 0.8, 0.2, 1).
2. 250–850ms: the K and k fade from 0 to 1 opacity and settle 12px upward.
3. 700–1100ms: sidebearing brackets and kerning value appear.
4. 900–1200ms: headline and link fade in.
Kerning hover transition: 240ms, same easing. Page transitions: none beyond a 140ms opacity fade on route change. No scroll-triggered fade-ups on every section; only the project images may reveal once with a 520ms clip-path wipe.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Under 640px: hero pair scales to 80vw, metric labels hide except baseline, nav collapses to a "Menu" button opening a full-screen sheet, work table becomes stacked rows with project and year only.
- 640–1024px: 8-column grid, thumbnails hidden in work rows.
- Above 1440px: content locks to 1440px, hero keeps scaling with viewport up to the clamp maximum.
Touch: hover effects also trigger on focus and on first tap for the hero pair; avoid hover-only information.`,
    },
    {
      heading: "Accessibility",
      body: `- Target WCAG 2.2 AA.
- The SVG specimen has role="img" and an aria-label such as "Letter pair K and k with kerning metrics". Metric labels are aria-hidden duplicates.
- Skip link, logical heading order, one h1 per page.
- Work table uses real table semantics with a caption on desktop.
- Menu sheet traps focus, closes on Escape and returns focus to the trigger.
- All images need written alt text; decorative crops use empty alt.
- Hit targets at least 44 by 44px on touch.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, React Server Components by default; only the hero hover, menu and form are client components.
- TypeScript strict, no any. Tailwind CSS with the colour tokens above as theme values.
- Content lives in a typed content file (projects.ts) so it can move to a CMS later.
- next/image for all photography with explicit sizes. Lighthouse performance 95 or above on mobile.
- No animation libraries required; use CSS transitions and the Web Animations API.`,
    },
    {
      heading: "Expected deliverables",
      body: `- Routes: /, /work, /work/[slug], /studio, /contact, /fonts (coming soon page).
- Components listed above with typed props.
- tokens in globals.css and a short README explaining how to replace placeholder content.
- Placeholder copy and images clearly marked (for example "Project name", grey image blocks with the aspect ratio written on them).`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The hero renders a crisp SVG specimen at all widths from 320px to 2560px with no horizontal scroll.
- With prefers-reduced-motion enabled, no motion plays and the final state is shown.
- Every interactive element is reachable and operable by keyboard with a visible glaze focus ring.
- Work index is a semantic table on desktop and readable as a list on mobile.
- No hardcoded colours outside the token file. No console errors. Type check and lint pass.`,
    },
  ],
};
