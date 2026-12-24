"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { spec } from "../entries/ink-bleed-links";
import { SigPreview } from "../shared/preview";

export default function Preview(props: PreviewProps) {
  return <SigPreview spec={spec} {...props} />;
}
