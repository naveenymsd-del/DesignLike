"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/glass-trail-dashboard";
import { controls } from "../entries/glass-trail-dashboard";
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
      hint="Hover the elevation line; flick through the photos"
      hintColor="rgba(255,255,255,.62)"
    />
  );
}
