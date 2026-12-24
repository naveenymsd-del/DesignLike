"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/ink-tree";
import { WidgetPreview } from "./_frame";

export default function Preview(props: PreviewProps) {
  return <WidgetPreview piece={piece} {...props} />;
}
