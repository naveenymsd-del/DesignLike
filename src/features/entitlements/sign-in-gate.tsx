import { IconMail, IconMailCheck } from "@/components/icons";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { cn, safeRedirectPath } from "@/lib/utils";

export type AccountGateReason = "sign_in_required" | "verify_email";

/** Links to the auth pages that bring the visitor back to `next` afterwards (same-origin paths only). */
export function authHrefs(next: string) {
  const back = encodeURIComponent(safeRedirectPath(next, "/"));
  return {
    signIn: `/sign-in?next=${back}`,
    signUp: `/sign-up?next=${back}`,
    emailLink: `/sign-in?method=link&next=${back}`,
  };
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
            {verify ? `Confirm your email to get ${what}` : `Sign in with your email to get ${what}. It's free.`}
          </p>
          <p className={cn("text-sm leading-relaxed", stage ? "text-stage-muted" : "text-graphite")}>
            {verify
              ? "Open the confirmation link we emailed you, or send yourself a sign-in link. It confirms the address too."
              : "Free pieces need a DesignLike account so we can keep the library free. No card needed."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {verify ? (
          <Link href={href.emailLink} className={buttonClass(stage ? "stage" : "primary", "md")}>
            Send me a sign-in link
          </Link>
        ) : (
          <>
            <Link href={href.signIn} className={buttonClass(stage ? "stage" : "primary", "md")}>
              Sign in
            </Link>
            <Link href={href.signUp} className={buttonClass(stage ? "stage" : "outline", "md")}>
              Create account
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
