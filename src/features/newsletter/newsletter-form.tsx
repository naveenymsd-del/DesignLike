"use client";

import { useActionState, useId } from "react";
import { subscribeAction } from "./actions";
import { cn } from "@/lib/utils";

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [state, action, pending] = useActionState(subscribeAction, null);
  const id = useId();
  const dark = tone === "dark";
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@studio.com"
          className={cn(
            "h-11 min-w-0 flex-1 rounded-control border px-3.5 text-sm",
            dark ? "rounded-full border-rule bg-mat text-ink placeholder:text-graphite" : "rounded-full border-transparent bg-sheet-2 text-ink placeholder:text-graphite",
          )}
        />
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "h-11 rounded-control px-4 text-sm font-medium transition-colors disabled:opacity-60",
            "rounded-full bg-ink px-5 text-white hover:bg-[#2a2a31]",
          )}
        >
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p aria-live="polite" className={cn("min-h-5 text-xs", state?.ok ? "text-success" : "text-danger")}>
        {state?.message}
      </p>
    </form>
  );
}
