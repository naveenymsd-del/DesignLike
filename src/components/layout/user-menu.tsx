import type { ReactNode } from "react";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { UserMenuButton } from "./user-menu-button";

/** Server component: resolves the verified session; renders guest actions when signed out. */
export async function UserMenu({ fallback }: { fallback: ReactNode }) {
  const user = await getSessionUser();
  if (!user) return <>{fallback}</>;
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/purchases", label: "Purchases" },
    { href: "/dashboard/saved", label: "Saved" },
    { href: "/dashboard/collections", label: "Collections" },
    ...(user.role === "creator" || user.role === "admin" ? [{ href: "/creator", label: "Creator studio" }] : []),
    ...(user.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
    { href: "/dashboard/settings", label: "Account settings" },
  ];
  return (
    <UserMenuButton name={user.displayName || user.email} email={user.email} links={links}>
      <Link href="/dashboard" className="sr-only">
        Dashboard
      </Link>
    </UserMenuButton>
  );
}
