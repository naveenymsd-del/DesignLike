"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/span-house-website";
import { controls } from "../entries/span-house-website";
import { TemplatePreview } from "./_mount";

const run = (root: HTMLElement, o: Opts) => mount(root, o);

export default function Preview({ values, mode }: PreviewProps) {
  return <TemplatePreview<Opts> markup={markup} mount={run} controls={controls} values={values} mode={mode} />;
}
