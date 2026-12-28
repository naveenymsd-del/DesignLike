"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/strength-club-website";
import { controls } from "../entries/strength-club-website";
import { TemplatePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <TemplatePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
