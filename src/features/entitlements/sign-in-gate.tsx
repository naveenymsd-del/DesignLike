import { IconMail, IconMailCheck } from "@/components/icons";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { cn, safeRedirectPath } from "@/lib/utils";

export type AccountGateReason = "sign_in_required" | "verify_email";

/**
 * Links to the single sign-in page (it also creates accounts), bringing the
 * visitor back to `next` afterwards (same-origin paths only). `signUp` and
 * `emailLink` are kept as aliases for older call sites.
 */
export function authHrefs(next: string) {
  const signIn = `/sign-in?next=${encodeURIComponent(safeRedirectPath(next, "/"))}`;
  return { signIn, signUp: signIn, emailLink: signIn };
}

/**
 * Locked state for FREE pieces while the sign-in gate is on. It replaces the
 * code / prompt / download controls; the code itself is never sent for this state.
 * Works in server and client components (no hooks).
 */
export function SignInGate({
  reason,
  next,
  what = "the code",
  tone = "light",
  className,
}: {
  reason: AccountGateReason;
  /** Where to return after auth, e.g. "/resources/aurora-hero". */
  next: string;
  /** What unlocks, e.g. "the code", "the prompt", "the files". */
  what?: string;
  tone?: "light" | "stage";
  className?: string;
}) {
  const href = authHrefs(next);
  const stage = tone === "stage";
  const verify = reason === "verify_email";
  const Icon = verify ? IconMailCheck : IconMail;
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-panel border p-6",
        stage ? "border-stage-rule bg-stage-2 text-stage-text" : "border-rule bg-sheet text-ink",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cn("grid size-10 shrink-0 place-items-center rounded-full", stage ? "bg-white/10 text-stage-text" : "bg-cobalt-wash text-cobalt")}
        >
          <Icon className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold tracking-[-0.01em]">
            {verify ? `Confirm your email to get ${what}` : `Sign in to get ${what}. It's free.`}
          </p>
          <p className={cn("text-sm leading-relaxed", stage ? "text-stage-muted" : "text-graphite")}>
            {verify
              ? "Send yourself a sign-in code and enter it. That confirms the address in a few seconds."
              : "Enter your email and we send you a code. No password, no card."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={href.signIn} className={buttonClass(stage ? "stage" : "primary", "md")}>
          {verify ? "Send me a code" : "Sign in or create an account"}
        </Link>
      </div>
    </div>
  );
}
