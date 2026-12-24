"use client";

import { IconClose } from "@/components/icons";
import { useSyncExternalStore } from "react";
import Link from "next/link";

const KEY = "dl:creator-banner-dismissed";

const EVENT = "dl:creator-banner";

let dismissedThisPage = false;

function readDismissed() {
  if (dismissedThisPage) return true;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Dismissible accent row above the gallery. Dismissal persists in localStorage. */
export function CreatorBanner() {
  // On the server (and the first client pass) treat it as dismissed, so it never flashes for people who closed it.
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  if (dismissed) return null;

  function dismiss() {
    dismissedThisPage = true;
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      // storage unavailable: nothing to persist
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <div className="mb-3 flex items-center gap-3 rounded-card bg-sheet-2 py-2 pl-4 pr-2 sm:pl-5">
      <p className="min-w-0 flex-1 text-[0.9375rem] text-ink">
        Sell your own work here.{" "}
        <span className="hidden text-graphite sm:inline">Publish your own resources and earn from every sale.</span>
      </p>
      <Link href="/creators/apply" className="shrink-0 rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#2a2a31]">
        apply as a creator
      </Link>
      <button type="button" onClick={dismiss} aria-label="Dismiss creator banner" className="grid size-8 shrink-0 place-items-center rounded-full text-graphite transition-colors hover:bg-rule hover:text-ink">
        <IconClose aria-hidden className="size-4" />
      </button>
    </div>
  );
}
