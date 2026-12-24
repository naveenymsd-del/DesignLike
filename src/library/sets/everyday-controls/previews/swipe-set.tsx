"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { spec } from "../entries/swipe-set";
import { EcPreview } from "../shared/preview";

export default function Preview(props: PreviewProps) {
  return <EcPreview spec={spec} {...props} />;
}
