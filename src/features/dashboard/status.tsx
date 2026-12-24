import { Badge } from "@/components/ui/badge";
import type { OrderStatus, RefundRequestStatus, RefundStatus, SupportTicketCategory, SupportTicketStatus } from "@/types/database";

export const ticketCategoryLabel: Record<SupportTicketCategory, string> = {
  order: "Order or payment",
  download: "Download",
  account: "Account",
  creator: "Selling as a creator",
  refund: "Refund",
  other: "Other",
};

type Tone = "neutral" | "cobalt" | "success" | "warning" | "danger";

const orderStatus: Record<OrderStatus, [string, Tone]> = {
  created: ["Checkout not completed", "neutral"],
  approved: ["Payment approved", "cobalt"],
  paid: ["Paid", "success"],
  failed: ["Payment failed", "danger"],
  cancelled: ["Cancelled", "neutral"],
  refunded: ["Refunded", "warning"],
  partially_refunded: ["Partly refunded", "warning"],
};

const refundRequestStatus: Record<RefundRequestStatus, [string, Tone]> = {
  pending: ["Under review", "cobalt"],
  approved: ["Approved", "success"],
  rejected: ["Declined", "danger"],
  refunded: ["Refunded", "success"],
};

const refundStatus: Record<RefundStatus, [string, Tone]> = {
  pending: ["Refund pending", "cobalt"],
  completed: ["Refund completed", "success"],
  failed: ["Refund failed", "danger"],
  cancelled: ["Refund cancelled", "neutral"],
};

const ticketStatus: Record<SupportTicketStatus, [string, Tone]> = {
  open: ["Open", "cobalt"],
  waiting_on_customer: ["Waiting on you", "warning"],
  resolved: ["Resolved", "success"],
  closed: ["Closed", "neutral"],
};

function StatusBadge<T extends string>({ map, value }: { map: Record<T, [string, Tone]>; value: T }) {
  const [label, tone] = map[value] ?? [value, "neutral"];
  return <Badge tone={tone}>{label}</Badge>;
}

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => <StatusBadge map={orderStatus} value={status} />;
export const RefundRequestBadge = ({ status }: { status: RefundRequestStatus }) => <StatusBadge map={refundRequestStatus} value={status} />;
export const RefundBadge = ({ status }: { status: RefundStatus }) => <StatusBadge map={refundStatus} value={status} />;
export const TicketStatusBadge = ({ status }: { status: SupportTicketStatus }) => <StatusBadge map={ticketStatus} value={status} />;
