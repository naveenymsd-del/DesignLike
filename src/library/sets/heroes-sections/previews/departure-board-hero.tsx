"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/departure-board-hero";
import { PiecePreview } from "./_frame";

export default function Preview(props: PreviewProps) {
  return <PiecePreview piece={piece} {...props} />;
}
