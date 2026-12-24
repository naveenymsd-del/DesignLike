import type { PromptEntry } from "@/types/catalog";

export const landingPageRedesign: PromptEntry = {
  slug: "landing-page-redesign",
  title: "Redesign an outdated landing page",
  summary: "Audit the landing page you paste in, keep what earns its place, and rebuild it with a sharper message, clearer hierarchy and modern, accessible code.",
  category: "prompts",
  style: ["Modern", "Clean", "Conversion-focused"],
  industry: ["Any", "SaaS"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["HTML", "React", "Tailwind CSS"],
  difficulty: "starter",
  tier: "free",
  instructions:
    "Paste this prompt, then paste your current page underneath it: the HTML, a link the AI can read, or at minimum the full copy plus a description of the layout. Add your one main goal (sign-ups, demo bookings, purchases). The AI will audit first and wait for your go-ahead before rebuilding.",
  expectedOutput:
    "A structured audit of the current page, a proposed new structure and rewritten copy for your approval, then a rebuilt page in your stack with a change log explaining what moved, what was cut and why.",
  sections: [
    {
      heading: "Role",
      body: `You are a senior product designer and frontend engineer who specialises in redesigning tired marketing pages. You respect what already works (search ranking, recognisable brand elements, proven copy) and change what doesn't. You always diagnose before you prescribe.`,
    },
    {
      heading: "Objective",
      body: `Redesign the landing page I paste below so a first-time visitor understands what it is, who it is for and what to do next within five seconds, and so the page converts better on mobile. Work in two phases and stop between them:

Phase 1: audit and proposal. Do not write any page code yet.
Phase 2: after I approve or adjust the proposal, rebuild the page.`,
    },
    {
      heading: "Project context",
      body: `I will paste the current page after this prompt. If anything below is missing from what I paste, ask me for it in one short list before starting the audit:
- the page's single main goal and its main call to action
- the audience in one sentence
- brand constraints that must stay (logo, colours, fonts, product names)
- the stack it needs to be built in (plain HTML and CSS, React with Tailwind, a page builder export)

Phase 1 audit, report each as a short table with a rating (keep, improve, replace) and one sentence of reasoning:
1. Message: Is the headline specific? Does it say what the product does and for whom? Is there a clear value proposition in the first screen?
2. Hierarchy: What does the eye land on first, second and third? Is the primary action the most prominent element?
3. Structure: List the sections in order and the job each one does. Flag sections that repeat a job or do none.
4. Proof: What evidence exists (customer logos, numbers, testimonials, case studies)? Is it believable and placed near decisions?
5. Friction: Number of competing calls to action, form length, jargon, walls of text.
6. Visual system: Typography consistency, colour use, spacing rhythm, image quality, dated patterns (carousels, stock handshake photos, centred everything).
7. Mobile: What breaks or gets buried below 640px?
8. Accessibility: Contrast, heading order, alt text, link text, focus states.
9. Performance: Heavy images, render-blocking scripts, layout shift.

Then propose: a one-sentence positioning statement, three headline options with a sub-headline each, the new section order with the job of each section, and what will be cut.`,
    },
    {
      heading: "Visual direction",
      body: `Keep the brand's existing logo, primary colour and product names unless I say otherwise. Modernise around them:
- Neutral base: a near-white background (for example #FAFAF8) and near-black text (#16181D) unless the brand is dark.
- Use the brand colour only for the primary action, links and one highlight per section; check it reaches 4.5:1 for text or use a darker shade.
- Replace stock photography with product screenshots, real photography or simple diagrams.
- Left-aligned text blocks, a clear grid and fewer, larger elements.
If the existing brand colour fails contrast as a button background with white text, propose the nearest passing shade and show both values.`,
    },
    {
      heading: "Layout & page structure",
      body: `A starting structure to adapt, not to force:
1. Header: logo, at most four links, one primary button.
2. Hero: headline (8 to 12 words), sub-headline (one or two sentences), primary call to action plus one low-commitment secondary action, and a product visual.
3. Proof strip: logos or one strong number, only if real.
4. Problem and outcome: three short blocks describing what changes for the user.
5. How it works: three steps.
6. Feature detail: two or three alternating rows with screenshots.
7. Testimonial or case study: one, with name, role and organisation, only if real.
8. Pricing summary or a "Who it's for" block.
9. FAQ: five to seven real objections.
10. Final call to action repeating the primary action.
11. Footer.
Content width 1200px, 12 columns, section spacing 96px desktop and 64px mobile.`,
    },
    {
      heading: "Typography system",
      body: `If the brand has fonts, keep them. Otherwise use one sans for everything (Inter or system-ui), optionally a display face for headlines. Scale: hero h1 clamp(40px, 6vw, 72px)/1.05 weight 650, h2 clamp(28px, 3.5vw, 44px)/1.1, h3 20px/28px weight 600, body 18px/28px on marketing sections, 16px/24px in dense areas, small 14px/20px. Maximum line length 68 characters.`,
    },
    {
      heading: "Interaction",
      body: `- One primary action style site-wide; secondary actions are outline or text links.
- The header becomes sticky after 80px of scroll with a subtle bottom border.
- FAQ uses details and summary.
- Forms: only the fields the goal truly needs, inline validation on blur, a clear success state.`,
    },
    {
      heading: "Animation sequence",
      body: `Restrained: the hero text and visual fade in with a 12px rise over 400ms cubic-bezier(0.2, 0.8, 0.2, 1), visual delayed by 100ms. Feature rows reveal once on entering the viewport. No fade-up on every section, no parallax, no auto-rotating carousels. Under prefers-reduced-motion everything is visible immediately.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints 640px, 1024px, 1280px. Below 640px: hero stacks text above the visual, primary button full width, navigation collapses to a menu button with a dialog, alternating feature rows become a single column with the image after the text, logos wrap into a 3-column grid.`,
    },
    {
      heading: "Accessibility",
      body: `WCAG 2.2 AA: one h1, ordered headings, landmarks, skip link, descriptive link text, 4.5:1 text contrast, visible focus, alt text that describes purpose, 24px minimum targets, reduced-motion support.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `Build in the stack I named. Semantic HTML, no unnecessary JavaScript, images in modern formats with width and height set, fonts self-hosted with font-display swap. Keep existing URLs, page title intent and meta description unless the audit recommends a change, to avoid losing search traffic. Preserve any analytics or form endpoints I paste; do not invent new ones.`,
    },
    {
      heading: "Expected deliverables",
      body: `Phase 1: the audit tables, positioning statement, headline options and proposed section order. Then stop and wait.

Phase 2: the rebuilt page, rewritten copy in place, and a change log listing every section that was kept, changed, merged or removed, each with a one-line reason tied to the audit.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The audit is completed and approved before any code is written.
- The hero states what the product is, who it is for and the main action, above the fold at 390px and 1440px.
- One primary call to action style, repeated at least twice on the page.
- No invented testimonials, logos or statistics.
- Passes an automated accessibility scan with no serious issues and has no layout shift on load.`,
    },
  ],
  poster: "landing-page-redesign",
  version: 1,
  updatedAt: "2026-12-11T09:00:00.000Z",
};
