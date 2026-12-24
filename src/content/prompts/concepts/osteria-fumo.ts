import type { PromptEntry } from "@/types/catalog";

export const osteriaFumo: PromptEntry = {
  slug: "osteria-fumo",
  title: "Osteria Fumo restaurant website build brief",
  summary:
    "A complete build brief for a warm, ember-lit website for a wood-fire trattoria, with a daily menu, reservations and private dining.",
  category: "websites",
  style: ["Editorial", "Warm", "Hand-set"],
  industry: ["Restaurant", "Hospitality"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Paste the whole brief into your AI coding tool at the root of an empty Next.js project, or a project you want to restyle. Replace the restaurant name, address and opening hours with your own before you start. Ask the tool to work page by page and to stop after the homepage so you can review the art direction.",
  expectedOutput:
    "A five-page restaurant site (home, menu, the fire, private dining, visit and book) with a design-token file, reusable components, a reservation request form with validation, and a short README that explains how to update the daily menu.",
  sections: [
    {
      heading: "Role",
      body: `You are a senior product designer and frontend engineer who has shipped websites for independent restaurants. You care about appetite, atmosphere and speed: a guest on a phone, standing outside, must find tonight's menu and a way to book in under ten seconds.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Osteria Fumo, a 46-cover trattoria where almost everything passes through one wood-fired oven and a grill. The site should feel like walking past the open kitchen at dusk: smoke-cream paper, the glow of embers, a menu that changes daily and looks hand-set rather than templated.

Primary goals, in order:
- Get guests to request a table (or call) with as little friction as possible.
- Show today's menu clearly, with prices and allergen notes.
- Tell the story of the fire and the producers without slowing the first two goals down.
- Sell private dining for groups of 12 to 30.`,
    },
    {
      heading: "Project context",
      body: `Audience: locals booking a weeknight dinner on their phone, visitors researching on a laptop, and office managers planning a group dinner. The owners update the menu themselves each afternoon, so the menu must live in a single typed data file (or a CMS later) and never require editing JSX.

Use placeholder content that is clearly marked as such: address "12 Via Example, Your City", phone "+00 000 000 000", hours "Tue to Sat, 17:30 to 23:00". Do not invent reviews, awards or press quotes. If you need social proof, leave a commented-out slot labelled "Add a real press quote here".`,
    },
    {
      heading: "Visual direction",
      body: `Mood: dusk, wood smoke, linen, chalk. Warm but not rustic-cliché: no wood-plank textures, no script fonts, no stock photos of pasta.

The signature image is a large ember-sun circle (ember #B8341B fading to a softer orange at the rim) rising behind the daily menu in the hero, as if the menu is pinned in front of the oven mouth. The circle sits partly cropped by the right edge on desktop and behind the headline on mobile.

Use thin char-coloured rules to divide the menu like a printed card. Small olive leaf marks (#55602F) act as section ornaments. Photography slots exist but are optional: design every section so it still looks finished with no photos, using colour fields and type alone.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: hero (headline, today's date, three dishes from today's menu, "Request a table" and "Call us" buttons), "Tonight from the fire" menu preview, the fire story teaser, producers strip, private dining teaser, visit block with map link and hours.
- Menu: full daily menu grouped as Antipasti, Dal forno, Pasta, Dalla brace, Dolci, with prices, dietary markers and an allergen note. Include a printable view.
- The fire: a long-form story page about the oven, the wood (placeholder species), and the producers.
- Private dining: room capacities, three set menus, an enquiry form.
- Visit and book: reservation request form, hours, address, accessibility of the venue (step-free entrance placeholder), transport notes.

Grid: 12 columns, max content width 1240px, 24px gutters on desktop, 16px on mobile. The hero uses columns 1 to 7 for type and 6 to 12 for the ember circle, overlapping deliberately.`,
    },
    {
      heading: "Components",
      body: `- SiteHeader: wordmark "Osteria Fumo" left, links (Menu, The fire, Private dining, Visit), primary "Request a table" button right. Becomes a compact bar after 80px of scroll.
- MenuCard: date line, section heading, items with name, one-line description, price aligned right with tabular figures, and dietary markers (V, VG, GF) that always include a visually hidden full word.
- EmberHero: the circle plus the pinned menu card.
- StoryBlock: large pull quote + paragraph + optional image slot.
- ReservationForm: date, time (select in 15-minute steps between opening hours), party size 1 to 8 (larger groups link to private dining), name, email, phone, notes. Shows a clear success state that says this is a request and the restaurant will confirm.
- HoursTable, ProducerList, Footer with address, hours, phone, Instagram link placeholder.
States for every interactive component: default, hover, focus-visible, active, disabled, loading, error.`,
    },
    {
      heading: "Typography system",
      body: `- Display: a soft, high-contrast serif such as Fraunces (optical size on), weights 400 and 600. Use for headlines and menu section headings.
- Text: a calm sans such as Inter or IBM Plex Sans, 400 and 500.
- Scale (desktop / mobile, line-height): display 88/52px at 0.95; h1 56/38px at 1.0; h2 36/28px at 1.1; h3 24/20px at 1.2; body 18/17px at 1.6; small 14px at 1.5; menu price 18px with tabular numerals.
- Menu item names in the serif at 22px italic; descriptions in the sans at 16px, graphite tone.
- Sentence case everywhere. No all-caps labels; for small labels use the sans at 14px, weight 500.`,
    },
    {
      heading: "Colour",
      body: `Tokens (define as CSS custom properties and Tailwind theme colours):
- smoke-cream #F4EDE2: page background.
- linen #FBF7F0: cards and menu paper.
- ember #B8341B: primary action, the sun, active states.
- ember-glow #E3683A: hover and the outer rim of the sun gradient.
- olive #55602F: ornaments, success, dietary markers.
- char #1E1A17: text and rules.
- char-soft #5A514A: secondary text.
- Footer and the evening variant of the hero use char as background with smoke-cream text.
Contrast: char on smoke-cream exceeds 13:1; white on ember is about 5.8:1, so ember buttons use white text at 16px or larger. Never put ember text on char.`,
    },
    {
      heading: "Interaction",
      body: `- "Request a table" always opens the visit page scrolled to the form, with the date field focused.
- On mobile a sticky bottom bar shows two buttons: "Call" (tel link) and "Book".
- Menu dietary filter: toggle buttons for Vegetarian, Vegan, Gluten-free that dim non-matching items (opacity 0.35) and announce "6 dishes match" through an aria-live region.
- Form validation on blur and submit, inline messages under fields that say what to fix ("Choose a time between 17:30 and 22:00").
- Private dining set menus are an accessible tab list.`,
    },
    {
      heading: "Animation sequence",
      body: `Keep motion slow and warm, like heat rather than UI.
1. Page load, 0ms: background and text render immediately (no hidden content).
2. 120ms: the ember circle scales from 0.92 to 1 and its gradient brightens over 900ms, cubic-bezier(0.2, 0.8, 0.2, 1).
3. 300ms: the pinned menu card settles from translateY(12px) and rotate(-1.5deg) to rotate(-0.8deg) over 600ms.
4. Idle: the circle's outer glow breathes between opacity 0.85 and 1 on a 6000ms ease-in-out loop.
5. Scroll: menu sections fade in once (opacity and 8px rise, 400ms) only for the menu page, not every section site-wide.
With prefers-reduced-motion: no breathing loop, no rotation, render the final state.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Below 640px: single column, the ember circle sits behind the headline at 120vw width, cropped, at 70% opacity; menu card full width; sticky call and book bar visible.
- 640 to 1023px: two-column menu, header links collapse into a disclosure menu button.
- 1024px and up: full 12-column hero overlap, header links visible.
- 1440px and up: cap content at 1240px, let the circle bleed off the viewport edge.
Touch targets at least 44 by 44px.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. Visible focus rings (2px char outline with 2px offset; on dark sections use smoke-cream).
- Dietary markers: abbreviations wrapped in abbr with a title and a visually hidden full word, never colour alone.
- Prices read correctly: "Tagliatelle al ragù, 18 euros".
- Form: labels on every field, errors linked with aria-describedby, success announced through role="status".
- The ember circle is decorative (aria-hidden).
- Provide a plain HTML menu, not an image or PDF only.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, React Server Components by default, TypeScript strict, Tailwind CSS with the tokens above.
- The menu lives in content/menu.ts as typed data: sections, items, price in minor units, dietary flags, allergens. Render the date from the data, not from the clock.
- The reservation form posts to a server action that validates with zod and, until an email or booking provider is configured, returns a clear message: "Booking requests are not connected yet. Please call us."
- No client JavaScript for static pages except the header, filters, tabs and form.
- Fonts via next/font; no layout shift. Images (if added) via next/image with explicit sizes.
- Lighthouse targets: performance 95+, accessibility 100 on mobile.`,
    },
    {
      heading: "Expected deliverables",
      body: `- The five routes described above.
- tokens.css (or the Tailwind theme block) with every colour, radius, and timing value.
- Components listed in the Components section, each in its own file.
- content/menu.ts with a full placeholder menu (around 18 items) clearly marked as sample content.
- A README section "Updating tonight's menu" in plain language for the owners.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- On a 375px-wide phone, the hero shows the headline, today's three dishes and both actions without scrolling.
- Today's menu is readable text, filterable, and prints cleanly on A4 with no navigation.
- The reservation form cannot be submitted with missing fields, and every error message says how to fix it.
- No fake reviews, awards or booking confirmations appear anywhere.
- All animations stop under reduced motion; there are no console errors; TypeScript and lint pass.`,
    },
  ],
  poster: "osteria-fumo",
  version: 1,
  updatedAt: "2026-12-06T09:00:00.000Z",
};
