import type { Metadata } from "next";
import { faqs } from "@/content/editorial";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "FAQ", description: "Answers about licences, payments, creators and accounts.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  const topics = [...new Set(faqs.map((f) => f.topic))];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageHeader title="Frequently asked questions" intro="Can't find it here? The help centre has longer guides, and support is a message away." />
      <section className="container-dl grid gap-12 py-12">
        {topics.map((t) => (
          <div key={t} className="grid gap-6 lg:grid-cols-[220px_1fr]">
            <h2 className="font-display text-2xl font-semibold capitalize">{t}</h2>
            <div className="divide-y divide-rule border-y border-rule">
              {faqs.filter((f) => f.topic === t).map((f) => (
                <details key={f.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {f.question}
                    <span aria-hidden className="text-xl text-graphite transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-prose text-ink-2">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
