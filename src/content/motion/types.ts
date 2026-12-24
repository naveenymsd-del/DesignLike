import type { CurveName } from "@/lib/motion/easing";
import type { SpringParams } from "@/lib/motion/spring";
import type { Price, Tier } from "@/types/catalog";

/** A CSS-animatable style snapshot, WAAPI property names (camelCase). */
export interface Frame {
  offset?: number;
  transform?: string;
  opacity?: number;
  filter?: string;
  clipPath?: string;
  letterSpacing?: string;
  /** Per-segment easing (applies from this frame to the next). */
  easing?: string;
}

export type MotionTiming =
  | { kind: "spring"; spring: Required<SpringParams> }
  | { kind: "curve"; curve: CurveName | "linear"; duration: number };

/** Which part of a specimen a track drives. Specimens mark these with data-m="…". */
export type TargetRole = "subject" | "shadow" | "ring" | "item" | "accent" | "outgoing" | "incoming" | "progress" | "header" | "back" | "front";

/** A damped oscillation around the element's resting pose, generated from the spring. */
export type ImpulseShape = "translateX" | "translateY" | "rotate" | "scale" | "squash" | "skewX";

export type Track =
  | {
      target: TargetRole;
      frames: Frame[];
      /** Mirror frames for even-numbered items (2nd, 4th…), for alternating choreography. */
      evenFrames?: Frame[];
      /** ms after the preset starts (before stagger). */
      at?: number;
      origin?: string;
      /** Override the preset timing for this track. */
      timing?: MotionTiming;
    }
  | {
      target: TargetRole;
      impulse: { shape: ImpulseShape; amplitude: number };
      at?: number;
      origin?: string;
      timing?: MotionTiming;
    };

export interface InteractionState {
  hover?: Partial<Record<TargetRole, Frame>>;
  press?: Partial<Record<TargetRole, Frame>>;
}

export interface ScrollSpec {
  /** "scroll": the container's scroll progress. "view": each target's passage through the viewport (cover range). */
  timeline: "scroll" | "view";
  /** Range in percent of the timeline: [start, end]. */
  range: [number, number];
}

export type PresetKind = "play" | "interaction" | "scroll";

export type StaggerFrom = "start" | "center" | "end";

export interface MotionPreset {
  id: string;
  name: string;
  description: string;
  pack: PackId;
  kind: PresetKind;
  timing: MotionTiming;
  delay: number;
  /** ms between items; only meaningful when a track targets "item". */
  stagger: number;
  staggerFrom?: StaggerFrom;
  /** Clip items to their own box (text that rises out of a mask). */
  maskItems?: boolean;
  tracks: Track[];
  states?: InteractionState;
  scroll?: ScrollSpec;
  /** After an exit finishes, bring the specimen back so the card is never left empty. */
  restore?: boolean;
}

export type PackId = "arrivals" | "departures" | "nudges" | "inkset" | "scene-changes" | "cascades" | "touch" | "scroll-lines";

export interface MotionPack {
  id: PackId;
  name: string;
  /** What kind of motion, e.g. "Entrances". */
  kind: string;
  /** The specimen's concept in one line. */
  concept: string;
  summary: string;
  description: string;
  /** 3–5 colours: [surface, dominant, accent, ink, extra?] */
  palette: string[];
  tier: Tier;
  price?: Price;
  resourceSlug: string;
  /** Short hint shown bottom-left of the stage. */
  hint: string;
  tags: string[];
}
