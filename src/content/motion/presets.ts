import type { CurveName } from "@/lib/motion/easing";
import type { MotionPreset, MotionTiming, PackId } from "./types";

const spring = (stiffness: number, damping: number, mass = 1, velocity = 0): MotionTiming => ({
  kind: "spring",
  spring: { stiffness, damping, mass, velocity },
});
const curve = (name: CurveName | "linear", duration: number): MotionTiming => ({ kind: "curve", curve: name, duration });

const P = "perspective(900px)";

/* ------------------------------------------------------------- Arrivals */

const arrivals: MotionPreset[] = [
  {
    id: "kiln-lift",
    name: "Kiln lift",
    description: "Rises a few millimetres from below and settles with one soft overshoot; the shadow tightens as it lands.",
    pack: "arrivals",
    kind: "play",
    timing: spring(260, 20),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ transform: "translateY(36px) scale(0.94)", opacity: 0 }, { transform: "none", opacity: 1 }] },
      { target: "shadow", frames: [{ transform: "scale(0.62)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
  {
    id: "hinge-drop",
    name: "Hinge drop",
    description: "Swings down from its top edge like a flap, overshoots past flat and rocks to rest.",
    pack: "arrivals",
    kind: "play",
    timing: spring(210, 12),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", origin: "50% 0%", frames: [{ transform: `${P} rotateX(-78deg)`, opacity: 0 }, { transform: `${P} rotateX(0deg)`, opacity: 1 }] },
      { target: "shadow", frames: [{ transform: "scaleX(0.4)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
  {
    id: "paper-settle",
    name: "Paper settle",
    description: "Drifts down at a slight angle, like a sheet let go above a table, and straightens as it lands.",
    pack: "arrivals",
    kind: "play",
    timing: spring(140, 15, 1.1),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ transform: "translate(-22px, -64px) rotate(-8deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
      { target: "shadow", frames: [{ transform: "translateX(-14px) scale(1.35)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
  {
    id: "lens-focus",
    name: "Lens focus",
    description: "Pulls focus: the object resolves out of a blur and steps back to its true size.",
    pack: "arrivals",
    kind: "play",
    timing: curve("outExpo", 900),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ transform: "scale(1.09)", filter: "blur(14px)", opacity: 0 }, { transform: "none", filter: "blur(0px)", opacity: 1 }] },
      { target: "shadow", frames: [{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }] },
    ],
  },
  {
    id: "sidecar",
    name: "Sidecar",
    description: "Slides in from the left with a lean that relaxes as it stops, the way a sliding object leans into its momentum.",
    pack: "arrivals",
    kind: "play",
    timing: spring(230, 21),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ transform: "translateX(-90%) skewX(10deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
      { target: "shadow", frames: [{ transform: "translateX(-80%) scaleX(1.3)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
  {
    id: "bloom",
    name: "Bloom",
    description: "Grows from a seed with a quarter turn and a single generous overshoot.",
    pack: "arrivals",
    kind: "play",
    timing: spring(300, 16),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ transform: "scale(0.3) rotate(-14deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
      { target: "shadow", frames: [{ transform: "scale(0.25)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
];

/* ----------------------------------------------------------- Departures */

const departures: MotionPreset[] = [
  {
    id: "pocket",
    name: "Pocket",
    description: "Lifts a hair, then drops into the slot below and shrinks out of sight.",
    pack: "departures",
    kind: "play",
    timing: curve("inQuart", 560),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      {
        target: "subject",
        frames: [
          { transform: "none", opacity: 1, easing: "cubic-bezier(0.3, 0, 0.4, 1)" },
          { offset: 0.24, transform: "translateY(-8px) scale(1.02)", opacity: 1, easing: "cubic-bezier(0.55, 0, 0.8, 0.2)" },
          { transform: "translateY(56px) scale(0.55)", opacity: 0 },
        ],
      },
      { target: "shadow", frames: [{ transform: "none", opacity: 1 }, { transform: "scale(0.4)", opacity: 0 }] },
    ],
  },
  {
    id: "fold-away",
    name: "Fold away",
    description: "Tips backward on its bottom edge until it lies flat and disappears into the counter.",
    pack: "departures",
    kind: "play",
    timing: curve("inQuart", 600),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      { target: "subject", origin: "50% 100%", frames: [{ transform: `${P} rotateX(0deg)`, opacity: 1 }, { offset: 0.8, opacity: 1 }, { transform: `${P} rotateX(88deg)`, opacity: 0 }] },
      { target: "shadow", frames: [{ transform: "none", opacity: 1 }, { transform: "scaleY(0.3)", opacity: 0 }] },
    ],
  },
  {
    id: "exhale",
    name: "Exhale",
    description: "Breathes out: grows slightly, softens into a blur and fades, without moving off its spot.",
    pack: "departures",
    kind: "play",
    timing: curve("outQuart", 640),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      { target: "subject", frames: [{ transform: "none", filter: "blur(0px)", opacity: 1 }, { transform: "scale(1.14)", filter: "blur(12px)", opacity: 0 }] },
      { target: "shadow", frames: [{ opacity: 1 }, { opacity: 0 }] },
    ],
  },
  {
    id: "swept",
    name: "Swept",
    description: "Pulled back a little, then brushed off to the right with a tilt that grows as it speeds up.",
    pack: "departures",
    kind: "play",
    timing: curve("inQuart", 680),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      {
        target: "subject",
        frames: [
          { transform: "none", opacity: 1, easing: "cubic-bezier(0.3, 0, 0.4, 1)" },
          { offset: 0.22, transform: "translateX(-14px) rotate(-2.5deg)", opacity: 1, easing: "cubic-bezier(0.6, 0, 0.9, 0.4)" },
          { transform: "translateX(150%) rotate(14deg)", opacity: 0 },
        ],
      },
      { target: "shadow", frames: [{ transform: "none", opacity: 1 }, { offset: 0.22, transform: "translateX(-10px)", opacity: 1 }, { transform: "translateX(120%) scaleX(1.4)", opacity: 0 }] },
    ],
  },
  {
    id: "sink",
    name: "Sink",
    description: "Rises on a breath, then sinks straight down through the floor, gathering speed.",
    pack: "departures",
    kind: "play",
    timing: curve("inOutQuart", 720),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      { target: "subject", frames: [{ transform: "none", opacity: 1 }, { offset: 0.3, transform: "translateY(-12px)", opacity: 1 }, { transform: "translateY(90px)", opacity: 0 }] },
      { target: "shadow", frames: [{ transform: "none", opacity: 1 }, { offset: 0.3, transform: "scale(0.85)", opacity: 0.7 }, { transform: "scale(1.3)", opacity: 0 }] },
    ],
  },
  {
    id: "iris-close",
    name: "Iris close",
    description: "A circular aperture closes on the object from the edges in, like a lens stopping down.",
    pack: "departures",
    kind: "play",
    timing: curve("inOutQuart", 640),
    delay: 0,
    stagger: 0,
    restore: true,
    tracks: [
      { target: "subject", frames: [{ clipPath: "circle(75% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }] },
      { target: "shadow", frames: [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.2)" }] },
    ],
  },
];

/* --------------------------------------------------------------- Nudges */

const nudges: MotionPreset[] = [
  {
    id: "knock",
    name: "Knock",
    description: "Two quick sideways raps that die away: a damped spring kicked once from rest.",
    pack: "nudges",
    kind: "play",
    timing: spring(700, 11),
    delay: 0,
    stagger: 0,
    tracks: [{ target: "subject", impulse: { shape: "translateX", amplitude: 11 } }],
  },
  {
    id: "double-beat",
    name: "Double beat",
    description: "A heartbeat: a strong pulse, a softer echo, then stillness.",
    pack: "nudges",
    kind: "play",
    timing: curve("linear", 900),
    delay: 0,
    stagger: 0,
    tracks: [
      {
        target: "subject",
        frames: [
          { transform: "scale(1)", easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" },
          { offset: 0.14, transform: "scale(1.14)", easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
          { offset: 0.32, transform: "scale(0.98)", easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" },
          { offset: 0.46, transform: "scale(1.07)", easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
          { transform: "scale(1)" },
        ],
      },
    ],
  },
  {
    id: "jar-wobble",
    name: "Jar wobble",
    description: "Rocks on its base like a jar knocked on a shelf, each swing smaller than the last.",
    pack: "nudges",
    kind: "play",
    timing: spring(240, 5.5),
    delay: 0,
    stagger: 0,
    tracks: [{ target: "subject", origin: "50% 100%", impulse: { shape: "rotate", amplitude: 10 } }],
  },
  {
    id: "jelly",
    name: "Jelly",
    description: "Squashes and stretches while keeping its volume, then trembles to a stop.",
    pack: "nudges",
    kind: "play",
    timing: spring(380, 7),
    delay: 0,
    stagger: 0,
    tracks: [{ target: "subject", origin: "50% 100%", impulse: { shape: "squash", amplitude: 0.16 } }],
  },
  {
    id: "tap-on-glass",
    name: "Tap on glass",
    description: "A small hop and two smaller ones, as if someone tapped the pane it sits behind.",
    pack: "nudges",
    kind: "play",
    timing: spring(520, 13),
    delay: 0,
    stagger: 0,
    tracks: [{ target: "subject", impulse: { shape: "translateY", amplitude: -12 } }],
  },
  {
    id: "halo-ping",
    name: "Halo ping",
    description: "A ring leaves the badge and widens into the wall while the badge gives one small pulse.",
    pack: "nudges",
    kind: "play",
    timing: curve("outExpo", 1100),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "ring", frames: [{ transform: "scale(0.9)", opacity: 0.85 }, { transform: "scale(2.3)", opacity: 0 }] },
      { target: "subject", timing: spring(420, 12), frames: [{ transform: "scale(0.9)" }, { transform: "none" }] },
    ],
  },
];

/* --------------------------------------------------------------- Inkset */

const inkset: MotionPreset[] = [
  {
    id: "rise-by-letter",
    name: "Rise by letter",
    description: "Each glyph rises out of a mask at its own baseline, then the rule draws in under the word.",
    pack: "inkset",
    kind: "play",
    timing: spring(300, 26),
    delay: 0,
    stagger: 38,
    maskItems: true,
    tracks: [
      { target: "item", frames: [{ transform: "translateY(110%)" }, { transform: "none" }] },
      { target: "accent", at: 380, origin: "0% 50%", timing: curve("outExpo", 900), frames: [{ transform: "scaleX(0)" }, { transform: "none" }] },
    ],
  },
  {
    id: "typeset-drop",
    name: "Typeset drop",
    description: "Letters drop in from above at a slant like loose sorts, landing one after another.",
    pack: "inkset",
    kind: "play",
    timing: spring(260, 15),
    delay: 0,
    stagger: 48,
    tracks: [
      { target: "item", origin: "50% 100%", frames: [{ transform: "translateY(-70%) rotate(-14deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
      { target: "accent", at: 420, origin: "0% 50%", timing: curve("outExpo", 900), frames: [{ transform: "scaleX(0)" }, { transform: "none" }] },
    ],
  },
  {
    id: "ink-bleed",
    name: "Ink bleed",
    description: "Glyphs resolve out of a soft bloom of ink, sharpening and tightening into place.",
    pack: "inkset",
    kind: "play",
    timing: curve("outExpo", 1000),
    delay: 0,
    stagger: 42,
    tracks: [
      { target: "item", frames: [{ transform: "scale(1.35)", filter: "blur(14px)", opacity: 0 }, { transform: "none", filter: "blur(0px)", opacity: 1 }] },
      { target: "accent", at: 300, origin: "0% 50%", frames: [{ transform: "scaleX(0)" }, { transform: "none" }] },
    ],
  },
  {
    id: "baseline-wave",
    name: "Baseline wave",
    description: "A ripple runs along the baseline: each letter hops and settles a beat after its neighbour.",
    pack: "inkset",
    kind: "play",
    timing: spring(320, 10),
    delay: 0,
    stagger: 55,
    tracks: [{ target: "item", impulse: { shape: "translateY", amplitude: -16 } }],
  },
  {
    id: "kerning-close",
    name: "Kerning close",
    description: "A word set wide and pale pulls itself together into tight display spacing.",
    pack: "inkset",
    kind: "play",
    timing: curve("outExpo", 1300),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "subject", frames: [{ letterSpacing: "0.42em", opacity: 0 }, { offset: 0.35, opacity: 1 }, { letterSpacing: "-0.035em", opacity: 1 }] },
      { target: "accent", at: 500, origin: "50% 50%", timing: curve("outExpo", 900), frames: [{ transform: "scaleX(0)" }, { transform: "none" }] },
    ],
  },
  {
    id: "pen-stroke",
    name: "Pen stroke",
    description: "Each letter is wiped in from the left like a nib crossing the page.",
    pack: "inkset",
    kind: "play",
    timing: curve("outQuart", 520),
    delay: 0,
    stagger: 60,
    tracks: [
      { target: "item", frames: [{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% 0% -20% 0)" }] },
      { target: "accent", at: 420, origin: "0% 50%", frames: [{ transform: "scaleX(0)" }, { transform: "none" }] },
    ],
  },
];

/* -------------------------------------------------------- Scene changes */

const sceneChanges: MotionPreset[] = [
  {
    id: "card-stack",
    name: "Card stack",
    description: "The new page slides up over the old one, which recedes and dims like a card going under the deck.",
    pack: "scene-changes",
    kind: "play",
    timing: spring(190, 26),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", origin: "50% 0%", frames: [{ transform: "none", filter: "brightness(1)" }, { transform: "scale(0.92) translateY(-2%)", filter: "brightness(0.72)" }] },
      { target: "incoming", frames: [{ transform: "translateY(104%)" }, { transform: "none" }] },
    ],
  },
  {
    id: "push-aside",
    name: "Push aside",
    description: "The new page pushes in from the right and shoulders the old one a third of the way out.",
    pack: "scene-changes",
    kind: "play",
    timing: spring(220, 28),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", frames: [{ transform: "none", opacity: 1 }, { transform: "translateX(-32%)", opacity: 0.35 }] },
      { target: "incoming", frames: [{ transform: "translateX(100%)" }, { transform: "none" }] },
    ],
  },
  {
    id: "curtain",
    name: "Curtain",
    description: "The new page is lowered over the old like a curtain while the old one drifts up a little.",
    pack: "scene-changes",
    kind: "play",
    timing: curve("inOutQuart", 860),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", frames: [{ transform: "none" }, { transform: "translateY(-8%)" }] },
      { target: "incoming", frames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }] },
    ],
  },
  {
    id: "depth-swap",
    name: "Depth swap",
    description: "The old page falls back out of focus as the new one comes forward from just in front of the glass.",
    pack: "scene-changes",
    kind: "play",
    timing: spring(180, 24),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", timing: curve("outQuart", 420), frames: [{ transform: "none", filter: "blur(0px)", opacity: 1 }, { transform: "scale(0.9)", filter: "blur(6px)", opacity: 0 }] },
      { target: "incoming", at: 120, frames: [{ transform: "scale(1.08)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
  {
    id: "page-turn",
    name: "Page turn",
    description: "The old page folds away on its left spine, revealing the new one underneath.",
    pack: "scene-changes",
    kind: "play",
    timing: curve("inOutQuart", 820),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", origin: "0% 50%", frames: [{ transform: "perspective(1200px) rotateY(0deg)", filter: "brightness(1)" }, { transform: "perspective(1200px) rotateY(-92deg)", filter: "brightness(0.6)" }] },
      { target: "incoming", frames: [{ filter: "brightness(0.7)" }, { filter: "brightness(1)" }] },
    ],
  },
  {
    id: "soft-relay",
    name: "Soft relay",
    description: "A short overlap: the old page lifts away and fades, the new one rises in a beat behind it.",
    pack: "scene-changes",
    kind: "play",
    timing: spring(200, 24),
    delay: 0,
    stagger: 0,
    tracks: [
      { target: "outgoing", timing: curve("outQuart", 300), frames: [{ transform: "none", opacity: 1 }, { transform: "translateY(-14px)", opacity: 0 }] },
      { target: "incoming", at: 140, frames: [{ transform: "translateY(22px)", opacity: 0 }, { transform: "none", opacity: 1 }] },
    ],
  },
];

/* ------------------------------------------------------------- Cascades */

const cascades: MotionPreset[] = [
  {
    id: "deal",
    name: "Deal",
    description: "Rows fly in from the corner like cards dealt from a deck, each turning square as it lands.",
    pack: "cascades",
    kind: "play",
    timing: spring(250, 22),
    delay: 0,
    stagger: 60,
    tracks: [{ target: "item", frames: [{ transform: "translate(46%, -40%) rotate(9deg)", opacity: 0 }, { transform: "none", opacity: 1 }] }],
  },
  {
    id: "ripple",
    name: "Ripple",
    description: "Rows lift into place in sequence, close enough together to read as one gesture.",
    pack: "cascades",
    kind: "play",
    timing: spring(300, 24),
    delay: 0,
    stagger: 45,
    tracks: [{ target: "item", frames: [{ transform: "translateY(26px)", opacity: 0 }, { transform: "none", opacity: 1 }] }],
  },
  {
    id: "domino",
    name: "Domino",
    description: "Each row tips down from its top edge just as the one above it lands.",
    pack: "cascades",
    kind: "play",
    timing: spring(240, 17),
    delay: 0,
    stagger: 70,
    tracks: [{ target: "item", origin: "50% 0%", frames: [{ transform: "perspective(700px) rotateX(-92deg)", opacity: 0 }, { transform: "perspective(700px) rotateX(0deg)", opacity: 1 }] }],
  },
  {
    id: "zip",
    name: "Zip",
    description: "Rows slide in from alternating sides and interlock like the teeth of a zip.",
    pack: "cascades",
    kind: "play",
    timing: spring(260, 24),
    delay: 0,
    stagger: 50,
    tracks: [
      {
        target: "item",
        frames: [{ transform: "translateX(-60px)", opacity: 0 }, { transform: "none", opacity: 1 }],
        evenFrames: [{ transform: "translateX(60px)", opacity: 0 }, { transform: "none", opacity: 1 }],
      },
    ],
  },
  {
    id: "unfold",
    name: "Unfold",
    description: "Each row opens from a crease along its top edge, like a folded note opened flat.",
    pack: "cascades",
    kind: "play",
    timing: curve("outExpo", 700),
    delay: 0,
    stagger: 55,
    tracks: [{ target: "item", origin: "50% 0%", frames: [{ transform: "scaleY(0.05)", opacity: 0 }, { offset: 0.25, opacity: 1 }, { transform: "none", opacity: 1 }] }],
  },
  {
    id: "from-the-middle",
    name: "From the middle",
    description: "The centre row arrives first and the list grows outward to both edges.",
    pack: "cascades",
    kind: "play",
    timing: spring(280, 22),
    delay: 0,
    stagger: 70,
    staggerFrom: "center",
    tracks: [{ target: "item", frames: [{ transform: "scale(0.9) translateY(10px)", opacity: 0 }, { transform: "none", opacity: 1 }] }],
  },
];

/* ---------------------------------------------------------------- Touch */

const touch: MotionPreset[] = [
  {
    id: "key-travel",
    name: "Key travel",
    description: "Rises a touch on hover and presses down with real travel; the shadow tightens under it.",
    pack: "touch",
    kind: "interaction",
    timing: spring(520, 30),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { transform: "translateY(-2px)" }, shadow: { transform: "scale(1.04)", opacity: 0.9 } },
      press: { subject: { transform: "translateY(4px)" }, shadow: { transform: "scale(0.88)", opacity: 0.55 } },
    },
  },
  {
    id: "lift",
    name: "Lift",
    description: "The key rises toward the cursor and its shadow spreads and softens beneath it.",
    pack: "touch",
    kind: "interaction",
    timing: spring(260, 19),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { transform: "translateY(-7px) scale(1.02)" }, shadow: { transform: "translateY(6px) scale(1.12)", opacity: 0.6 } },
      press: { subject: { transform: "translateY(-1px) scale(0.99)" }, shadow: { transform: "scale(0.98)", opacity: 0.9 } },
    },
  },
  {
    id: "squish",
    name: "Squish",
    description: "Flattens under your finger and wobbles back to shape when you let go.",
    pack: "touch",
    kind: "interaction",
    timing: spring(420, 13),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { transform: "scale(1.03)" } },
      press: { subject: { transform: "scale(1.08, 0.88)" }, shadow: { transform: "scaleX(1.12)", opacity: 0.8 } },
    },
  },
  {
    id: "tilt",
    name: "Tilt",
    description: "Leans in on hover as if nudged by the pointer, and squares up when pressed.",
    pack: "touch",
    kind: "interaction",
    timing: spring(300, 16),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { transform: "translateY(-3px) rotate(-3deg)" }, shadow: { transform: "translateX(4px) scale(1.04)", opacity: 0.85 } },
      press: { subject: { transform: "scale(0.97)" }, shadow: { transform: "scale(0.94)", opacity: 0.7 } },
    },
  },
  {
    id: "pop",
    name: "Pop",
    description: "Shrinks on press and springs back past its size on release, like a snap button.",
    pack: "touch",
    kind: "interaction",
    timing: spring(520, 12),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { transform: "scale(1.02)" } },
      press: { subject: { transform: "scale(0.86)" }, shadow: { transform: "scale(0.8)", opacity: 0.6 } },
    },
  },
  {
    id: "press-in",
    name: "Press in",
    description: "Firm, damped travel with no bounce at all, for destructive or serious actions.",
    pack: "touch",
    kind: "interaction",
    timing: spring(640, 52),
    delay: 0,
    stagger: 0,
    tracks: [],
    states: {
      hover: { subject: { filter: "brightness(1.06)" } },
      press: { subject: { transform: "translateY(3px) scale(0.985)", filter: "brightness(0.94)" }, shadow: { transform: "scale(0.86)", opacity: 0.35 } },
    },
  },
];

/* --------------------------------------------------------- Scroll lines */

const scrollLines: MotionPreset[] = [
  {
    id: "reading-thread",
    name: "Reading thread",
    description: "A thread across the top fills as the reader works down the page.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("linear", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "scroll", range: [0, 100] },
    tracks: [{ target: "progress", origin: "0% 50%", frames: [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }] }],
  },
  {
    id: "arrive-in-view",
    name: "Arrive in view",
    description: "Cards rise and sharpen as they enter the viewport, finishing before they reach the middle.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("outQuart", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "view", range: [0, 38] },
    tracks: [{ target: "item", frames: [{ transform: "translateY(48px) scale(0.95)", opacity: 0 }, { transform: "none", opacity: 1 }] }],
  },
  {
    id: "parallax-shelf",
    name: "Parallax shelf",
    description: "The back of the picture moves slower than the front, so the image has depth as it passes.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("linear", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "view", range: [0, 100] },
    tracks: [
      { target: "back", frames: [{ transform: "translateY(-16%)" }, { transform: "translateY(16%)" }] },
      { target: "front", frames: [{ transform: "translateY(22%)" }, { transform: "translateY(-22%)" }] },
    ],
  },
  {
    id: "condensing-masthead",
    name: "Condensing masthead",
    description: "The masthead shrinks to a compact bar over the first stretch of scrolling and stays there.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("outQuart", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "scroll", range: [0, 22] },
    tracks: [{ target: "header", origin: "0% 0%", frames: [{ transform: "none", letterSpacing: "-0.01em" }, { transform: "scale(0.72) translateY(-6px)", letterSpacing: "0.02em" }] }],
  },
  {
    id: "unveil",
    name: "Unveil",
    description: "The picture opens out from an inset frame to full bleed as it rises into view.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("outQuart", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "view", range: [0, 55] },
    tracks: [{ target: "subject", frames: [{ clipPath: "inset(14% 20% 14% 20% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 6px)" }] }],
  },
  {
    id: "focus-pull",
    name: "Focus pull",
    description: "Each card swells to full size and brightness as it crosses the middle of the viewport, then recedes.",
    pack: "scroll-lines",
    kind: "scroll",
    timing: curve("linear", 1000),
    delay: 0,
    stagger: 0,
    scroll: { timeline: "view", range: [0, 100] },
    tracks: [
      {
        target: "item",
        frames: [
          { transform: "scale(0.88)", opacity: 0.4 },
          { offset: 0.5, transform: "none", opacity: 1 },
          { transform: "scale(0.88)", opacity: 0.4 },
        ],
      },
    ],
  },
];

export const motionPresets: MotionPreset[] = [...arrivals, ...departures, ...nudges, ...inkset, ...sceneChanges, ...cascades, ...touch, ...scrollLines];

export function getMotionPreset(id: string): MotionPreset | undefined {
  return motionPresets.find((p) => p.id === id);
}

export function presetsInPack(pack: PackId): MotionPreset[] {
  return motionPresets.filter((p) => p.pack === pack);
}
