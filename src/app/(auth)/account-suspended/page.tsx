import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Account suspended", robots: { index: false } };

export default function SuspendedPage() {
  return (
    <div className="flex flex-col items-start gap-5">
      <h1 className="text-[length:var(--text-h2)] font-bold">This account is suspended</h1>
      <p className="text-ink-2">
        Your account can&apos;t access purchases or account features right now. If you think this is a mistake,{" "}
        <Link href="/contact" className="text-cobalt underline">
          contact support
        </Link>
        .
      </p>
      <form action={signOutAction}>
        <Button type="submit" variant="outline">Sign out</Button>
      </form>
    </div>
  );
}
