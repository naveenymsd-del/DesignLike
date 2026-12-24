import type { PromptEntry } from "@/types/catalog";

export const lowHumRecords: PromptEntry = {
  slug: "low-hum-records",
  title: "Low Hum Records label website build brief",
  summary:
    "A build brief for an ambient and electronic record label site with a vinyl-groove hero, catalogue numbers as navigation, a dense release grid and a persistent mini player.",
  category: "websites",
  style: ["Dark", "Minimal", "Music"],
  industry: ["Music label", "Audio", "Culture"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Web Audio API"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  instructions:
    "Paste into a fresh project in your AI coding tool. Provide your own audio previews (short MP3 or Opus clips you have the rights to) or let the model use silent placeholder files. Build the player first, because every page depends on it.",
  expectedOutput:
    "A Next.js label site with home, releases, release detail, artists and shop link pages, a persistent mini player that survives navigation, an SVG groove hero and a catalogue-number index, with placeholder releases.",
  poster: "low-hum-records",
  version: 1,
  updatedAt: "2026-12-06T09:00:00.000Z",
  sections: [
    {
      heading: "Role",
      body: `You are a senior designer-engineer who has built websites for independent record labels. You know that listeners want to press play within seconds and that collectors want catalogue numbers, formats and pressing details. You build fast, accessible React and handle audio carefully.`,
    },
    {
      heading: "Objective",
      body: `Build the website for Low Hum Records, a small label releasing ambient, drone and slow electronic music on vinyl, tape and digital. The home page opens on a large set of concentric vinyl grooves with a single waveform line crossing them, and a play button that starts the newest release. Visitors browse a dense release grid ordered by catalogue number (LH-001 onwards) and keep listening as they move between pages through a persistent mini player.`,
    },
    {
      heading: "Project context",
      body: `- Audience: listeners discovering the label, collectors tracking pressings, press and promoters.
- Content: 24 releases (placeholders "Artist name", "Release title", LH-001 to LH-024), each with format list, release date, tracklist, 30-second preview clips and a link to the external shop or Bandcamp page.
- 9 artists with short bios (placeholders).
- Copy direction: quiet and short. Sample headline: "Music for low light." Supporting: "Low Hum is an independent label for ambient, drone and patient electronic music." No hype words.`,
    },
    {
      heading: "Visual direction",
      body: `Near-black like a record sleeve in a dark room. Tape-beige text, oxide red only for the playing state and the current catalogue number. Fine concentric circles (vinyl grooves) at 1px with slight opacity variation form the hero; a single waveform line in oxide crosses them horizontally. Release artwork is the only colour on the page; tiles are square with no rounded corners. Dust grey for metadata.`,
    },
    {
      heading: "Layout & page structure",
      body: `Pages:
- Home: minimal header (Low Hum wordmark, Releases, Artists, Shop, Newsletter). Hero: groove composition centred, 80vh tall, headline bottom-left, "Play LH-024" button bottom-right. Below: latest three releases large, then the full release grid (6 columns desktop), then a newsletter strip.
- Releases: catalogue index with a toggle between grid view and list view (list: catalogue number, artist, title, format, year).
- Release detail: artwork left (square, 6 columns), right column with catalogue number, artist, title, formats, date, tracklist with per-track preview buttons, credits, "Buy on the shop" external link.
- Artists: alphabetical list with portrait placeholders; artist page shows bio and their releases.
- Shop: a simple page explaining that sales happen on the external shop, with a link.
Persistent mini player docked at the bottom on all pages: artwork thumbnail, track, artist, play/pause, progress, volume, close.
Grid: 12 columns, 16px gutters (dense), max width 1600px.`,
    },
    {
      heading: "Components",
      body: `- GrooveHero: SVG with 60–80 concentric circles generated in code, a waveform path, and the hero copy.
- PlayerProvider: React context holding the queue, current track and audio element; lives in the root layout so navigation does not interrupt playback.
- MiniPlayer: controls, progress slider, keyboard shortcuts.
- ReleaseTile: artwork, catalogue number, artist, title; play overlay on hover/focus.
- ReleaseList, ViewToggle (radio group), Tracklist with TrackRow.
- NewsletterForm with honest "not connected yet" state if there is no provider.`,
    },
    {
      heading: "Typography system",
      body: `A neutral grotesk for everything (e.g. "Inter" or IBM Plex Sans) and a monospaced face only for catalogue numbers if you want them to feel like matrix etchings (e.g. JetBrains Mono).
- Display: clamp(3rem, 8vw, 7rem), line height 0.92, weight 500, tracking -0.03em.
- H2: 1.75rem, 1.15.
- Tile title: 0.9375rem, 1.3, weight 500. Tile meta: 0.8125rem, dust grey.
- Body: 1rem, 1.6.
- Catalogue numbers: 0.8125rem, tabular.`,
    },
    {
      heading: "Colour",
      body: `Tokens:
- --black: #0B0B0C (page)
- --beige: #E9E1D3 (text)
- --oxide: #E03E2D (playing state, current item, focus ring)
- --dust: #6E6A63 (metadata; check it reaches 4.5:1 at body sizes or raise to #8E897F)
- --panel: #151517 (mini player, list rows on hover)
Never use oxide for body text. Focus ring 2px oxide with 2px black offset.`,
    },
    {
      heading: "Interaction",
      body: `- Play on any tile or track replaces the current track and opens the mini player. Pressing the same control again pauses.
- Mini player keyboard: Space toggles play when the player has focus; left/right arrows seek 5 seconds on the progress slider; the slider is a native range input with aria-valuetext "1:12 of 0:30".
- Grid/list toggle persists in localStorage.
- Hovering a tile shows a play button overlay; on touch, the overlay is always visible on the latest releases.
- Never autoplay audio; the first sound only plays after a click or key press.`,
    },
    {
      heading: "Animation sequence",
      body: `- Hero: grooves fade in from the centre outwards (each ring 8ms after the previous, 520ms each, ease-out). The waveform draws from left to right over 900ms after the rings finish.
- While audio plays, the groove group rotates slowly (one revolution per 1.8s equals 33⅓ rpm; reduce to one per 12s for comfort) and the waveform amplitude follows the audio level via an AnalyserNode, smoothed.
- Mini player slides up 240ms on first play.
- Reduced motion: static grooves, no rotation, waveform static; player appears without sliding. Pause visual effects when the tab is hidden or the hero is off-screen.`,
    },
    {
      heading: "Responsive behaviour",
      body: `Breakpoints: 640px, 1024px, 1440px.
- Mobile: grid 2 columns; hero grooves fill the width; mini player compact (artwork, title, play/pause, expand button opening a sheet with full controls).
- Tablet: grid 4 columns; release detail stacks artwork above details.
- Desktop: grid 6 columns; 8 columns above 1440px.`,
    },
    {
      heading: "Accessibility",
      body: `- WCAG 2.2 AA. All player controls are buttons with labels ("Play LH-012 Release title by Artist name").
- Current track is announced politely via aria-live when it changes.
- Playing state indicated by icon and text label, not only oxide colour.
- Artwork alt text: "Cover of Release title by Artist name".
- Ensure the persistent player does not cover focused elements: add bottom padding to main equal to the player height.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router with the player provider in the root layout (client component) and pages as server components.
- TypeScript strict, Tailwind CSS with tokens.
- Use a single HTMLAudioElement; connect an AnalyserNode lazily after the first user gesture.
- Release data in a typed file; static generation for every release page.
- No external embeds required; shop links open the external store in the same tab with clear link text.`,
    },
    {
      heading: "Expected deliverables",
      body: `- Routes: /, /releases, /releases/[catalogue], /artists, /artists/[slug], /shop.
- PlayerProvider, MiniPlayer, GrooveHero, ReleaseTile, ReleaseList components.
- 24 placeholder releases and 9 placeholder artists, clearly marked.
- README explaining how to add preview clips and the rights you need to publish them.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Playback continues uninterrupted while navigating between pages.
- No audio plays without a user gesture.
- Player is fully operable with keyboard and screen reader.
- Reduced motion removes rotation and waveform animation.
- Lighthouse performance 90 or above on mobile; lint and type check pass.`,
    },
  ],
};
