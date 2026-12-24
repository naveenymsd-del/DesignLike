"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/crimson-studio-hero";
import { controls } from "../entries/crimson-studio-hero";
import { CinematicPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <CinematicPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
