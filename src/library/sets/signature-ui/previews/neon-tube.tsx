"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { spec } from "../entries/neon-tube";
import { SigPreview } from "../shared/preview";

export default function Preview(props: PreviewProps) {
  return <SigPreview spec={spec} {...props} />;
}
