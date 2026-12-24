"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/storybook-journey-hero";
import { PiecePreview } from "../../heroes-sections/previews/_frame";

export default function Preview(props: PreviewProps) {
  return <PiecePreview piece={piece} {...props} />;
}
