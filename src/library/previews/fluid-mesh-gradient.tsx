"use client";

import type { PreviewProps } from "../preview-registry";
import { shader } from "../entries/fluid-mesh-gradient";
import { useShaderBackground } from "./_gl";

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useShaderBackground(shader, values, mode);
  return <div ref={ref} className="absolute inset-0 overflow-hidden" style={{ background: shader.fallback(values) }} />;
}
