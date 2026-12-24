"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { mount, type Opts } from "../engines/blueprint-draw";
import { controls } from "../entries/blueprint-draw";
import { useDomEngine } from "./_engine";

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useDomEngine<Opts>(mount, controls, values, mode);
  return <div ref={ref} className="absolute inset-0" />;
}
