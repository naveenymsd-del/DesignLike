"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/clay-toys-hero";
import { controls } from "../entries/clay-toys-hero";
import { SignaturePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <SignaturePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
