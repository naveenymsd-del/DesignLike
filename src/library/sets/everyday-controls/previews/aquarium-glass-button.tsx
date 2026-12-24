"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { spec } from "../entries/aquarium-glass-button";
import { EcPreview } from "../shared/preview";

export default function Preview(props: PreviewProps) {
  return <EcPreview spec={spec} {...props} />;
}
