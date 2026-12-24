"use client";

import { IconStar } from "@/components/icons";
import { useActionState, useState } from "react";
import { submitReviewAction, type ReviewState } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export function ReviewForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReviewAction, { ok: false });
  const [rating, setRating] = useState(0);
  if (state.ok) return <p className="text-sm text-success" role="status">{state.message}</p>;
  return (
    <form action={action} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-4">
      <input type="hidden" name="slug" value={slug} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="rating" value={n} className="peer sr-only" onChange={() => setRating(n)} required />
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
              <IconStar aria-hidden className={cn("size-6 rounded peer-focus-visible:ring-2 peer-focus-visible:ring-cobalt", n <= rating ? "fill-ink text-ink" : "text-rule")} />
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor={`review-${slug}`} className="text-sm font-medium">
        What worked, and what didn&apos;t? (optional)
      </label>
      <Textarea id={`review-${slug}`} name="text" maxLength={1200} />
      {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Submitting…" : "Submit review"}
      </Button>
    </form>
  );
}
