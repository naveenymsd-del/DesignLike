"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/meltdown-loop-hero";
import { controls } from "../entries/meltdown-loop-hero";
import { PlayfulPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <PlayfulPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
