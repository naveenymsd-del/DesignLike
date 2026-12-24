import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/features/support/contact-form";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: "Get help with purchases, licences, creator applications or anything else.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact" intro="Questions about a purchase, a licence or selling on DesignLike. We reply within two working days." />
      <section className="container-dl grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="flex flex-col gap-4 text-ink-2">
          <h2 className="font-display text-xl font-semibold text-ink">Before you write</h2>
          <p>Order questions go faster with your order reference from Purchases.</p>
          <p>Copyright concerns: follow the copyright and takedown policy so we have what we need.</p>
          <p>
            Prefer email? <a href={`mailto:${site.supportEmail}`} className="text-cobalt underline">{site.supportEmail}</a>
          </p>
        </aside>
      </section>
    </>
  );
}
