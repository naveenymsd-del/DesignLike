import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · DesignLike" },
  robots: { index: false, follow: false },
};

const nav = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/creators", label: "Creators" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/refunds", label: "Refunds" },
  { href: "/admin/payouts", label: "Payouts" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/audit", label: "Audit log" },
];

/** Not an authorization boundary: every admin page calls requireRole("admin") itself. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <DashboardShell title="Admin" nav={nav}>
      {children}
    </DashboardShell>
  );
}
