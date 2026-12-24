import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";
import type { SideNavItem } from "@/components/dashboard/side-nav";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { default: "Creator studio", template: `%s · Creator studio · ${site.name}` },
  robots: { index: false, follow: false },
};

const nav: SideNavItem[] = [
  { href: "/creator", label: "Overview", exact: true },
  { href: "/creator/resources", label: "Resources" },
  { href: "/creator/submit", label: "Submit" },
  { href: "/creator/sales", label: "Sales" },
  { href: "/creator/earnings", label: "Earnings" },
  { href: "/creator/payouts", label: "Payouts" },
  { href: "/creator/profile", label: "Profile" },
  { href: "/creator/support", label: "Support" },
];

/** Not an auth boundary: every page calls requireRole("creator", …) itself. */
export default function CreatorLayout({ children }: LayoutProps<"/creator">) {
  return (
    <DashboardShell title="Creator studio" nav={nav}>
      {children}
    </DashboardShell>
  );
}
