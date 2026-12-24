"use client";

import { IconBookmark } from "@/components/icons";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleSaveAction } from "./actions";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** One shared request per page load for the user's saved slugs. */
let savedPromise: Promise<{ slugs: string[]; signedIn: boolean }> | null = null;
const listeners = new Set<() => void>();
let savedSet: Set<string> | null = null;

function loadSaved() {
  savedPromise ??= fetch("/api/me/saved", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { slugs: [], signedIn: false }))
    .then((d: { slugs: string[]; signedIn: boolean }) => {
      savedSet = new Set(d.slugs);
      return d;
    })
    .catch(() => ({ slugs: [], signedIn: false }));
  return savedPromise;
}

export function SaveButton({ slug, title, variant = "icon" }: { slug: string; title: string; variant?: "icon" | "full" }) {
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    const sync = () => alive && setSaved(Boolean(savedSet?.has(slug)));
    listeners.add(sync);
    loadSaved().then(sync);
    return () => {
      alive = false;
      listeners.delete(sync);
    };
  }, [slug]);

  function onClick() {
    start(async () => {
      const res = await toggleSaveAction(slug);
      if (res.status === "auth") {
        toast("Sign in to save resources.", "info");
        router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (res.status === "unavailable") return toast("Saving needs the database to be connected.", "info");
      if (res.status === "error") return toast("We couldn't update your saved list. Try again.", "error");
      savedSet ??= new Set();
      if (res.status === "saved") savedSet.add(slug);
      else savedSet.delete(slug);
      listeners.forEach((l) => l());
      toast(res.status === "saved" ? `Saved "${title}"` : `Removed "${title}" from saved`);
    });
  }

  const label = saved ? `Remove ${title} from saved` : `Save ${title}`;
  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={saved}
        className="inline-flex h-11 items-center gap-2 rounded-control border border-rule bg-sheet px-4 text-[0.95rem] font-medium hover:border-ink disabled:opacity-60"
      >
        <IconBookmark aria-hidden className={cn("size-4", saved && "fill-cobalt text-cobalt")} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center rounded-full border border-rule bg-sheet text-ink transition-colors hover:border-ink disabled:opacity-60"
    >
      <IconBookmark aria-hidden className={cn("size-4", saved && "fill-cobalt text-cobalt")} />
    </button>
  );
}
