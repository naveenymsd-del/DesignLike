"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/mist-meadow-hero";
import { controls } from "../entries/mist-meadow-hero";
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
      hint="Move the pointer through the fog; the pebbles drift with it"
      hintColor="rgba(255,255,255,.62)"
    />
  );
}
