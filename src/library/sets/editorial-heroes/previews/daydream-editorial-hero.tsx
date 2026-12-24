"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/daydream-editorial-hero";
import { controls } from "../entries/daydream-editorial-hero";
import { HeroPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return (
    <HeroPreview<Opts>
      markup={markup}
      mount={mount}
      controls={controls}
      values={values}
      mode={mode}
      three={false}
      hint="Move the pointer: the word, the vase and the clouds sit at different depths"
      hintColor="rgba(20,30,60,.6)"
    />
  );
}
