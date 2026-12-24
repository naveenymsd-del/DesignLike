import { IconAlertCircle, IconCheckCircle, IconInfo, IconTool } from "@/components/icons";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "warning" | "danger" | "setup";

const tones: Record<Tone, { box: string; Icon: typeof IconInfo }> = {
  info: { box: "bg-cobalt-wash text-ink border-cobalt/30 [&>svg]:text-cobalt", Icon: IconInfo },
  success: { box: "bg-success-wash text-ink border-success/30 [&>svg]:text-success", Icon: IconCheckCircle },
  warning: { box: "bg-warning-wash text-ink border-warning/30 [&>svg]:text-warning", Icon: IconAlertCircle },
  danger: { box: "bg-danger-wash text-ink border-danger/30 [&>svg]:text-danger", Icon: IconAlertCircle },
  setup: { box: "bg-sheet text-ink border-dashed border-graphite/60 [&>svg]:text-graphite", Icon: IconTool },
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: Tone;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  const { box, Icon } = tones[tone];
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={cn("flex gap-3 rounded-control border p-4", box, className)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="text-sm leading-relaxed">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 text-ink-2">{children}</div>}
      </div>
    </div>
  );
}

/** Shown wherever a feature needs a credential that is not configured yet. Never fakes the feature. */
export function SetupRequired({ feature, vars }: { feature: string; vars: string[] }) {
  return (
    <Notice tone="setup" title={`${feature} needs configuration`}>
      <p>
        Add {vars.map((v, i) => (
          <span key={v}>
            <code className="font-mono text-[0.85em] [overflow-wrap:anywhere]">{v}</code>
            {i < vars.length - 1 ? ", " : ""}
          </span>
        ))}{" "}
        to <code className="font-mono text-[0.85em]">.env.local</code> and restart the server. See README.md for where to find each value.
      </p>
    </Notice>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-panel border border-dashed border-rule bg-sheet/60 p-8">
      <h3 className="text-xl">{title}</h3>
      <p className="max-w-prose text-sm text-graphite">{body}</p>
      {action}
    </div>
  );
}
