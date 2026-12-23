import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "cobalt" | "premium" | "success" | "warning" | "danger" | "stage";

const tones: Record<Tone, string> = {
  neutral: "bg-sheet-2 text-ink-2 border-rule-soft",
  cobalt: "bg-cobalt-wash text-cobalt-ink border-transparent",
  premium: "bg-magenta-wash text-magenta border-transparent",
  success: "bg-success-wash text-success border-transparent",
  warning: "bg-warning-wash text-warning border-transparent",
  danger: "bg-danger-wash text-danger border-transparent",
  stage: "bg-white/10 text-stage-text border-stage-rule",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function TierBadge({ tier }: { tier: "free" | "premium" }) {
  return tier === "free" ? <Badge tone="success">Free</Badge> : <Badge tone="premium">Premium</Badge>;
}
