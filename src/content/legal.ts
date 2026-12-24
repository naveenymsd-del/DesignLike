/**
 * Policy pages. These are working drafts written for DesignLike's actual
 * behaviour (PayPal checkout in USD, moderated creator marketplace, private
 * downloads). Have them reviewed by a qualified lawyer before public launch.
 *
 * The DesignLike Pro subscription sections (terms, licence, refunds) are a
 * DRAFT written with placeholder prices (USD through PayPal, INR through
 * Razorpay with UPI AutoPay): the owner must review them, and confirm both
 * currencies' prices in src/config/plans.ts, before subscriptions go live.
 */
export interface LegalDoc {
  slug: string;
  title: string;
  summary: string;
  updated: string;
  body: string[];
}

const updated = "2026-12-24";

export const legalDocs: LegalDoc[] = [
  {
    slug: "terms",
    title: "Terms of service",
    summary: "The agreement between you and DesignLike when you browse, buy, download or sell.",
    updated,
    body: [
      "## Who we are",
      "DesignLike is an online library of design resources: interface components, backgrounds, website concepts, AI prompts and browser tools. These terms apply whenever you use designlike.app or any part of it.",
      "## Accounts",
      "You need an account to save resources, buy premium resources and sell as a creator. Keep your password private and tell us straight away if you think someone else has used your account. You must be old enough to enter a binding contract where you live. We may suspend accounts that break these terms, abuse the service or put other users at risk.",
      "## Using resources",
      "Each resource carries a licence shown on its page. Free resources use the DesignLike free licence and premium resources use the standard licence; the licence policy explains both. Buying a resource gives you a licence to use it, not ownership of the underlying work.",
      "## Purchases and prices",
      "Prices are shown in US dollars and checkout is processed by PayPal. Access unlocks once PayPal confirms the payment to us. We don't store your card details. Your bank or PayPal may charge currency conversion or international fees outside our control. Single purchases in Indian rupees are not offered at this time; DesignLike Pro can be paid in rupees (see below).",
      "## Subscriptions (DesignLike Pro): draft, owner to review",
      "DesignLike Pro is an optional subscription billed monthly or yearly, at the price shown on the pricing page when you subscribe, either in US dollars through PayPal or in Indian rupees through Razorpay (UPI AutoPay, cards or netbanking). Each currency has its own price set by us; we don't convert between them, and you pay in the currency you choose at checkout. While your subscription is active you can download and copy every premium resource in the library, including premium resources added during your subscription.",
      "Renewal: your subscription renews automatically at the end of each billing period, and PayPal or Razorpay charges the then-current price for your plan, until you cancel. With Razorpay you authorise a recurring mandate once (a UPI AutoPay mandate in your UPI app, such as PhonePe, Google Pay or Paytm, or a card or bank e-mandate); renewals are then charged to it automatically, and your bank or UPI app may notify you before each charge as Indian rules require. If we change the price of a plan we'll tell you by email at least 30 days before it applies to your next renewal, and you can cancel before then.",
      "Cancelling: cancel any time from Billing in your dashboard, from the automatic payments section of your PayPal account, or (for Razorpay) by revoking the AutoPay mandate in your UPI app or bank. Cancelling stops future charges. You keep Pro access until the end of the period you've already paid for, and then it ends. We don't charge cancellation fees.",
      "Failed payments: if PayPal or Razorpay can't take a renewal payment it will retry. If the payment still fails, the subscription is suspended (PayPal) or halted (Razorpay) and premium access pauses until it's reactivated or you subscribe again.",
      "Access only comes from payments PayPal or Razorpay confirms to us. Resources you bought individually stay yours whether or not you subscribe.",
      "## Creators",
      "If you sell on DesignLike you must own, or have the right to license, everything you submit. Submissions are reviewed before publication and we may decline or remove any resource. The creator guidelines and the creator agreement you accept when approved form part of these terms.",
      "## Acceptable use",
      "Don't scrape the library, share paid downloads publicly, try to bypass access controls, upload malware, or use DesignLike to infringe anyone's rights. Automated access is allowed only through features we provide for that purpose.",
      "## Our liability",
      "We work hard to make resources reliable, but they are provided as-is. Test them in your own project before shipping. To the extent the law allows, our total liability for any claim is limited to the amount you paid us in the twelve months before the claim. Nothing here limits rights you have under consumer law that can't be excluded.",
      "## Changes",
      "We may update these terms. If a change materially affects you we'll tell you by email or on the site before it takes effect. Continuing to use DesignLike after that means you accept the updated terms.",
      "## Contact",
      "Questions about these terms: use the contact page.",
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    summary: "What we collect, why, how long we keep it, and the choices you have.",
    updated,
    body: [
      "## What we collect",
      "Account details you give us (name, email, optional profile fields). Activity needed to run the service: saved resources, collections, purchases, downloads and support messages. Payment records we receive from PayPal: order and capture references, amount, currency and status. We don't receive or store your card number.",
      "## What we don't do",
      "We don't sell your personal data. We don't upload images you use in browser tools such as the ASCII studio: they're processed on your device.",
      "## Why we use it",
      "To provide your account and downloads, prevent fraud and abuse, process payments and refunds, pay creators, answer support requests, and send transactional emails. Newsletter emails go only to people who subscribe, and every issue has an unsubscribe link.",
      "## Service providers",
      "Supabase hosts our database, authentication and file storage. PayPal processes payments in US dollars, and Razorpay processes DesignLike Pro payments in Indian rupees (draft, owner to review). Our hosting provider serves the site. If email delivery is enabled, an email provider sends transactional messages. Each processes data only to provide its service to us.",
      "## Cookies",
      "We use essential cookies to keep you signed in. We don't use advertising cookies.",
      "## Retention",
      "We keep account data while your account is open. Order and payment records are kept as long as tax and accounting law requires. Server logs are kept for a short period for security.",
      "## Your choices",
      "You can update your profile in account settings, and ask us to export or delete your data through the contact page. Some records, such as completed orders, may need to be retained for legal reasons.",
    ],
  },
  {
    slug: "license",
    title: "License policy",
    summary: "What you can and can't do with free and premium resources, in plain language.",
    updated,
    body: [
      "## DesignLike free licence",
      "Use free resources in unlimited personal and commercial end products, and modify them as you like. Attribution is appreciated but not required. You may not resell, sublicense or redistribute a free resource, or a lightly modified copy of it, as a resource, template, library or kit.",
      "## DesignLike standard licence",
      "A purchase covers one end product, such as one website, one app or one campaign, for yourself or for one client. The end product may be commercial and may be sold to its end users. Buy again for each additional end product. You may not resell, sublicense or redistribute the resource itself, or include it in templates, themes or UI kits offered for sale or for free.",
      "## Extended licence",
      "An extended licence for unlimited end products is planned but not on sale yet.",
      "## AI prompts",
      "Prompts are licensed the same way as other resources. Output you generate from a prompt belongs to you, subject to the terms of the AI tool you used. Don't republish the prompt text itself.",
      "## Fonts and third-party code",
      "Where a resource depends on open-source packages or fonts, those keep their own licences, listed on the resource page.",
      "## DesignLike Pro (subscription): draft, owner to review",
      "Premium resources you download or copy while your subscription is active are licensed under the standard licence terms, except that you may use them in any number of end products while you're subscribed. End products you complete while subscribed stay licensed after your subscription ends. After it ends you may not use Pro resources in new end products unless you subscribe again or buy them individually. The no-resale and no-redistribution rules apply in full.",
      "## If a licence ends",
      "If a purchase is refunded or reversed, the licence for that purchase ends and you should stop using the resource in new work.",
    ],
  },
  {
    slug: "refunds",
    title: "Refund policy",
    summary: "When we refund digital purchases and how to ask.",
    updated,
    body: [
      "## Our approach",
      "Resources are digital and available immediately, so we don't offer change-of-mind refunds once you've downloaded or copied the source. We do refund when something is wrong.",
      "## We'll refund if",
      "The resource is broken or materially different from its description and we can't fix it within a reasonable time; you were charged twice for the same resource; or a payment was made without your authorisation. Ask within 14 days of purchase.",
      "## How to ask",
      "Open a refund request from Billing in your dashboard, or contact support with your order reference. Refunds go back through PayPal to your original payment method. PayPal decides how long the money takes to arrive.",
      "## After a refund",
      "Access to the resource is removed and the licence for that purchase ends.",
      "## Subscriptions (DesignLike Pro): draft, owner to review",
      "You can cancel any time and keep access until the end of the period you've paid for, so we don't refund the unused part of a monthly or yearly period after you cancel.",
      "We'll refund a subscription payment if you were charged after you cancelled, charged twice for the same period, or charged without your authorisation, or if premium access didn't work and we couldn't fix it. If you ask within 14 days of your first yearly payment and haven't downloaded or copied any premium resource, we'll refund it in full. Ask from Billing or through support with your PayPal or Razorpay subscription ID. Refunds of Razorpay payments go back to the UPI account, card or bank account you paid from.",
      "A refunded subscription payment ends Pro access for that period. Where the law where you live gives you further rights to cancel or get money back, those rights apply.",
    ],
  },
  {
    slug: "creator-guidelines",
    title: "Creator guidelines",
    summary: "What we accept, how review works, and how creators are paid.",
    updated,
    body: [
      "## What we're looking for",
      "Original, well-made resources with live previews where they make sense, clear documentation, and honest descriptions. Accessibility and reduced-motion support are expected for anything animated.",
      "## Ownership",
      "Submit only work you created or have the right to license. Declare any third-party code, fonts or images and their licences. Don't submit work derived from someone else's paid resource.",
      "## Review",
      "Every submission is reviewed by a person before it's published. We may ask for changes, decline a submission, or remove a published resource that no longer meets these guidelines.",
      "## Pricing and earnings",
      "You propose a price; we may suggest changes. The proposed split is 80% to the creator and 20% to DesignLike, calculated after payment-processor fees. The final terms are confirmed in your creator agreement before your first resource is published.",
      "## Payouts",
      "Payouts are reviewed and processed manually by our team once your payout method, country eligibility and identity have been verified. We don't promise automated PayPal payouts. Earnings from refunded or reversed orders are deducted.",
    ],
  },
  {
    slug: "copyright",
    title: "Copyright and takedown policy",
    summary: "How to report work that infringes your rights, and what we do about it.",
    updated,
    body: [
      "## Reporting infringement",
      "If you believe a resource on DesignLike infringes your copyright, send us: your contact details; a description of the original work and where it's published; the DesignLike page you're reporting; and a statement that you believe in good faith the use isn't authorised and that your notice is accurate. Use the report form or the contact page.",
      "## What happens next",
      "We review every notice. Where it's valid, we remove or disable the resource and tell the creator, who may respond with a counter-notice. Repeat infringers lose selling privileges.",
      "## External references",
      "Our inspiration library links to external sites and describes them in our own words. We never reproduce their designs as DesignLike work. If you'd like a reference to your site removed, contact us and we'll take it down.",
    ],
  },
];

export function getLegalDoc(slug: string) {
  return legalDocs.find((d) => d.slug === slug);
}
