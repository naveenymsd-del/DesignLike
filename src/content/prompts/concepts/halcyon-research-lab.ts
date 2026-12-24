import type { PromptEntry } from "@/types/catalog";

export const halcyonResearchLab: PromptEntry = {
  slug: "halcyon-research-lab",
  title: "Halcyon AI research lab website build brief",
  summary:
    "A premium build brief for a sober, legible website for an AI interpretability lab, with a research index, citations and notebook-style articles.",
  category: "websites",
  style: ["Minimal", "Scientific", "Editorial"],
  industry: ["AI research", "Technology"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "MDX"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 700, currency: "USD" },
  instructions:
    "Paste the brief into your AI coding tool in a new Next.js project. Replace the lab name and research areas with your own; keep the placeholder papers until you have real ones. Ask the tool to build the article template first, because everything else depends on it.",
  expectedOutput:
    "A research-lab site with a home page, research index with filters, MDX article template with figures, footnotes and citations, team and careers pages, a BibTeX copy feature and a token file.",
  sections: [
    {
      heading: "Role",
      body: `You are a design engineer who has built websites for research organisations and technical publications. You value legibility, citations and durable URLs over visual noise. Readers are researchers, engineers, policy people and journalists, often reading long articles on laptops.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Halcyon, an independent lab studying how large neural networks represent and compute things (interpretability). The site must make dense research readable and citable, signal seriousness without coldness, and recruit researchers.

Goals:
- A research index that is fast to scan and filter.
- An article template that handles maths, figures, footnotes and citations beautifully.
- Easy citing: every paper has a copyable BibTeX entry and a stable URL.
- Careers and team pages that describe the work honestly.`,
    },
    {
      heading: "Project context",
      body: `All papers, people and numbers you generate are placeholders. Mark sample papers with a "Sample entry" badge and use obviously fictional titles (for example "Tracing a counting circuit in a small transformer (sample)"). Do not attribute fake work to real researchers or real institutions. Do not invent funding, partners or benchmark results.

Content is written by researchers in MDX; the design must cope with articles from 800 to 12,000 words.`,
    },
    {
      heading: "Visual direction",
      body: `Calm paper, graphite ink, one precise accent. The signature motif is an attention matrix: a grid of small squares graded from signal violet to attention amber, like a heat map of which tokens attend to which. It appears in the hero as a 16 by 16 grid occupying the right half, with a few cells outlined to suggest a discovered pattern (a diagonal stripe and an off-diagonal block).

Elsewhere the motif is used sparingly: a 4 by 4 mini matrix as a favicon-like mark next to the wordmark, and as the empty state for figures that are still loading. Everything else is typography, hairline rules (1px #D9D9D3) and whitespace. No glowing brains, no neural-network stock art, no gradients on text.`,
    },
    {
      heading: "Layout & page structure",
      body: `Routes:
- Home: hero ("We study what neural networks are actually doing." placeholder headline, one-paragraph mission, buttons "Read our research" and "Join the lab"), latest three papers, research areas (four short cards), a short note on how the lab publishes, careers teaser.
- Research: index list with filters by area, year and type (paper, note, tool); each row shows title, authors, date, area tags, reading time.
- Article: title block, authors with affiliations, date and version, abstract, table of contents, body, figures, footnotes as sidenotes on wide screens, references, "Cite this work" block.
- Team, Careers (open roles from data), About (governance and funding sections left as placeholders), Contact.
Grid: article body measure 680px centred within a 1200px container; sidenotes occupy a 240px right column at 1280px and above.`,
    },
    {
      heading: "Components",
      body: `- AttentionMatrix: SVG grid generated from a deterministic seeded function (no Math.random at render), with an optional highlight pattern prop.
- PaperRow: title link, authors, date, tags, reading time; whole row has a single link target.
- FilterBar: three accessible selects plus a text search; results count in an aria-live region.
- ArticleHeader, Toc (sticky, highlights current section), Figure (number, caption, optional interactive slot), Sidenote, Footnote fallback, Equation (KaTeX rendered at build time), CodeBlock, Callout (note, caveat).
- CiteBlock: formatted citation plus "Copy BibTeX" and "Copy citation" buttons with success feedback.
- RoleCard for careers; PersonCard with name, role and links only (no fake bios).`,
    },
    {
      heading: "Typography system",
      body: `- Headings: a sober grotesk such as Söhne alternatives (Inter Display, Geist) at weights 500 and 600.
- Long-form body: a text serif built for screens such as Source Serif 4 or Newsreader, 400 and italic.
- Code and data: a monospace such as JetBrains Mono, used only for code, tensors and identifiers.
- Scale (desktop / mobile, line-height): h1 52/36px at 1.05; h2 30/24px at 1.2; h3 22/19px at 1.3; article body 20/18px at 1.7; UI text 15px at 1.5; caption 14px at 1.45; sidenote 14px at 1.5.
- Use old-style figures in body text, tabular lining figures in tables and dates.`,
    },
    {
      heading: "Colour",
      body: `- paper #F7F7F4: background.
- surface #FFFFFF: cards and code blocks.
- graphite #1A1C1E: text.
- graphite-2 #55595E: secondary text, metadata.
- rule #D9D9D3: hairlines.
- signal-violet #5B3DF5: links, focus, primary buttons, low end of the matrix scale.
- attention-amber #FFB84D: high end of the matrix scale and figure highlights; never for text on paper (insufficient contrast).
- Matrix ramp: interpolate in OKLCH from #5B3DF5 through #C77BD8 to #FFB84D across 7 steps.
- Dark mode: background #111214, text #E8E8E4, violet lightened to #8C7BFF. Contrast of violet links on paper is about 6:1.`,
    },
    {
      heading: "Interaction",
      body: `- Filters update the URL query (?area=circuits&year=2026) and work without JavaScript as a GET form.
- Hovering or focusing a citation number highlights the matching reference and shows a small popover with the full reference.
- Figures can expand to full width; interactive figures are lazy-loaded when within 400px of the viewport.
- Table of contents is a nav list; the current section link has aria-current="location".
- Copy buttons confirm with a toast and an inline "Copied" label for 1800ms.`,
    },
    {
      heading: "Animation sequence",
      body: `Motion is minimal and informative.
1. Home load: matrix cells fade in by anti-diagonal, 12ms stagger per diagonal, each cell 240ms, cubic-bezier(0.2, 0.8, 0.2, 1); total under 700ms.
2. 600ms: the highlighted pattern cells get a 1.5px graphite outline drawn over 300ms.
3. Hovering a matrix cell shows row and column labels (token names) with a 120ms fade.
4. Popovers and toasts: 140ms opacity and 4px translate.
No scroll-triggered fades on articles. Under prefers-reduced-motion the matrix renders complete and static.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1280px.
- Mobile: matrix becomes a 10 by 10 grid above the headline at full width; filters collapse into a "Filter results" disclosure; sidenotes become numbered footnotes at the end of each section; tables scroll horizontally inside a labelled region.
- Tablet: matrix sits beside the headline; TOC becomes a collapsible block at the top of the article.
- 1280px and up: sticky TOC on the left, sidenotes on the right.
Equations wider than the column scroll horizontally rather than shrink.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA, with articles readable by screen readers: KaTeX output includes MathML.
- Every figure has a caption and a text description; interactive figures have a data-table alternative.
- The matrix is decorative on the home page (aria-hidden) but in articles a matrix figure provides a summary of what the pattern shows.
- Colour never carries meaning alone in figures: use labels or patterns too.
- Skip link, landmarks, visible focus (2px violet outline, 2px offset).`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS, MDX for articles with remark-math and rehype-katex at build time.
- content/papers/*.mdx with typed frontmatter validated by zod: title, slug, authors, date, version, area, type, abstract, bibtex fields.
- BibTeX generated from frontmatter, not hand-written.
- Static generation for every article; stable slugs; an RSS or Atom feed for research.
- Ship no client JavaScript on article pages except citation popovers, copy buttons and opt-in interactive figures.`,
    },
    {
      heading: "Expected deliverables",
      body: `- All routes with three placeholder articles exercising maths, figures, sidenotes, code and long references.
- AttentionMatrix component with seeded generation and highlight patterns.
- Token file for light and dark themes.
- Feed route and a README on writing a new article.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- An article with 40 references, 6 figures and 10 equations renders without layout shift and is fully keyboard navigable.
- "Copy BibTeX" produces valid BibTeX from frontmatter.
- Filters work with JavaScript disabled.
- Every sample paper is visibly marked as a sample; no real names or institutions are invented.
- Lighthouse accessibility 100; lint and types pass.`,
    },
  ],
  poster: "halcyon-research-lab",
  version: 1,
  updatedAt: "2026-12-09T09:00:00.000Z",
};
