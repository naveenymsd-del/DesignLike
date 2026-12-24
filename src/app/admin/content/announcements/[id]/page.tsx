import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import type { AnnouncementRow } from "@/types/database";
import { adminPage, zId } from "@/features/admin/server";
import { AnnouncementForm } from "@/features/admin/ui/content-forms";

export const metadata: Metadata = { title: "Edit announcement" };

export default async function EditAnnouncementPage({ params }: PageProps<"/admin/content/announcements/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/content/announcements/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const { data } = await db.from("announcements").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <DashHeader title="Edit announcement" actions={<LinkButton href="/admin/content/announcements" variant="outline" size="sm">Back to announcements</LinkButton>} />
      <AnnouncementForm announcement={data as AnnouncementRow} />
    </>
  );
}
