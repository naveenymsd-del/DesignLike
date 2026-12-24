"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/concept-car-landing";
import { controls } from "../entries/concept-car-landing";
import { CinematicPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <CinematicPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
