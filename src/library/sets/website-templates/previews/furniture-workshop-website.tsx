"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/furniture-workshop-website";
import { controls } from "../entries/furniture-workshop-website";
import { TemplatePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <TemplatePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
