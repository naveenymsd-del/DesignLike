import type { PromptEntry } from "@/types/catalog";

export const motionDesignerPortfolio: PromptEntry = {
  slug: "motion-designer-portfolio",
  title: "Portfolio for a motion designer",
  summary: "A fast, video-first portfolio where the reel and case studies lead, motion is choreographed with restraint and every clip loads only when needed.",
  category: "prompts",
  style: ["Bold", "Editorial", "Motion-led"],
  industry: ["Creative", "Freelance"],
  targetTools: ["Claude Code", "Cursor", "Codex", "ChatGPT"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Replace the placeholders in Project context with your name, discipline and three to six projects, then paste into Claude Code, Cursor or Codex. Put your video files in public/media or use a video host URL; the prompt sets up lazy loading so a heavy reel does not slow the first paint.",
  expectedOutput:
    "A three-page portfolio (home with reel and project index, case study template, about and contact) with a lazy-loaded video system, a project data file you can edit, choreographed but reduced-motion-safe transitions and good scores on mobile performance.",
  sections: [
    {
      heading: "Role",
      body: `You are a designer-engineer who builds portfolios for motion and animation artists. You know that the work must play instantly, the interface must get out of the way, and the site's own motion should prove taste rather than compete with the reel.`,
    },
    {
      heading: "Objective",
      body: `Build a portfolio that gets an art director or recruiter from landing to watching the reel in one click, then lets them browse case studies that show process, not just final frames. It should feel like it was made by someone who understands timing.`,
    },
    {
      heading: "Project context",
      body: `Name: [your name], discipline: [for example 2D and 3D motion designer], location: [city], availability: [for example "Booking from March"].
Projects: three to six, each with title, client, year, role, tools, a 6 to 10 second loop (MP4 and WebM, muted), a poster frame, a full video (host URL or file), and 3 to 6 process stills or style frames.
If placeholders are not replaced, create four example projects with obviously fictional clients ("Northwind Audio", "Parcel Weekly") and grey placeholder video frames, and label the site "Example content" in the footer.`,
    },
    {
      heading: "Visual direction",
      body: `Dark, cinematic, quiet chrome. Background #0E0E10, text #F2F0EA, muted #8C8A85, hairlines #2A2A2E, one signature accent chosen from the designer's work (default electric lime #D4FF3A) used for the cursor follower, active states and the timecode readout. Large, tightly set display type; everything else small and precise. Video frames sit edge to edge with 2px radius; no drop shadows.`,
    },
    {
      heading: "Layout & page structure",
      body: `Home:
- Top bar: name (links home), Work, About, a "Play reel" button.
- Hero: the name and discipline as a two-line headline at the top-left, the showreel loop filling the rest of the viewport behind a 40% dark gradient, and a timecode readout (00:00:12:04) that ticks with playback, bottom-right.
- Project index: a list where each row is title, client, year; hovering or focusing a row plays that project's loop in a floating preview that follows the pointer (desktop) or appears inline (touch).
- Footer: availability, email, social links.

Case study (one template driven by data): title and meta row (client, year, role, tools), the full video, a "The brief" paragraph, a style-frame grid, a "Process" section with an animatic or breakdown video, credits, and next/previous project links.

About: portrait still, a short bio, clients list, a services list, contact with a copy-email button.`,
    },
    {
      heading: "Components",
      body: `- VideoLoop: muted, playsInline, loop, preload="none", poster frame, plays when 50% in view via IntersectionObserver, pauses when out of view or when the tab is hidden.
- ReelPlayer: opens in a full-screen dialog with native controls, captions track support, and Escape to close.
- ProjectRow with hover preview.
- Timecode readout in the format HH:MM:SS:FF at 25 fps.
- Copy email button with confirmation.
- Next project link with the next project's loop as background.`,
    },
    {
      heading: "Typography system",
      body: `Display: a condensed or tight grotesk (for example Archivo or Space Grotesk) for the hero name at clamp(56px, 11vw, 168px), line height 0.9, letter-spacing -0.03em. Body: a neutral sans at 16px/26px. Small labels: 13px/18px. Timecode: monospace with tabular figures, because it is data. Sentence case throughout.`,
    },
    {
      heading: "Interaction",
      body: `- Custom cursor follower on desktop only (a 10px accent dot that grows to a 56px ring labelled "Play" over videos); the native cursor stays visible underneath. Disabled on touch and under reduced motion.
- Project index rows are links; the preview is a progressive enhancement.
- Keyboard: focusing a row shows its preview inline, Enter opens the case study.
- Page transitions use the View Transitions API when available: the clicked row's title morphs into the case-study title.`,
    },
    {
      heading: "Animation sequence",
      body: `Home load, total under 1.2 seconds:
- 0ms: background reel poster visible.
- 80ms: headline line 1 rises from a 100% clip mask over 600ms cubic-bezier(0.16, 1, 0.3, 1).
- 160ms: line 2 follows with the same curve.
- 420ms: nav and timecode fade in over 300ms.
- 600ms: video begins playing once it has buffered; it never blocks text.
Project rows stagger 40ms apart on first scroll into view, then never animate again. Case-study images reveal with a 12px upward shift and opacity over 500ms as they enter. Under prefers-reduced-motion: no masks, no stagger, loops do not autoplay (show poster with a play button), page transitions are instant.`,
    },
    {
      heading: "Responsive behaviour",
      body: `- 1440px: as described.
- 1024px: project index becomes a two-column grid of loop cards.
- Below 768px: one column, hero headline at 56px, reel is a tap-to-play card rather than an autoplaying background, preview loops play only when the card is centred in view, maximum one video playing at a time.`,
    },
    {
      heading: "Accessibility",
      body: `- Every video has a text alternative (a one-sentence description) and the full reel has captions or a transcript link if it has dialogue.
- Autoplaying loops are muted, under 10 seconds and have a global "Pause all motion" toggle in the footer that persists.
- Focus visible on all links, including those over video.
- Text over video keeps at least 4.5:1 contrast via the gradient.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router with static generation from a typed projects.ts file.
- Motion library for the headline and transitions only; CSS for everything else.
- Videos: provide MP4 (H.264) and WebM sources, under 3 MB per loop, poster images as AVIF or WebP.
- Mobile Lighthouse performance 90 or higher; LCP element is the headline, not the video.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. Home, case study and about routes.
2. projects.ts data file with types and the example content.
3. Video components with the visibility and reduced-motion logic.
4. A README section on encoding loops (recommended ffmpeg settings described in words) and adding a project.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The reel is one click from landing on any device.
- No more than one video plays at a time on mobile; none play when off-screen or when the tab is hidden.
- Reduced-motion users see poster frames and can still play everything.
- Adding a project means editing one data file only.`,
    },
  ],
  poster: "motion-designer-portfolio",
  version: 1,
  updatedAt: "2026-12-10T09:00:00.000Z",
};
