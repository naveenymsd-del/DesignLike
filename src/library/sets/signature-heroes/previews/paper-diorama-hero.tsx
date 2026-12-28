"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/paper-diorama-hero";
import { controls } from "../entries/paper-diorama-hero";
import { SignaturePreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <SignaturePreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
