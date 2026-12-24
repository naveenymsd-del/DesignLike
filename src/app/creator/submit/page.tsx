import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { creatorDb, getResourceFormOptions } from "@/features/creator/queries";
import { ResourceForm, emptyResourceValues } from "@/features/creator/resource-form";

export const metadata: Metadata = { title: "Submit a resource" };

export default async function SubmitResource() {
  await requireRole("creator", "/creator/submit");
  const db = await creatorDb();
  const { categories, tags } = await getResourceFormOptions(db);
  return (
    <div className="flex flex-col gap-8">
      <DashHeader
        title="Submit a resource"
        intro="Start with the details. Next you'll upload a preview image and the files buyers download, then send it for review."
      />
      <p className="max-w-2xl text-sm text-ink-2">
        Submit only work you made or have the right to license, and list any third-party code, fonts or images with their licences. Read the{" "}
        <Link href="/legal/creator-guidelines" className="text-cobalt underline-offset-4 hover:underline">
          creator guidelines
        </Link>{" "}
        before you submit.
      </p>
      <ResourceForm initial={emptyResourceValues} categories={categories} tags={tags} />
    </div>
  );
}
