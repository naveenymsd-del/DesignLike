import type { PromptEntry } from "@/types/catalog";

export const mothLanternGame: PromptEntry = {
  slug: "moth-lantern-game",
  title: "Moth & Lantern game launch landing page build brief",
  summary:
    "An atmospheric launch page for a narrative indie game, with layered forest silhouettes, a lantern glow that follows the cursor and a single wishlist call to action.",
  category: "landing-pages",
  style: ["Dark", "Atmospheric", "Illustrative"],
  industry: ["Games", "Entertainment"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  instructions:
    "Paste this brief into your AI coding tool in a fresh Next.js project. Swap in your game's title, platforms, store URLs and trailer ID before you run it. Ask the assistant to build the hero scene first as a standalone component, then the rest of the page around it.",
  expectedOutput:
    "A launch landing page with a layered SVG parallax forest, a pointer-following lantern glow with keyboard and reduced-motion fallbacks, a click-to-load trailer, feature beats, platform list, press-kit section and a newsletter form stub.",
  poster: "moth-lantern-game",
  version: 1,
  updatedAt: "2026-12-10T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a frontend engineer and art director who has built launch pages for independent games. You make atmosphere with layered SVG and light rather than heavy video, and you know a store wishlist is the only metric that matters on launch week.`,
    },
    {
      heading: "Objective",
      body: `Build the landing page for Moth & Lantern, a short narrative adventure in which a moth guides a lost lamplighter through a forest at night. The page must make visitors feel the game's mood within three seconds and then push one action: "Wishlist on Steam". Secondary: watch the trailer, join the newsletter.`,
    },
    {
      heading: "Project context",
      body: `The studio is three people. Release window is "Spring 2027" (placeholder). Platforms: PC (Steam), Nintendo Switch, with others "to be announced". Audience: players of quiet, story-led games; press and streamers looking for a press kit.

Copy direction: hushed, slightly storybook. Sample headline: "Follow the light. Not too close." Subhead: "A short story about a moth, a lamplighter and the longest night in the forest."

Do not invent review quotes, awards or festival laurels. Leave a "Press" slot that renders only when real quotes are passed in as props.`,
    },
    {
      heading: "Visual direction",
      body: `A forest at night drawn in five flat silhouette layers, darkest at the front, with a lantern as the only warm light. The light falls off softly in a radial glow that tints the nearest layers amber. Dust motes drift in the beam. The moth is a small, simple shape with wings drawn in the dusty lilac.

Everything else on the page is quiet: dark panels, thin warm rules, lots of black. The warmth of the lantern is rationed; use the glow colour only for the primary button and the lantern.`,
    },
    {
      heading: "Layout & page structure",
      body: `Full-bleed sections, text column max 680px, media max 1100px.

1. Header: game logo (wordmark), links (Trailer, About, Press kit), "Wishlist" button. Transparent over the hero.
2. Hero: 100svh scene (min 560px). Title and subhead bottom-left, wishlist button plus platform icons below. Scroll cue at bottom centre.
3. Trailer: 16:9 poster frame with a play button; YouTube embed loads only after click (privacy-enhanced domain).
4. Story beats: three short sections, each a single sentence and a small illustrated vignette (SVG): the lamplighter, the moth, the forest.
5. Features: four items in a 2 by 2 grid (about 3 hours long, hand-drawn forest, no combat, original score).
6. Platforms and release window.
7. Press kit: download link (placeholder), fact sheet table (developer, release, platforms, price TBC, languages).
8. Newsletter: email field with label and submit; footer with studio links.`,
    },
    {
      heading: "Components",
      body: `- ForestScene (client): five SVG layers, the lantern glow and the moth. Props: glowPosition (optional, for static rendering), interactive boolean.
- LanternGlow: a radial gradient element positioned by CSS custom properties --x and --y.
- WishlistButton: link styled as a button, href prop, opens in a new tab with rel="noopener" and an accessible "(opens in new tab)" suffix.
- TrailerFacade: poster image area, play button, swaps in an iframe on click and moves focus into it.
- BeatSection, FeatureGrid, PlatformList, FactSheet (dl or table), NewsletterForm (client, validates email format, shows inline error, no real submission until an endpoint is configured; say so in the success state stub).`,
    },
    {
      heading: "Typography system",
      body: `A characterful serif for the title and headings (Cormorant Garamond or IM Fell English) and a clean sans for UI (Source Sans 3).

- Title: clamp(3rem, 8vw, 6.5rem) (0.95), weight 500, letter-spacing -0.01em
- H2: clamp(1.75rem, 3.5vw, 2.5rem) (1.15)
- Story beat line: 1.5rem serif italic (1.45)
- Body: 1.0625rem sans (1.65)
- Small / fact sheet: 0.875rem (1.5)

All copy in sentence case. The title may be set in the logo artwork, but keep a real h1 with the game name.`,
    },
    {
      heading: "Colour",
      body: `- --night: #0C0A14 (page)
- --night-2: #15121F (panels)
- Forest layers, back to front: #1D1830, #171327, #120F1E, #0E0B17, #08060E
- --glow: #FFC15E (lantern, primary button background with #0C0A14 text)
- --dust: #B9A6C9 (moth wings, secondary text accent)
- --ember: #F0653A (small sparks, hover underline)
- --text: #EDE7F3, --muted: #A79DB5 (check 4.5:1 on night-2)

Glow gradient: radial-gradient(circle at var(--x) var(--y), rgba(255,193,94,0.55) 0, rgba(255,193,94,0.18) 18%, transparent 42%). Focus ring: 2px #FFC15E, 3px offset.`,
    },
    {
      heading: "Interaction",
      body: `- On pointer devices the lantern glow follows the cursor inside the hero with easing (lerp factor 0.08 per frame). The moth trails the glow with a slight delay.
- On touch devices, the glow drifts on a slow fixed path; tapping the scene moves the glow to the tap point.
- Keyboard: the hero has a "Move the lantern" toggle; when on, arrow keys move the glow in 24px steps. It is optional, not required to use the page.
- Trailer loads only on click; Escape is not needed because it is inline, not a modal.
- Newsletter: inline validation on submit, error text linked with aria-describedby.`,
    },
    {
      heading: "Animation sequence",
      body: `1. 0ms: page is black.
2. 0 to 900ms: forest layers fade up from back to front, 150ms stagger, ease cubic-bezier(0.2, 0.8, 0.2, 1).
3. 700ms: the lantern ignites; glow radius animates from 0 to full over 1200ms with a two-step flicker (opacity 0.7, 1, 0.85, 1) in the first 400ms.
4. 1500ms: title fades in and rises 12px over 600ms; button 150ms later.
5. Idle: dust motes (12 to 20 small circles) drift upward over 8 to 14s each; the moth's wings flap with a 220ms scaleY loop.
6. Scroll: layers parallax at rates 0.1, 0.2, 0.3, 0.45, 0.6 within the hero only, using transforms.

Reduced motion: show the final lit frame, no flicker, no motes, no parallax, glow fixed at the lantern. Pause motes and moth when the hero leaves the viewport or the tab is hidden.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints 640, 1024, 1440px.

- Under 640px: hero 88svh, title at the bottom with 24px padding, three back layers only (drop two for performance), glow on the drift path. Feature grid becomes one column. Fact sheet becomes stacked label and value pairs.
- 640 to 1023px: full five layers, feature grid 2 by 2.
- 1024px and up: header links visible; story beats alternate text and vignette left and right.
- 1440px and up: scene keeps aspect via preserveAspectRatio="xMidYMax slice" so the treeline never shows gaps.`,
    },
    {
      heading: "Accessibility",
      body: `- The forest scene is decorative (aria-hidden) and the hero has a real h1 and text.
- The pointer-follow effect must not be required to read or act on anything.
- Trailer button label: "Play the Moth & Lantern trailer"; iframe has a title.
- Avoid flashing: flicker stays under 3 changes per second and runs once.
- Text over the scene sits on a gradient scrim to guarantee 4.5:1.
- Newsletter input has a visible label, autocomplete="email", and errors announced via role="alert".`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, TypeScript strict, Tailwind CSS. ForestScene, TrailerFacade and NewsletterForm are client components; everything else server.
- Hero is inline SVG plus one div for the glow; no canvas, no WebGL, no video background.
- One requestAnimationFrame loop for glow easing and motes, paused off-screen.
- Total hero JS under 8 kB gzipped. Fonts via next/font with display swap.
- No third-party scripts until the trailer is clicked.`,
    },
    {
      heading: "Expected deliverables",
      body: `- app/page.tsx, app/layout.tsx with metadata and an Open Graph image route or static image placeholder.
- Components in src/components/game.
- A single content file (src/content/game.ts) holding title, platforms, store URLs, release window and press quotes so the studio can update copy without touching components.
- Notes listing placeholders.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- First meaningful paint shows the dark scene without layout shift; the lit hero completes within 2.2s.
- Wishlist button is reachable in two Tab presses from page load (after the skip link).
- Trailer iframe is absent from the DOM until the user clicks play.
- Reduced motion renders a static lit frame.
- No invented quotes, awards or review scores in the output.
- tsc and eslint pass; no horizontal scroll at 320px.`,
    },
  ],
};
