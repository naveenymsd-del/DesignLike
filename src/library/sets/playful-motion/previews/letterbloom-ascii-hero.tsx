"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/letterbloom-ascii-hero";
import { controls } from "../entries/letterbloom-ascii-hero";
import { PlayfulPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <PlayfulPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
