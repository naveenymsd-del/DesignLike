import type { LibraryEntry } from "@/types/catalog";
import { entries as signatureUi } from "../sets/signature-ui";
import { entries as cards3d } from "../sets/cards-3d";
import { entries as heroesSections } from "../sets/heroes-sections";
import { entries as dashboards } from "../sets/dashboards";
import { entries as everydayControls } from "../sets/everyday-controls";
import { entries as storyWidgets } from "../sets/story-widgets";
import { entries as illustratedScenes } from "../sets/illustrated-scenes";
import { entries as editorialHeroes } from "../sets/editorial-heroes";
import { entries as cinematicHeroes } from "../sets/cinematic-heroes";
import { entries as playfulMotion } from "../sets/playful-motion";
import { entries as websiteTemplates } from "../sets/website-templates";
import { entries as characterHeroes } from "../sets/character-heroes";
import { entries as glass3dHeroes } from "../sets/glass-3d-heroes";
import { entries as signatureHeroes } from "../sets/signature-heroes";
import { entry as obsidianOrbit } from "./obsidian-orbit";
import { entry as magneticOrbitButton } from "./magnetic-orbit-button";
import { entry as textMorph } from "./text-morph";
import { entry as particleUniverse } from "./particle-universe";
import { entry as tiltCard3d } from "./tilt-card-3d";
import { entry as halftoneReveal } from "./halftone-reveal";
import { entry as elasticLetterReveal } from "./elastic-letter-reveal";
import { entry as kineticWordSplit } from "./kinetic-word-split";
import { entry as magneticText } from "./magnetic-text";
import { entry as glitchType } from "./glitch-type";
import { entry as characterWave } from "./character-wave";
import { entry as typewriterGrid } from "./typewriter-grid";
import { entry as scrollLinkedType } from "./scroll-linked-type";
import { entry as auroraField } from "./aurora-field";
import { entry as liquidGradient } from "./liquid-gradient";
import { entry as magneticMesh } from "./magnetic-mesh";
import { entry as orbitalGeometry } from "./orbital-geometry";
import { entry as infiniteGrid } from "./infinite-grid";
import { entry as noiseLandscape } from "./noise-landscape";
import { entry as lightField } from "./light-field";
import { entry as asciiEnvironment } from "./ascii-environment";
import { entry as liquidButton } from "./liquid-button";
import { entry as infiniteCarousel } from "./infinite-carousel";
import { entry as floatingCardStack } from "./floating-card-stack";
import { entry as spotlightCard } from "./spotlight-card";
import { entry as radialNav } from "./radial-nav";
import { entry as expandableGrid } from "./expandable-grid";
import { entry as chromaticAberrationImage } from "./chromatic-aberration-image";
import { entry as pixelDissolve } from "./pixel-dissolve";
import { entry as curtainReveal } from "./curtain-reveal";
import { entry as circularReveal } from "./circular-reveal";
import { entry as silkFlow } from "./silk-flow";
import { entry as glassOrb } from "./glass-orb";
import { entry as volumetricAurora } from "./volumetric-aurora";
import { entry as fluidMeshGradient } from "./fluid-mesh-gradient";
import { entry as lightTunnel } from "./light-tunnel";
import { entry as liquidChrome } from "./liquid-chrome";
import { entry as plasmaBloom } from "./plasma-bloom";
import { entry as duneHorizon } from "./dune-horizon";
import { entry as nebulaDrift } from "./nebula-drift";
import { entry as holographicFoil } from "./holographic-foil";
import { entry as grainGradientHero } from "./grain-gradient-hero";
import { entry as dotMatrixWave } from "./dot-matrix-wave";

// Ordered with featured pieces first, then by group.
export const libraryEntries: LibraryEntry[] = [
  obsidianOrbit,
  magneticOrbitButton,
  textMorph,
  particleUniverse,
  tiltCard3d,
  halftoneReveal,
  elasticLetterReveal,
  kineticWordSplit,
  magneticText,
  glitchType,
  characterWave,
  typewriterGrid,
  scrollLinkedType,
  auroraField,
  liquidGradient,
  magneticMesh,
  orbitalGeometry,
  infiniteGrid,
  noiseLandscape,
  lightField,
  asciiEnvironment,
  liquidButton,
  infiniteCarousel,
  floatingCardStack,
  spotlightCard,
  radialNav,
  expandableGrid,
  chromaticAberrationImage,
  pixelDissolve,
  curtainReveal,
  circularReveal,
  silkFlow,
  glassOrb,
  volumetricAurora,
  fluidMeshGradient,
  lightTunnel,
  liquidChrome,
  plasmaBloom,
  duneHorizon,
  nebulaDrift,
  holographicFoil,
  grainGradientHero,
  dotMatrixWave,
  ...signatureUi,
  ...cards3d,
  ...heroesSections,
  ...dashboards,
  ...everydayControls,
  ...storyWidgets,
  ...illustratedScenes,
  ...editorialHeroes,
  ...cinematicHeroes,
  ...playfulMotion,
  ...websiteTemplates,
  ...characterHeroes,
  ...glass3dHeroes,
  ...signatureHeroes,
];
