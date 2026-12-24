import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";
import type { SideNavItem } from "@/components/dashboard/side-nav";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { default: "Your library", template: `%s · Your library · ${site.name}` },
  robots: { index: false, follow: false },
};

const nav: SideNavItem[] = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/purchases", label: "Purchases" },
  { href: "/dashboard/downloads", label: "Downloads" },
  { href: "/dashboard/saved", label: "Saved" },
  { href: "/dashboard/collections", label: "Collections" },
  { href: "/dashboard/recently-viewed", label: "Recently viewed" },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/support", label: "Support" },
  { href: "/dashboard/settings", label: "Settings" },
];

/** Not an auth boundary: every page calls requireUser() itself. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardShell title="Your library" nav={nav}>
      {children}
    </DashboardShell>
  );
}
