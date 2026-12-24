"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/vault-dial-otp";
import { WidgetPreview } from "./_frame";

export default function Preview(props: PreviewProps) {
  return (
    <WidgetPreview
      piece={piece}
      {...props}
      overlay={
        <p className="pointer-events-none absolute right-4 top-3 m-0 max-w-[46%] rounded-md bg-black/45 px-2 py-1 text-right text-xs text-white/85 backdrop-blur-sm">
          Preview only: any code opens it. In your app, onComplete decides.
        </p>
      }
    />
  );
}
