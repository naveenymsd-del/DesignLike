import { Composition } from "remotion";
import { TestScene } from "./TestScene";
import { CityAbove } from "./CityAbove";
import { LookStill } from "./LookStills";
import { Film } from "./Film";
import { CrowdTest } from "./CrowdTest";
import { FILM_FRAMES } from "./path";

export const FPS = 30;

export const Root = () => (
  <>
    <Composition id="Test" component={TestScene} durationInFrames={90} fps={FPS} width={1920} height={1080} />
    <Composition id="CityAbove" component={CityAbove} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="Look" component={LookStill} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{ shot: "high" as const }} />
    <Composition id="CrowdTest" component={CrowdTest} durationInFrames={60} fps={FPS} width={960} height={540} />
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ fpsScale: 1 }} />
    <Composition id="Film120" component={Film} durationInFrames={FILM_FRAMES * 4} fps={120} width={1920} height={1080} defaultProps={{ fpsScale: 4 }} />
  </>
);
