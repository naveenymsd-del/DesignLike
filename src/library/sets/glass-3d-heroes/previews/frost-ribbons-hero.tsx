"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/frost-ribbons-hero";
import { controls } from "../entries/frost-ribbons-hero";
import { GlassPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <GlassPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
