import type { MotionPack, PackId } from "./types";

const usd = (amountMinor: number) => ({ amountMinor, currency: "USD" as const });

/**
 * Eight motion packs, each with its own specimen and palette. Three are free
 * (the everyday entrances, exits and attention nudges); the five that carry
 * more choreography are premium.
 */
export const motionPacks: MotionPack[] = [
  {
    id: "arrivals",
    name: "Arrivals",
    kind: "Entrances",
    concept: "A glazed terracotta tile set down on a linen table.",
    summary: "Six entrance springs for cards, tiles and panels, each with a contact shadow that lands with the object.",
    description:
      "Arrivals is a pack of six entrances choreographed around one idea: an object is set down on a table, so its shadow has to arrive with it. Every preset moves the subject and its contact shadow as two tracks, so the shadow tightens as the tile lands instead of sliding in pasted underneath.\n\nThe motion is spring-driven. Kiln lift rises a few millimetres and settles, Hinge drop swings down from its top edge, Paper settle drifts in at a slight angle and straightens, Lens focus pulls the object out of a blur, Sidecar slides in with a skew that relaxes, and Bloom grows from a seed with a single overshoot.\n\nEach preset exports as CSS keyframes with a linear() spring easing, as a Web Animations API snippet and as a small React hook. All of them show their end state immediately under reduced motion.",
    palette: ["#EDE4D6", "#C25B3C", "#8A9A7B", "#2A221D"],
    tier: "free",
    resourceSlug: "motion-pack-arrivals",
    hint: "hover a tile to set it down again",
    tags: ["entrance", "spring", "card", "fade in", "scale"],
  },
  {
    id: "departures",
    name: "Departures",
    kind: "Exits",
    concept: "A brass luggage tag leaving a dark counter.",
    summary: "Six exits with anticipation: the tag gathers itself before it goes, then accelerates out.",
    description:
      "Departures is six exit animations for dismissing toasts, cards and dialogs. Exits are the mirror of entrances: they start slow and leave fast, and the good ones take a small step back before they go. Pocket dips into a slot, Fold away tips back on its bottom edge, Exhale dissolves outward, Swept is brushed off the counter, Sink drops through the floor and Iris close shuts like a lens.\n\nThe specimen is a brass tag on a plum counter with a debossed slot where it sat, so the end state still reads as a designed frame. Every preset exports as CSS keyframes, a WAAPI snippet and a React hook, and jumps straight to its end state under reduced motion.",
    palette: ["#241E2B", "#C9A86A", "#D9D3E0", "#F3EBDD"],
    tier: "free",
    resourceSlug: "motion-pack-departures",
    hint: "hover the tag to send it off",
    tags: ["exit", "dismiss", "anticipation", "fade out"],
  },
  {
    id: "nudges",
    name: "Nudges",
    kind: "Attention",
    concept: "An enamel bell badge on a mint wall that asks for a look, once.",
    summary: "Six one-shot attention cues generated from real damped oscillations. They play once and rest.",
    description:
      "Nudges are attention cues for a badge, a bell or a field that needs a second look. None of them loop: each plays once on a real event and comes to rest. Knock, Jar wobble, Jelly and Tap on glass are generated from a damped spring, so their decay is physical rather than hand-keyed, and changing stiffness or damping reshapes the whole gesture. Double beat and Halo ping are keyed by hand for a beat with a ring that leaves the badge.\n\nExports are CSS keyframes, a WAAPI snippet and a React hook that replays on demand. Under reduced motion they don't move at all; pair them with a visible change of state.",
    palette: ["#DCEAE1", "#F2622E", "#133A2E", "#FFF8EE"],
    tier: "free",
    resourceSlug: "motion-pack-nudges",
    hint: "hover the badge to ring it",
    tags: ["attention", "shake", "wobble", "notification", "badge"],
  },
  {
    id: "inkset",
    name: "Inkset",
    kind: "Text reveals",
    concept: "A wet-ink headline set on newsprint, letter by letter.",
    summary: "Six headline reveals with per-letter stagger, masks and a vermilion rule that draws in last.",
    description:
      "Inkset is six text reveals for headlines and display type. Each one works per letter with an adjustable stagger, and a vermilion rule under the word draws in as the last beat. Rise by letter lifts glyphs out of a mask, Typeset drop sets them in from above like loose sorts, Ink bleed resolves them out of a blur, Baseline wave runs a ripple along the word, Kerning close pulls a widely tracked word together and Pen stroke wipes each letter in from the left.\n\nThe exports include the small splitter needed to wrap letters in spans with an index, keep the word readable to screen readers with aria-label, and show the set word at once under reduced motion.",
    palette: ["#F3EFE6", "#16141A", "#D23B2A", "#B9B2A3"],
    tier: "premium",
    price: usd(1600),
    resourceSlug: "motion-pack-inkset",
    hint: "hover the headline to set it again",
    tags: ["text", "headline", "stagger", "letters", "reveal"],
  },
  {
    id: "scene-changes",
    name: "Scene changes",
    kind: "Page transitions",
    concept: "Two pages of a small site trading places on a studio sweep.",
    summary: "Six route transitions that move the outgoing and incoming page as one choreography.",
    description:
      "Scene changes is six page and route transitions, each written as two tracks: what happens to the page you leave and what happens to the page you arrive at. Card stack slides the new page up over a receding old one, Push aside shoves the old page left, Curtain wipes the new page down, Depth swap trades scale and focus, Page turn folds the old page away on its spine and Soft relay hands over with a short overlap.\n\nThe CSS export works with the View Transitions API (::view-transition-old and ::view-transition-new) and as plain classes for in-app panels. The WAAPI export animates two elements you pass in, and reduced motion swaps instantly.",
    palette: ["#D9DADC", "#2B2D31", "#D9A441", "#F5F4F0"],
    tier: "premium",
    price: usd(2400),
    resourceSlug: "motion-pack-scene-changes",
    hint: "hover the browser to change page",
    tags: ["page transition", "route", "view transitions", "navigation"],
  },
  {
    id: "cascades",
    name: "Cascades",
    kind: "List staggers",
    concept: "A recipe card whose ingredients arrive one after another.",
    summary: "Six list choreographies with adjustable stagger order: from the top, the middle or the end.",
    description:
      "Cascades is six ways to bring in a list: Deal throws rows in like cards from a deck, Ripple lifts them in sequence, Domino tips each row down on its top edge, Zip alternates left and right, Unfold opens each row from a crease and From the middle starts at the centre and works outward.\n\nStagger, delay and spring are adjustable, and the export uses a single --i custom property per item so the same CSS works for any list length. Long lists cap the total stagger so the last row never arrives late.",
    palette: ["#F5E6B8", "#E4572E", "#2F3A1F", "#FFFBF0"],
    tier: "premium",
    price: usd(1400),
    resourceSlug: "motion-pack-cascades",
    hint: "hover the card to plate it again",
    tags: ["stagger", "list", "sequence", "grid"],
  },
  {
    id: "touch",
    name: "Touch",
    kind: "Hover and press",
    concept: "A teal enamel key with real travel, set in warm stone.",
    summary: "Six hover and press responses driven by springs, so a release overshoots like a real key.",
    description:
      "Touch is six micro-interactions for buttons, keys and chips. They are transitions between rest, hover and press, all driven by springs, so letting go of a key carries a little momentum past rest before it settles. Key travel presses down with the shadow tightening under it, Lift raises the key toward your cursor, Squish flattens under the finger, Tilt leans in, Pop shrinks and springs back, and Press in has firm travel with no bounce at all.\n\nThe CSS export is a set of transitions with linear() spring easings on :hover, :active and :focus-visible. The WAAPI export retargets from the current position, so fast taps never jump.",
    palette: ["#E6DFD3", "#1F6F6B", "#E8735A", "#1C2422"],
    tier: "premium",
    price: usd(1200),
    resourceSlug: "motion-pack-touch",
    hint: "hover and press the key",
    tags: ["hover", "press", "button", "micro-interaction", "spring"],
  },
  {
    id: "scroll-lines",
    name: "Scroll lines",
    kind: "Scroll-linked",
    concept: "A long-read in amber lamplight whose parts respond to the reader's scroll.",
    summary: "Six scroll-driven animations using CSS scroll and view timelines, with a JavaScript fallback.",
    description:
      "Scroll lines is six animations tied to scroll position rather than time: a reading thread that fills as you read, cards that arrive as they enter view, a parallax shelf, a masthead that condenses, an image that unveils from an inset frame and a focus pull that scales the card in the middle of the viewport.\n\nThe CSS export uses animation-timeline with scroll() and view() and animation-range, guarded by @supports so browsers without scroll-driven animations show the finished layout. The WAAPI export uses ScrollTimeline and ViewTimeline where available and falls back to a passive scroll listener. Under reduced motion every piece rests in its final state.",
    palette: ["#1E1A16", "#E9A23B", "#F1E8D8", "#6F5A43"],
    tier: "premium",
    price: usd(1900),
    resourceSlug: "motion-pack-scroll-lines",
    hint: "scroll inside the page",
    tags: ["scroll", "scroll-driven", "parallax", "view timeline", "progress"],
  },
];

export function getMotionPack(id: string): MotionPack | undefined {
  return motionPacks.find((p) => p.id === id);
}

export function getMotionPackBySlug(slug: string): MotionPack | undefined {
  return motionPacks.find((p) => p.resourceSlug === slug);
}

export const PACK_IDS = motionPacks.map((p) => p.id) as PackId[];
