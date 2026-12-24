"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function GlobalRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="container-dl flex flex-1 flex-col items-start gap-5 py-24">
      <h1 className="text-[length:var(--text-h2)] font-bold">Something went wrong on our side</h1>
      <p className="max-w-lg text-lg text-ink-2">The page hit an unexpected error. Try again; if it keeps happening, let support know what you were doing.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={buttonClass("ink", "lg")}>Try again</button>
        <Link href="/" className={buttonClass("outline", "lg")}>Go home</Link>
      </div>
    </main>
  );
}
