"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/lamp-diorama-hero";
import { controls } from "../entries/lamp-diorama-hero";
import { CinematicPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <CinematicPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
