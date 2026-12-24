"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/tiny-planet-hero";
import { controls } from "../entries/tiny-planet-hero";
import { HeroPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return (
    <HeroPreview<Opts>
      markup={markup}
      mount={mount}
      controls={controls}
      values={values}
      mode={mode}
      three={true}
      hint="Drag the planet to spin it; try the round buttons on the right"
      hintColor="rgba(255,255,255,.62)"
    />
  );
}
