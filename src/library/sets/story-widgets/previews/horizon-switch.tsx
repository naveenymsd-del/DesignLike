"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/horizon-switch";
import { WidgetPreview } from "./_frame";

export default function Preview(props: PreviewProps) {
  return <WidgetPreview piece={piece} {...props} />;
}
