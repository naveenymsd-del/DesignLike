"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/cobalt-monolith-hero";
import { controls } from "../entries/cobalt-monolith-hero";
import { HeroPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <HeroPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} three hint="Move the pointer to lean the glass; pick a chapter on the left" />;
}
