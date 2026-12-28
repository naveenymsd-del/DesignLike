"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { backdrop, mount, type Opts } from "../engines/hitec-city-live-hero";
import { controls } from "../entries/hitec-city-live-hero";
import { readOptions } from "../entries/_make";
import { useThreeEngine } from "./_engine";

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useThreeEngine<Opts>(mount, controls, values, mode);
  const poster = backdrop(readOptions(controls, values) as unknown as Opts);
  return <div ref={ref} className="absolute inset-0" style={{ background: poster }} />;
}
