import { minorToDecimalString } from "@/lib/payments/money";

export type EmailTemplate =
  | "purchase-confirmation"
  | "creator-application-received"
  | "creator-application-decision"
  | "submission-decision"
  | "refund-status"
  | "support-response"
  | "security-notice";

type Data = Record<string, string | number | boolean | null | undefined>;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

function layout(title: string, body: string, cta?: { href: string; label: string }) {
  return `<!doctype html><html><body style="margin:0;background:#e8ebf0;font-family:Arial,Helvetica,sans-serif;color:#141620">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;border:1px solid #c7ccd6">
<tr><td style="padding:28px 32px 0"><span style="display:inline-block;width:14px;height:14px;background:#2433ff;border-radius:3px;vertical-align:middle"></span>
<strong style="font-size:18px;letter-spacing:-0.02em;vertical-align:middle;margin-left:8px">DesignLike</strong></td></tr>
<tr><td style="padding:20px 32px 8px"><h1 style="margin:0;font-size:24px;line-height:1.2">${esc(title)}</h1></td></tr>
<tr><td style="padding:8px 32px 24px;font-size:15px;line-height:1.6;color:#33384a">${body}</td></tr>
${cta ? `<tr><td style="padding:0 32px 32px"><a href="${esc(cta.href)}" style="display:inline-block;background:#2433ff;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:bold">${esc(cta.label)}</a></td></tr>` : ""}
<tr><td style="padding:16px 32px;border-top:1px solid #d9dde5;font-size:12px;color:#565c6e">Design beyond the expected. You received this because of activity on your DesignLike account.</td></tr>
</table></td></tr></table></body></html>`;
}

export function renderEmail(template: EmailTemplate, data: Data, siteUrl: string): { subject: string; html: string } {
  switch (template) {
    case "purchase-confirmation": {
      const amount = typeof data.amount === "number" ? `${minorToDecimalString(data.amount)} ${esc(data.currency)}` : "";
      return {
        subject: "Your DesignLike purchase is ready",
        html: layout("Your purchase is ready", `<p>Payment confirmed${amount ? ` (${amount})` : ""}. Order reference: <strong>${esc(data.orderId)}</strong>.</p><p>Your files are available any time from Purchases.</p>`, {
          href: `${siteUrl}/dashboard/purchases`,
          label: "Open purchases",
        }),
      };
    }
    case "creator-application-received":
      return {
        subject: "We received your creator application",
        html: layout("Application received", "<p>Thanks for applying to sell on DesignLike. We review every application by hand and usually reply within five working days.</p>"),
      };
    case "creator-application-decision":
      return {
        subject: data.approved ? "You're a DesignLike creator" : "Your DesignLike creator application",
        html: layout(
          data.approved ? "Welcome aboard" : "Application update",
          data.approved
            ? "<p>Your creator application was approved. You can now submit resources from Creator studio. Every submission is reviewed before it's published.</p>"
            : `<p>We're not able to approve your application right now.</p>${data.notes ? `<p>Reviewer notes: ${esc(data.notes)}</p>` : ""}<p>You're welcome to apply again with new work.</p>`,
          data.approved ? { href: `${siteUrl}/creator`, label: "Open Creator studio" } : undefined,
        ),
      };
    case "submission-decision":
      return {
        subject: `Submission update: ${String(data.title ?? "your resource")}`,
        html: layout(
          `${esc(data.title)}: ${esc(data.decision)}`,
          `<p>Your submission was marked <strong>${esc(data.decision)}</strong>.</p>${data.notes ? `<p>Reviewer notes: ${esc(data.notes)}</p>` : ""}`,
          { href: `${siteUrl}/creator/resources`, label: "View your resources" },
        ),
      };
    case "refund-status":
      return {
        subject: "Refund update",
        html: layout("Refund update", `<p>Your refund request for order ${esc(data.orderId)} is now <strong>${esc(data.status)}</strong>.</p>${data.notes ? `<p>${esc(data.notes)}</p>` : ""}`),
      };
    case "support-response":
      return {
        subject: `Re: ${String(data.subject ?? "your support request")}`,
        html: layout("We replied to your request", `<p>There's a new reply on "${esc(data.subject)}".</p>`, { href: `${siteUrl}/dashboard/support`, label: "Read the reply" }),
      };
    case "security-notice":
      return {
        subject: "Security notice for your DesignLike account",
        html: layout("Account security notice", `<p>${esc(data.message)}</p><p>If this wasn't you, reset your password straight away.</p>`, {
          href: `${siteUrl}/forgot-password`,
          label: "Reset password",
        }),
      };
  }
}
