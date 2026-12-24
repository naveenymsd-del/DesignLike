"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/mixing-desk-hero";
import { PiecePreview } from "./_frame";

export default function Preview(props: PreviewProps) {
  return <PiecePreview piece={piece} {...props} />;
}
