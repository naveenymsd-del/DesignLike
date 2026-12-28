"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { markup, mount, type Opts } from "../engines/wick-lanternwake-hero";
import { controls } from "../entries/wick-lanternwake-hero";
import { CharacterPreview } from "./_mount";

export default function Preview({ values, mode }: PreviewProps) {
  return <CharacterPreview<Opts> markup={markup} mount={mount} controls={controls} values={values} mode={mode} />;
}
