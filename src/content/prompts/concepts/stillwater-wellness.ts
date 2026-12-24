import type { PromptEntry } from "@/types/catalog";

export const stillwaterWellness: PromptEntry = {
  slug: "stillwater-wellness",
  title: "Stillwater breathwork app landing page build brief",
  summary:
    "A soft, slow landing page for a breathwork app whose hero is a breathing circle that guides a 4-7-8 cycle, with careful, evidence-led claims.",
  category: "landing-pages",
  style: ["Soft", "Calm", "Gradient"],
  industry: ["Wellness", "Health"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  instructions:
    "Paste the brief into your AI coding tool in an empty Next.js project. If you run a real wellness product, replace every claim with ones your team can source, and keep the reduced-motion and pause controls: they matter more on this page than on most. Review the breathing circle timing first; everything else is calmer to iterate on.",
  expectedOutput:
    "A single-page landing site with an interactive, pausable breathing circle hero, a how-it-works section, session previews, a research notes section with citation placeholders, pricing, FAQ and app-store calls to action.",
  poster: "stillwater-wellness",
  version: 1,
  updatedAt: "2026-12-09T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a product designer and frontend engineer who builds health and wellness interfaces. You care about pace, restraint and honesty: you never overstate what a breathing exercise can do, and you design motion that people can stop.`,
    },
    {
      heading: "Objective",
      body: `Build the landing page for Stillwater, a mobile app offering short guided breathwork sessions (2 to 10 minutes). The page should let a visitor try one breathing cycle right in the hero, understand what the app offers, and download it. Primary action: "Get the app". Secondary: "Try a minute here".`,
    },
    {
      heading: "Project context",
      body: `Audience: adults dealing with everyday stress, people who struggle to fall asleep, and those curious about breathwork who are put off by mystical language. Many arrive on a phone, late in the evening.

Tone: warm, plain, unhurried. Use short sentences. Avoid medical claims; say "many people find" or cite research with a link placeholder. Include a visible note that Stillwater is not a medical device and isn't a substitute for professional care.

Testimonials: do not invent named people. Use a "What early testers told us" block with clearly labelled placeholder quotes, or leave the slot out until real quotes exist.`,
    },
    {
      heading: "Visual direction",
      body: `Dusk over still water. Soft vertical gradients from mist to lilac, generous whitespace, one round form repeated (the breathing circle, echoed as small rings elsewhere). Edges are soft: 24px radii on panels, pill-shaped buttons. No photography of people meditating, no lotus icons, no sparkles. The only illustration is concentric rings and a single horizon line.`,
    },
    {
      heading: "Layout & page structure",
      body: `Max width 1120px, centred column for text at 640px.

1. Header: wordmark, links (How it works, Sessions, Pricing), "Get the app" button.
2. Hero: centred. Headline "Breathe out. The rest can wait." Subhead "Short guided sessions that slow you down in a few minutes. Try one cycle right here." Below, the breathing circle (min 280px, max 420px) with phase text inside ("Breathe in", "Hold", "Breathe out") and a seconds counter, then controls: Start, Pause, a pattern select (4-7-8, box 4-4-4-4, coherent 5-5).
3. How it works: three steps across, each with a small ring icon.
4. Sessions: a horizontal list of six session cards (Wind down, Before a meeting, Can't sleep, Morning, Walk, Reset) with durations.
5. Research notes: two-column text with numbered citation placeholders and the medical disclaimer.
6. Pricing: free tier and one subscription (placeholder price) side by side.
7. FAQ: five questions in a disclosure list.
8. Final call to action with app-store buttons, then footer.`,
    },
    {
      heading: "Components",
      body: `- BreathingCircle (client): props pattern: { inhale: number; hold: number; exhale: number; holdAfter?: number }. Exposes start/pause, shows phase label and remaining seconds. States: idle, running, paused, complete (after 4 cycles shows "Nice. That's one minute.").
- PatternSelect: native select with label "Breathing pattern".
- StepCard, SessionCard (title, duration, one-line description, a ring glyph whose size reflects duration), PricingCard, FaqItem (details/summary), StoreButtons (App Store, Google Play; hrefs as props with "#" placeholders and a TODO).
- Disclaimer: small bordered note, always visible near research notes and in the footer.`,
    },
    {
      heading: "Typography system",
      body: `A soft humanist serif for display (Newsreader or Fraunces at low optical weight) and a rounded humanist sans for body (Nunito Sans or similar).

- Display: clamp(2.4rem, 5vw, 3.75rem) (1.08), weight 400, letter-spacing -0.01em
- H2: 2rem (1.15), weight 400
- H3: 1.125rem (1.35), sans, weight 600
- Body: 1.0625rem (1.7)
- Small: 0.875rem (1.5)
- Circle phase label: 1.5rem serif; counter 0.9375rem sans with tabular numbers

Sentence case only. Line length for paragraphs 55 to 70 characters.`,
    },
    {
      heading: "Colour",
      body: `- --mist: #F3F1F7 (page background)
- --lilac: #CFC6E8 (gradient end, ring fills)
- --water: #8FB8C9 (circle fill, secondary accents)
- --plum: #2D2240 (text, primary button background)
- --plum-soft: #5A4E70 (secondary text; verify 4.5:1 on mist)
- --white: #FFFFFF (cards)

Hero background: linear-gradient(180deg, #F3F1F7 0%, #E4DEF0 55%, #CFC6E8 100%). Circle: radial-gradient from #8FB8C9 at 30% opacity to #8FB8C9 at 70%. Primary button: plum background, mist text. Focus ring: 3px #2D2240 with 3px offset, readable on every gradient stop.`,
    },
    {
      heading: "Interaction",
      body: `- Start begins the selected pattern; the button becomes Pause. Space toggles when the circle controls have focus. Changing the pattern resets to idle.
- A small checkbox "Sound cue" plays a soft tone at phase changes via Web Audio, off by default, never autoplaying.
- Session cards are links (placeholder hrefs) with a lift of 2px on hover.
- FAQ uses native details elements; only one open at a time is not required.
- Store buttons open in the same tab.`,
    },
    {
      heading: "Animation sequence",
      body: `- Breathing circle: scale from 0.6 to 1.0 over the inhale duration (4000ms for 4-7-8) with cubic-bezier(0.37, 0, 0.63, 1); holds steady through hold (7000ms); returns to 0.6 over exhale (8000ms) with the same curve. Phase label cross-fades in 300ms.
- Three faint outer rings ripple outward once per exhale, 1200ms, opacity 0.4 to 0.
- On page load: hero text fades in over 600ms, circle appears 200ms later. No scroll-triggered animation elsewhere.
- Reduced motion: the circle does not scale; instead the phase label, counter and a progress ring (stroke-dasharray, updated once per second without easing) guide the breath. Ripples are removed.
- Pause the timer when the tab is hidden; resume only when the user presses Start again.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints 640, 1024, 1440px.

- Under 640px: circle 72vw (min 240px); controls stack below in a full-width row; sessions become a horizontally scrollable row with scroll-snap and visible next-card peek; pricing cards stack.
- 640 to 1023px: steps in a 3-column row with smaller text; sessions in a 2-column grid.
- 1024px and up: sessions in a 3-column grid; research notes in two columns.
- Keep the hero above the fold on a 390 by 844 phone: headline, circle and Start button visible without scrolling.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. The breathing exercise must be fully usable without seeing the animation: an aria-live="polite" region announces each phase change ("Breathe in, 4 seconds"), throttled so it never announces more than once per phase.
- The animation never starts on its own (respects WCAG 2.2.2 pause, stop, hide).
- Buttons have clear labels ("Start breathing exercise", "Pause breathing exercise").
- Colour is never the only signal; phases are always named in text.
- Touch targets at least 44px; focus visible on all gradient stops.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router with server components by default; BreathingCircle and the sound toggle are the only client components.
- TypeScript strict, no any. Tailwind CSS with the palette as theme tokens.
- Timing driven by a single requestAnimationFrame loop with timestamps (not setInterval drift); CSS transforms for the scale.
- No tracking scripts, no cookie banner needed. Fonts via next/font.
- Metadata and Open Graph exported from the page.`,
    },
    {
      heading: "Expected deliverables",
      body: `- app/page.tsx and app/layout.tsx.
- Components in src/components, with BreathingCircle unit-testable (pure function computing phase and progress from elapsed milliseconds and pattern).
- Global tokens in CSS.
- A note listing every placeholder: prices, store links, citation slots, tester quotes.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- 4-7-8 cycle measures 19s per cycle within 50ms over four cycles.
- Exercise can be started, paused and reset by keyboard alone; screen readers hear phase changes.
- Reduced motion shows the progress-ring version with no scaling.
- No health claims without a citation placeholder; disclaimer visible in two places.
- No horizontal scroll at 320px; Lighthouse accessibility 100.
- tsc and eslint pass.`,
    },
  ],
};
