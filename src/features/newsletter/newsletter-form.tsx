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
            dark ? "border-white/20 bg-white/5 text-white placeholder:text-white/40" : "border-rule bg-sheet text-ink",
          )}
        />
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "h-11 rounded-control px-4 text-sm font-medium transition-colors disabled:opacity-60",
            dark ? "bg-white text-ink hover:bg-lamp" : "bg-ink text-white hover:bg-ink-2",
          )}
        >
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p aria-live="polite" className={cn("min-h-5 text-xs", state?.ok ? (dark ? "text-[#9fe8c8]" : "text-success") : dark ? "text-[#ffb4ab]" : "text-danger")}>
        {state?.message}
      </p>
    </form>
  );
}
