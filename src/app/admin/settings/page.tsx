import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import { isEmailConfigured, isPayPalConfigured, isServiceRoleConfigured, serverEnv } from "@/lib/env.server";
import { defaultCommission } from "@/config/site";
import { saveCommissionAction, saveHomepageAction, saveSeoAction } from "@/features/admin/actions/settings";
import { adminPage } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { AdminForm, TextAreaField, TextField } from "@/features/admin/ui/form";
import { DefinitionList, Section } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Settings" };

interface SettingRow {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

function Flag({ on, onLabel = "Configured", offLabel = "Not configured" }: { on: boolean; onLabel?: string; offLabel?: string }) {
  return <Badge tone={on ? "success" : "warning"}>{on ? onLabel : offLabel}</Badge>;
}

export default async function SettingsPage() {
  const { db } = await adminPage("/admin/settings");
  const { data } = await db.from("site_settings").select("key, value, updated_at").in("key", ["commission", "checkout", "homepage", "seo"]);
  const byKey = new Map(((data ?? []) as SettingRow[]).map((r) => [r.key, r]));
  const commission = byKey.get("commission")?.value ?? {};
  const checkout = byKey.get("checkout")?.value ?? {};
  const homepage = byKey.get("homepage")?.value ?? {};
  const seo = byKey.get("seo")?.value ?? {};
  const creatorBps = typeof commission.creator_share_bps === "number" ? commission.creator_share_bps : defaultCommission.creatorShareBps;
  const updated = (k: string) => (byKey.get(k) ? `Last saved ${formatDateTime(byKey.get(k)?.updated_at)}` : "Not saved yet; defaults apply.");
  const paypalMode = serverEnv.paypalApiBaseUrl.includes("sandbox") ? "Sandbox" : "Live";

  return (
    <>
      <DashHeader title="Settings" intro="Site-wide configuration stored in the site_settings table. Secrets never live here; they stay in server environment variables." />
      <div className="flex flex-col gap-6">
        <Section title="Creator commission" intro={updated("commission")}>
          <p className="text-sm text-ink-2">
            Applied to each sale when the order is paid. Changing it doesn&apos;t touch earnings that were already recorded. Payment processor fees come out of the
            platform share first.
          </p>
          <AdminForm action={saveCommissionAction} submitLabel="Save commission">
            <TextField
              name="creator_share_bps"
              label="Creator share (basis points)"
              type="number"
              min={0}
              max={10000}
              step={1}
              required
              defaultValue={String(creatorBps)}
              hint={`100 basis points = 1%. Currently ${(creatorBps / 100).toFixed(2)}% to creators and ${((10000 - creatorBps) / 100).toFixed(2)}% to DesignLike.`}
              fieldClassName="max-w-sm"
            />
          </AdminForm>
        </Section>

        <Section title="Checkout" intro={updated("checkout")}>
          <DefinitionList
            items={[
              { label: "Enabled currencies", value: Array.isArray(checkout.enabled_currencies) ? (checkout.enabled_currencies as string[]).join(", ") : "USD" },
              { label: "INR checkout", value: checkout.inr_enabled ? "Enabled in settings" : "Off" },
            ]}
          />
          <p className="text-sm text-graphite">
            Read-only: checkout currently charges in USD only and no INR gateway is implemented, so these values can&apos;t be changed from here without
            misrepresenting what checkout does.
          </p>
        </Section>

        <Section title="Homepage" intro={updated("homepage")}>
          <p className="text-sm text-graphite">Stored for homepage curation. The public homepage doesn&apos;t read these values yet; it needs wiring before changes show up.</p>
          <AdminForm action={saveHomepageAction} submitLabel="Save homepage settings">
            <TextField name="hero_headline" label="Hero headline" defaultValue={str(homepage.hero_headline)} maxLength={120} />
            <TextAreaField name="hero_subhead" label="Hero subheading" defaultValue={str(homepage.hero_subhead)} maxLength={300} className="min-h-20" />
            <TextAreaField
              name="featured_slugs"
              label="Featured resource slugs"
              defaultValue={Array.isArray(homepage.featured_slugs) ? (homepage.featured_slugs as string[]).join("\n") : ""}
              hint="One per line or comma separated. Each must be a published resource."
              className="min-h-24"
            />
          </AdminForm>
        </Section>

        <Section title="SEO defaults" intro={updated("seo")}>
          <p className="text-sm text-graphite">Stored defaults. Page metadata currently comes from src/config/site.ts, so these need wiring before they take effect.</p>
          <AdminForm action={saveSeoAction} submitLabel="Save SEO defaults">
            <TextField name="default_title" label="Default title" defaultValue={str(seo.default_title)} maxLength={70} />
            <TextAreaField name="default_description" label="Default description" defaultValue={str(seo.default_description)} maxLength={160} className="min-h-20" />
            <TextField name="og_image" label="Default social image" defaultValue={str(seo.og_image)} maxLength={2048} hint="https:// URL or site path." />
          </AdminForm>
        </Section>

        <Section title="Payment and integrations" intro="Read-only. Shows whether each integration is configured; values are never displayed.">
          <DefinitionList
            items={[
              { label: "Supabase (URL and publishable key)", value: <Flag on={isSupabaseConfigured()} /> },
              { label: "Supabase service role key", value: <Flag on={isServiceRoleConfigured()} /> },
              { label: "PayPal server credentials", value: <Flag on={isPayPalConfigured()} /> },
              { label: "PayPal mode", value: <Badge tone={paypalMode === "Live" ? "premium" : "cobalt"}>{paypalMode}</Badge> },
              { label: "PayPal webhook id", value: <Flag on={Boolean(serverEnv.paypalWebhookId)} /> },
              { label: "PayPal client id (browser)", value: <Flag on={Boolean(publicEnv.paypalClientId)} /> },
              { label: "Transactional email", value: <Flag on={isEmailConfigured()} /> },
              { label: "Site URL", value: <Flag on={Boolean(process.env.NEXT_PUBLIC_SITE_URL)} offLabel="Using default" /> },
            ]}
          />
        </Section>
      </div>
    </>
  );
}
