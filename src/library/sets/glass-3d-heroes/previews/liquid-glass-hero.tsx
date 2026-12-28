"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/liquid-glass-hero";
import { controls } from "../entries/liquid-glass-hero";
import { GlassPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <GlassPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
