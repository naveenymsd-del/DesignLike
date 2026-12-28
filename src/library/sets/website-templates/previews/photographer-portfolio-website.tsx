"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/photographer-portfolio-website";
import { controls } from "../entries/photographer-portfolio-website";
import { TemplatePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <TemplatePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
