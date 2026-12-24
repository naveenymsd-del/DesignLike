"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { mount, type Opts } from "../engines/specimen-jar";
import { controls } from "../entries/specimen-jar";
import { useDomEngine } from "./_engine";

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useDomEngine<Opts>(mount, controls, values, mode);
  return <div ref={ref} className="absolute inset-0" />;
}
