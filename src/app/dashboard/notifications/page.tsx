import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/notice";
import { fail, formatDateTime, userDb } from "@/features/dashboard/data";
import { SubmitButton } from "@/features/dashboard/components/form-bits";
import { deleteNotificationAction, markAllNotificationsReadAction, markNotificationReadAction } from "@/features/dashboard/actions";
import { safeRedirectPath, cn } from "@/lib/utils";
import type { NotificationType } from "@/types/database";

export const metadata: Metadata = { title: "Notifications" };

const typeLabel: Record<NotificationType, string> = {
  order: "Order",
  review: "Review",
  creator: "Creator",
  payout: "Payout",
  support: "Support",
  refund: "Refund",
  system: "DesignLike",
};

const LIMIT = 100;

export default async function NotificationsPage() {
  const user = await requireUser("/dashboard/notifications");
  const db = await userDb();
  const { data, error } = await db
    .from("notifications")
    .select("id, title, message, type, link, read_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(LIMIT)
    .returns<{ id: string; title: string; message: string; type: NotificationType; link: string | null; read_at: string | null; created_at: string }[]>();
  if (error) fail("your notifications", error);
  const list = data ?? [];
  const unread = list.filter((n) => !n.read_at).length;

  return (
    <div>
      <DashHeader
        title="Notifications"
        intro={unread > 0 ? `${unread} unread. Updates about your orders, refunds and support requests.` : "Updates about your orders, refunds and support requests."}
        actions={
          unread > 0 ? (
            <form action={markAllNotificationsReadAction}>
              <SubmitButton variant="outline" size="sm" pendingLabel="Marking…">
                Mark all as read
              </SubmitButton>
            </form>
          ) : undefined
        }
      />
      {list.length === 0 ? (
        <EmptyState title="You're all caught up" body="We'll let you know here when an order completes, a refund is decided or support replies." />
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((n) => {
            const href = n.link ? safeRedirectPath(n.link, "") : "";
            return (
              <li
                key={n.id}
                className={cn("flex flex-col gap-3 rounded-panel border p-5 sm:flex-row sm:items-start sm:justify-between", n.read_at ? "border-rule-soft bg-sheet/60" : "border-rule bg-sheet")}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.read_at && <Badge tone="cobalt">Unread</Badge>}
                    <Badge>{typeLabel[n.type] ?? n.type}</Badge>
                    <span className="text-xs text-graphite">{formatDateTime(n.created_at)}</span>
                  </div>
                  <h2 className={cn("mt-2 font-medium", !n.read_at && "font-semibold")}>
                    {href ? (
                      <Link href={href} className="underline-offset-4 hover:underline">
                        {n.title}
                      </Link>
                    ) : (
                      n.title
                    )}
                  </h2>
                  {n.message && <p className="mt-1 text-sm text-ink-2">{n.message}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  {!n.read_at && (
                    <form action={markNotificationReadAction}>
                      <input type="hidden" name="id" value={n.id} />
                      <SubmitButton variant="ghost" size="sm" pendingLabel="Marking…">
                        <span>
                          Mark as read<span className="sr-only">: {n.title}</span>
                        </span>
                      </SubmitButton>
                    </form>
                  )}
                  <form action={deleteNotificationAction}>
                    <input type="hidden" name="id" value={n.id} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="Deleting…">
                      <span>
                        Delete<span className="sr-only">: {n.title}</span>
                      </span>
                    </SubmitButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {list.length === LIMIT && <p className="mt-4 text-sm text-graphite">Showing your latest {LIMIT} notifications.</p>}
    </div>
  );
}
