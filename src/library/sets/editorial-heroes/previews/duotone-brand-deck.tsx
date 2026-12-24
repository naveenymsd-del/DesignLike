"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/duotone-brand-deck";
import { controls } from "../entries/duotone-brand-deck";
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
      hint="Switch slides with the tabs, the arrows or the arrow keys"
      hintColor="rgba(10,16,30,.6)"
    />
  );
}
