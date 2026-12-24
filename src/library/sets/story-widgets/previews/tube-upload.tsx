"use client";

import type { PreviewProps } from "@/library/preview-registry";
import { piece } from "../entries/tube-upload";
import { WidgetPreview } from "./_frame";

interface Job {
  files: File[];
  progress: (fraction: number) => void;
  done: () => void;
  fail: (message: string) => void;
}

/** Preview only: pretends to upload so the capsule has something to follow. Nothing leaves the browser. */
function simulate(name: string, detail: unknown) {
  if (name !== "files") return;
  const job = detail as Job;
  let p = 0;
  const id = window.setInterval(() => {
    p = Math.min(1, p + 0.04 + Math.random() * 0.05);
    job.progress(p);
    if (p >= 1) {
      window.clearInterval(id);
      window.setTimeout(job.done, 350);
    }
  }, 200);
}

export default function Preview(props: PreviewProps) {
  return (
    <WidgetPreview
      piece={piece}
      {...props}
      onEmit={simulate}
      overlay={
        <p className="pointer-events-none absolute right-4 top-3 m-0 max-w-[48%] rounded-md bg-black/55 px-2 py-1 text-right text-xs text-white/90 backdrop-blur-sm">
          Demo: progress is simulated and nothing is uploaded. Your app reports real progress through onFiles.
        </p>
      }
    />
  );
}
