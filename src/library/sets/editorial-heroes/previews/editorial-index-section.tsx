"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/editorial-index-section";
import { controls } from "../entries/editorial-index-section";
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
      hint="Hover a story to reveal its cover print"
      hintColor="rgba(30,24,18,.6)"
    />
  );
}
