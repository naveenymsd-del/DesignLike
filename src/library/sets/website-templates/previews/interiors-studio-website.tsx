"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/interiors-studio-website";
import { controls } from "../entries/interiors-studio-website";
import { TemplatePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <TemplatePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
