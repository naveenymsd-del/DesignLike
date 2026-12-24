import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import {
  isEmailConfigured,
  isPayPalConfigured,
  isPayPalSubscriptionConfigured,
  isRazorpaySubscriptionConfigured,
  isServiceRoleConfigured,
  serverEnv,
} from "@/lib/env.server";
import { razorpayMode } from "@/lib/payments/plan-setup";
import { site } from "@/config/site";
import { CopyButton } from "@/components/ui/copy-button";
import { PaymentPlansPanel } from "@/features/admin/ui/payment-plans-panel";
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
  const razorpayKeyMode = serverEnv.razorpayKeyId ? (razorpayMode(serverEnv.razorpayKeyId) === "live" ? "Live" : "Test Mode") : "Not set";
  // Webhooks must reach the public deployment, never localhost.
  const publicBase = site.url.startsWith("https://") ? site.url : "https://designlike.vercel.app";
  const webhooks = [
    { label: "PayPal webhook URL", url: `${publicBase}/api/paypal/webhook` },
    { label: "Razorpay webhook URL", url: `${publicBase}/api/razorpay/webhook` },
  ];
  // Presence only (true/false). Values are never read into the page.
  const paymentEnv: [string, boolean][] = [
    ["PAYPAL_CLIENT_ID", Boolean(serverEnv.paypalClientId)],
    ["PAYPAL_CLIENT_SECRET", Boolean(serverEnv.paypalClientSecret)],
    ["PAYPAL_API_BASE_URL", Boolean(process.env.PAYPAL_API_BASE_URL)],
    ["PAYPAL_WEBHOOK_ID", Boolean(serverEnv.paypalWebhookId)],
    ["PAYPAL_PLAN_ID_MONTHLY", Boolean(serverEnv.paypalPlanIdMonthly)],
    ["PAYPAL_PLAN_ID_YEARLY", Boolean(serverEnv.paypalPlanIdYearly)],
    ["NEXT_PUBLIC_PAYPAL_CLIENT_ID", Boolean(publicEnv.paypalClientId)],
    ["RAZORPAY_KEY_ID", Boolean(serverEnv.razorpayKeyId)],
    ["RAZORPAY_KEY_SECRET", Boolean(serverEnv.razorpayKeySecret)],
    ["RAZORPAY_WEBHOOK_SECRET", Boolean(serverEnv.razorpayWebhookSecret)],
    ["RAZORPAY_PLAN_ID_MONTHLY", Boolean(serverEnv.razorpayPlanIdMonthly)],
    ["RAZORPAY_PLAN_ID_YEARLY", Boolean(serverEnv.razorpayPlanIdYearly)],
    ["NEXT_PUBLIC_RAZORPAY_KEY_ID", Boolean(serverEnv.razorpayPublicKeyId)],
    ["SUPABASE_SERVICE_ROLE_KEY", isServiceRoleConfigured()],
  ];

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
            Read-only: one-time purchases charge in USD through PayPal only, so these values can&apos;t be changed from here without misrepresenting what
            checkout does. DesignLike Pro subscriptions can also be paid in INR through Razorpay once it&apos;s configured (see Payment plans below).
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
              { label: "Pro subscriptions via PayPal (USD)", value: <Flag on={isPayPalSubscriptionConfigured()} onLabel="Open" offLabel="Off" /> },
              { label: "Razorpay keys", value: <Badge tone={razorpayKeyMode === "Live" ? "premium" : "cobalt"}>{razorpayKeyMode}</Badge> },
              { label: "Pro subscriptions via Razorpay (INR, UPI)", value: <Flag on={isRazorpaySubscriptionConfigured()} onLabel="Open" offLabel="Off" /> },
              { label: "Transactional email", value: <Flag on={isEmailConfigured()} /> },
              { label: "Site URL", value: <Flag on={Boolean(process.env.NEXT_PUBLIC_SITE_URL)} offLabel="Using default" /> },
            ]}
          />
        </Section>

        <Section
          title="Payment plans"
          intro="Creates the DesignLike Pro monthly and yearly plans with this deployment's own keys (sandbox/test or live, whichever are set). Plans that already exist at the same price are listed, not duplicated."
        >
          <PaymentPlansPanel
            paypal={{ ready: isPayPalConfigured(), mode: isPayPalConfigured() ? paypalMode : "Not set" }}
            razorpay={{ ready: Boolean(serverEnv.razorpayKeyId && serverEnv.razorpayKeySecret), mode: razorpayKeyMode }}
          />
          <div>
            <h3 className="font-display text-base font-semibold">Webhook URLs to register</h3>
            <ul className="mt-2 flex flex-col gap-2 text-sm">
              {webhooks.map((w) => (
                <li key={w.url} className="flex flex-wrap items-center gap-2">
                  <span className="text-graphite">{w.label}:</span>
                  <code className="break-all font-mono">{w.url}</code>
                  <CopyButton text={w.url} label="Copy URL" size="sm" variant="ghost" />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold">Payment environment variables</h3>
            <p className="mt-1 text-sm text-graphite">Set or not set only. Values are never shown.</p>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {paymentEnv.map(([name, present]) => (
                <div key={name} className="flex items-center justify-between gap-3 border-b border-rule-soft py-1.5">
                  <dt>
                    <code className="font-mono">{name}</code>
                  </dt>
                  <dd>
                    <Flag on={present} onLabel="Set" offLabel="Not set" />
                  </dd>
                </div>
              ))}
            </dl>
            {serverEnv.razorpayKeyId && serverEnv.razorpayPublicKeyId && serverEnv.razorpayKeyId !== serverEnv.razorpayPublicKeyId && (
              <p className="mt-3 text-sm text-danger">NEXT_PUBLIC_RAZORPAY_KEY_ID must be the same key id as RAZORPAY_KEY_ID. Razorpay stays off until they match.</p>
            )}
          </div>
        </Section>
      </div>
    </>
  );
}
