import { IconDownload, IconFlag, IconLock, IconShieldCheck } from "@/components/icons";
import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { RESOURCE_TYPE_LABELS, type ControlDef, type LibraryEntry, type Resource } from "@/types/catalog";
import { catalog } from "@/content/catalog";
import { getPrompt, renderPrompt } from "@/content/prompts";
import { getLibraryEntry } from "@/library";
import { posterSpecFor } from "@/library/poster-palette";
import { TierChip } from "@/components/ui/badge";
import { getRelated, getResource } from "@/features/catalog/queries";
import { getAccess as getAccessUncached, type Access } from "@/features/entitlements/check";
import { isSubscriptionConfigured } from "@/lib/env.server";
import { ResourcePreview, defaultValues } from "@/components/resource/resource-preview";
import { ResourceGrid } from "@/components/resource/resource-card";
import { Playground } from "@/features/playground/playground";
import { PromptPanel } from "@/features/prompts/prompt-panel";
import { Reviews } from "@/features/reviews/reviews";
import { SaveButton } from "@/features/collections/save-button";
import { AddToCollection } from "@/features/collections/add-to-collection";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonClass } from "@/components/ui/button";
import { licenses } from "@/content/licenses";
import { formatDate, formatPrice } from "@/lib/utils";
import { shareImage, site } from "@/config/site";
import { recordView } from "@/features/catalog/record-view";
import { FontSection } from "@/features/fonts/font-section";
import { getFontFamily, usageCss } from "@/content/fonts";
import { needsAccountForFree } from "@/features/subscriptions/logic";
import { SignInGate } from "@/features/entitlements/sign-in-gate";
import { recordCopyAction } from "@/features/entitlements/actions";

/** Same entitlement check, deduplicated within one request (several sections ask for it). */
const getAccess = cache((resource: Resource) => getAccessUncached(resource));

export async function generateStaticParams() {
  return catalog.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = await getResource(slug);
  if (!r) return { title: "Resource not found", robots: { index: false } };
  const title = `${r.title} — ${RESOURCE_TYPE_LABELS[r.type]}`;
  return {
    title,
    description: r.summary,
    alternates: { canonical: `/resources/${r.slug}` },
    openGraph: { title, description: r.summary, url: `/resources/${r.slug}`, type: "article", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description: r.summary, images: [shareImage] },
  };
}

/** One-line stage hint per kind of piece: what to do with it. */
const HINTS: Record<LibraryEntry["group"], string> = {
  typography: "Hover the type",
  background: "Move your pointer across the field",
  interactive: "Move your pointer over it, then click",
  effect: "Hover the piece",
  transition: "Hover or click to run the transition",
  button: "Hover the button, then press it",
  card: "Move your pointer over the card",
  hover: "Hover the piece",
  cursor: "Move your pointer around the stage",
  "three-d": "Move your pointer over the piece",
  hero: "Move your pointer over the hero",
  section: "Hover the section",
  dashboard: "Hover the panels",
  website: "Scroll the page inside the stage, hover photos and buttons",
};

const h2Class = "scroll-mt-24 text-[1.75rem] font-semibold lowercase leading-[1.05] tracking-[-0.04em]";

/**
 * The route shell renders immediately; everything that depends on `params` streams in from
 * inside <Suspense>, so navigation stays instant (and the dev "params outside Suspense" warning
 * is gone). Entitlement checks are unchanged and still run per request below.
 */
export default function ResourcePage({ params }: PageProps<"/resources/[slug]">) {
  return (
    <Suspense fallback={<ResourceSkeleton />}>
      <ResourceView params={params} />
    </Suspense>
  );
}

function ResourceSkeleton() {
  return (
    <div className="px-[var(--gutter)] pb-20 pt-8" aria-busy="true" aria-label="Loading resource">
      <div className="skeleton h-4 w-40 rounded-full" />
      <div className="skeleton mt-8 h-16 w-full max-w-2xl rounded-[12px]" />
      <div className="skeleton mt-4 h-5 w-full max-w-xl rounded-full" />
      <div className="studio-sweep mt-10 aspect-[16/9] w-full rounded-[20px] lg:aspect-[21/9]" />
    </div>
  );
}

async function ResourceView({ params }: { params: PageProps<"/resources/[slug]">["params"] }) {
  const { slug } = await params;
  const resource = await getResource(slug);
  if (!resource) notFound();

  const entry = resource.libraryKey ? getLibraryEntry(resource.libraryKey) : undefined;
  const prompt = resource.promptSlug ? getPrompt(resource.promptSlug) : undefined;
  const related = await getRelated(resource, 4);
  const paragraphs = resource.description.split(/\n\s*\n/).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: resource.title,
    description: resource.summary,
    category: RESOURCE_TYPE_LABELS[resource.type],
    brand: { "@type": "Brand", name: site.name },
    url: `${site.url}/resources/${resource.slug}`,
    offers: {
      "@type": "Offer",
      price: resource.tier === "free" ? "0" : ((resource.price?.amountMinor ?? 0) / 100).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
  const npm = entry?.dependencies.length ? `npm install ${entry.dependencies.map((d) => `${d.name}@${d.version}`).join(" ")}` : "";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="px-[var(--gutter)] pb-24 pt-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-[0.875rem] text-graphite">
            <li>
              <Link href="/explore" className="rounded-sm transition-colors hover:text-ink">
                library
              </Link>
            </li>
            <li aria-hidden className="text-rule">/</li>
            <li className="text-ink-2">{RESOURCE_TYPE_LABELS[resource.type].toLowerCase()}</li>
          </ol>
        </nav>

        <header className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.05em]">{resource.title}</h1>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-[1.55] text-graphite">
              {resource.summary}
              {resource.sample && <span className="text-ink-2"> A DesignLike studio original.</span>}
            </p>
          </div>
          <Suspense fallback={<div className="skeleton h-10 w-64 rounded-full" />}>
            <ActionBar resource={resource} hasCode={Boolean(entry)} />
          </Suspense>
        </header>

        <section aria-labelledby="preview" className="mt-10">
          <h2 id="preview" className="sr-only scroll-mt-24">
            {entry ? "Live playground" : "Preview"}
          </h2>
          {entry ? (
            <Suspense fallback={<StaticHero resource={resource} />}>
              <PlaygroundSection resource={resource} />
            </Suspense>
          ) : (
            <StaticHero resource={resource} />
          )}
        </section>

        {resource.type === "font" && (
          <FontSection
            slug={resource.slug}
            usage={
              <Suspense fallback={<div className="skeleton h-40 rounded-panel" />}>
                <FontUsage resource={resource} />
              </Suspense>
            }
          />
        )}

        <div className="mt-20 grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <div className="flex min-w-0 max-w-3xl flex-col gap-16">
            <section aria-labelledby="overview" className="flex flex-col gap-4">
              <h2 id="overview" className={h2Class}>
                description
              </h2>
              <div className="prose-dl text-[1.0625rem]">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {resource.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Tags">
                  {resource.tags.map((t) => (
                    <li key={t}>
                      <Link href={`/explore?q=${encodeURIComponent(t)}`} className="inline-block rounded-full bg-sheet-2 px-3 py-1 text-sm lowercase text-ink-2 hover:bg-rule hover:text-ink">
                        {t}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {resource.files.length > 0 && (
              <section aria-labelledby="included" className="flex flex-col gap-4">
                <h2 id="included" className={h2Class}>
                  what&apos;s included
                </h2>
                <ul className="divide-y divide-rule border-y border-rule">
                  {resource.files.map((f) => (
                    <li key={f.name} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                      <span className="break-all text-ink">{f.name}</span>
                      <span className="text-sm text-graphite">{f.description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {prompt && (
              <section aria-labelledby="prompt" className="flex flex-col gap-4">
                <div>
                  <h2 id="prompt" className={h2Class}>
                    the prompt
                  </h2>
                  <p className="mt-2 max-w-2xl text-graphite">
                    Written for {prompt.targetTools.join(", ")}. {prompt.instructions}
                  </p>
                </div>
                <Suspense fallback={<div className="skeleton h-64" />}>
                  <PromptSection resource={resource} />
                </Suspense>
                <p className="text-sm text-graphite">Expected output: {prompt.expectedOutput}</p>
              </section>
            )}

            {entry && (
              <section aria-labelledby="install" className="flex flex-col gap-4">
                <h2 id="install" className={h2Class}>
                  install and use
                </h2>
                {npm && (
                  <>
                    <ul className="flex flex-col gap-1 text-sm text-ink-2">
                      {entry.dependencies.map((d) => (
                        <li key={d.name}>
                          <code className="font-mono text-ink">{d.name}</code> {d.why}
                        </li>
                      ))}
                    </ul>
                    <CodeBlock code={npm} lang="bash" filename="Terminal" copyLabel="Copy command" />
                  </>
                )}
                <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-ink-2">
                  {entry.install.length ? entry.install.map((s) => <li key={s}>{s}</li>) : <li>No dependencies beyond React. Copy the file into your project and import it.</li>}
                </ol>
                <Suspense fallback={<div className="skeleton h-32 rounded-panel" />}>
                  <UsageSection resource={resource} usage={entry.usage} />
                </Suspense>
              </section>
            )}

            {entry && (
              <section aria-labelledby="props" className="flex flex-col gap-4">
                <h2 id="props" className={h2Class}>
                  controls
                </h2>
                <p className="-mt-2 text-graphite">Every setting in the playground is a prop. Defaults match the preview you first see.</p>
                <PropsTable entry={entry} />
              </section>
            )}

            {entry && (
              <section aria-labelledby="a11y" className="grid gap-8 md:grid-cols-2">
                <div>
                  <h2 id="a11y" className="mb-2 text-lg font-semibold lowercase tracking-[-0.02em]">
                    accessibility
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-2">{entry.accessibility}</p>
                </div>
                <div>
                  <h2 className="mb-2 text-lg font-semibold lowercase tracking-[-0.02em]">browser support and performance</h2>
                  <p className="text-sm leading-relaxed text-ink-2">{entry.browserNotes}</p>
                </div>
              </section>
            )}

            <section aria-labelledby="reviews" className="flex flex-col gap-4">
              <h2 id="reviews" className={h2Class}>
                reviews
              </h2>
              <Suspense fallback={<div className="skeleton h-24" />}>
                <ReviewsSection resource={resource} />
              </Suspense>
            </section>
          </div>

          <aside id="licence" className="scroll-mt-24 lg:sticky lg:top-20 lg:self-start">
            <Suspense fallback={<div className="skeleton h-80 rounded-panel" />}>
              <PurchasePanel resource={resource} />
            </Suspense>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="border-t border-rule pb-28 pt-16">
          <h2 id="related-h" className="px-[var(--gutter)] pb-8 text-[clamp(1.875rem,3.2vw,2.75rem)] font-semibold lowercase leading-[1] tracking-[-0.045em]">
            pairs well with
          </h2>
          <div className="px-3">
            <ResourceGrid resources={related} />
          </div>
        </section>
      )}
    </>
  );
}

function controlType(c: ControlDef) {
  switch (c.type) {
    case "range":
      return "number";
    case "color":
      return "string (hex colour)";
    case "select":
      return c.options.map((o) => `"${o.value}"`).join(" | ");
    case "text":
      return "string";
    case "toggle":
      return "boolean";
  }
}

function controlRange(c: ControlDef) {
  switch (c.type) {
    case "range":
      return `${c.min} to ${c.max}${c.unit ?? ""}, step ${c.step}`;
    case "text":
      return `Up to ${c.maxLength ?? 120} characters`;
    case "select":
      return c.options.map((o) => o.label).join(", ");
    default:
      return "";
  }
}

function PropsTable({ entry }: { entry: LibraryEntry }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <caption className="sr-only">Controls for {entry.name}</caption>
        <thead className="border-b border-rule text-graphite">
          <tr>
            <th scope="col" className="py-2.5 pr-4 font-normal">
              prop
            </th>
            <th scope="col" className="py-2.5 pr-4 font-normal">
              type
            </th>
            <th scope="col" className="py-2.5 pr-4 font-normal">
              default
            </th>
            <th scope="col" className="py-2.5 font-normal">
              description
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {entry.controls.map((c) => (
            <tr key={c.name} className="align-top">
              <th scope="row" className="whitespace-nowrap py-3 pr-4">
                <code className="font-mono text-[0.8rem] font-normal text-cobalt">{c.name}</code>
              </th>
              <td className="max-w-[16rem] py-3 pr-4">
                <code className="font-mono text-[0.78rem] text-ink-2">{controlType(c)}</code>
              </td>
              <td className="whitespace-nowrap py-3 pr-4">
                <span className="inline-flex items-center gap-2">
                  {c.type === "color" && <span aria-hidden className="size-3.5 rounded-full ring-1 ring-rule" style={{ background: String(c.default) }} />}
                  <code className="font-mono text-[0.78rem] text-ink">{JSON.stringify(c.default)}</code>
                </span>
              </td>
              <td className="py-3 text-ink-2">
                {c.label}
                {controlRange(c) && <span className="block text-xs text-graphite">{controlRange(c)}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StaticHero({ resource }: { resource: Resource }) {
  return (
    <div className="studio-sweep rounded-[20px] p-3 sm:p-5 lg:p-8">
      <div className="overflow-hidden rounded-[10px] shadow-[0_40px_80px_-40px_rgb(22_22_26/0.45),0_0_0_1px_rgb(22_22_26/0.05)]">
        <ResourcePreview resource={resource} mode="stage" className="aspect-[16/9]" />
      </div>
    </div>
  );
}

/** Pills beside the title: the main action for this resource, save, and price or buy. Request-time. */
async function ActionBar({ resource, hasCode }: { resource: Resource; hasCode: boolean }) {
  const access = await getAccess(resource);
  const prompt = resource.promptSlug ? getPrompt(resource.promptSlug) : undefined;
  const free = resource.tier === "free";
  const back = `/resources/${resource.slug}`;
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      {access.entitled && prompt && !hasCode && (
        <CopyButton
          text={renderPrompt(prompt)}
          label="copy prompt"
          variant="outline"
          size="md"
          copiedMessage={`${resource.title} copied`}
          onCopied={recordCopyAction.bind(null, resource.slug, "copy_prompt")}
        />
      )}
      {access.entitled && hasCode && (
        <a href="#preview" className={buttonClass("outline")}>
          get code
        </a>
      )}
      <SaveButton slug={resource.slug} title={resource.title} variant="full" />
      {access.entitled ? (
        <a href="#licence" className={buttonClass("primary")}>
          <IconDownload aria-hidden className="size-4" /> {free ? "free download" : "your downloads"}
        </a>
      ) : access.reason === "sign_in_required" ? (
        <Link href={`/sign-in?next=${encodeURIComponent(back)}`} className={buttonClass("primary")}>
          sign in to get it free
        </Link>
      ) : access.reason === "verify_email" ? (
        <Link href={`/sign-in?method=link&next=${encodeURIComponent(back)}`} className={buttonClass("primary")}>
          confirm your email
        </Link>
      ) : free ? null : (
        <Link href={`/checkout/${resource.slug}`} className={buttonClass("primary")}>
          buy for <span className="tabular">{formatPrice(resource.price)}</span>
        </Link>
      )}
    </div>
  );
}

async function PlaygroundSection({ resource }: { resource: Resource }) {
  const entry = getLibraryEntry(resource.libraryKey!)!;
  const access = await getAccess(resource);
  // Only signed-in views are recorded; a signed-in render is already request-time, so after() is safe here.
  const viewer = access.user?.id;
  if (viewer) after(() => recordView(viewer, resource.slug));
  const defaults = defaultValues(entry.key);
  const install = [
    ...(entry.dependencies.length ? [`npm install ${entry.dependencies.map((d) => `${d.name}@${d.version}`).join(" ")}`] : []),
    ...entry.install,
  ].join("\n");
  return (
    <Playground
      slug={resource.slug}
      title={resource.title}
      libraryKey={entry.key}
      controls={entry.controls}
      defaults={defaults}
      initialCode={access.entitled ? entry.generate(defaults) : null}
      install={install}
      poster={posterSpecFor(entry)}
      hint={HINTS[entry.group]}
      locked={!access.entitled}
      accountGate={needsAccountForFree(access.reason) ? access.reason : undefined}
      buyHref={`/checkout/${resource.slug}`}
    />
  );
}

async function PromptSection({ resource }: { resource: Resource }) {
  const prompt = getPrompt(resource.promptSlug!)!;
  const access = await getAccess(resource);
  if (access.entitled) return <PromptPanel title={prompt.title} slug={prompt.slug} sections={prompt.sections} resourceSlug={resource.slug} />;
  // Free piece behind the sign-in gate: no prompt text at all, not even a teaser.
  if (needsAccountForFree(access.reason)) return <SignInGate reason={access.reason} next={`/resources/${resource.slug}`} what="the prompt" />;
  if (resource.tier === "free") return <p className="text-sm text-graphite">This account can&apos;t open resources right now.</p>;
  const teaser = prompt.sections.slice(0, 2);
  return (
    <div className="flex flex-col gap-4">
      <PromptTeaser sections={teaser} total={prompt.sections.length} />
      <Link href={`/checkout/${resource.slug}`} className={buttonClass("primary", "md", "self-start")}>
        <IconLock aria-hidden className="size-4" /> Buy to unlock the full prompt
      </Link>
    </div>
  );
}

function PromptTeaser({ sections, total }: { sections: { heading: string; body: string }[]; total: number }) {
  return (
    <div className="relative overflow-hidden rounded-panel border border-rule bg-sheet">
      <ol className="divide-y divide-rule-soft">
        {sections.map((s) => (
          <li key={s.heading} className="grid gap-3 px-5 py-5 md:grid-cols-[180px_1fr]">
            <h3 className="font-display text-base font-semibold">{s.heading}</h3>
            <p className="whitespace-pre-line font-mono text-[0.8rem] leading-relaxed text-ink-2">{s.body.trim()}</p>
          </li>
        ))}
      </ol>
      <p className="border-t border-rule-soft bg-sheet-2 px-5 py-3 text-sm text-graphite">
        Showing {sections.length} of {total} sections.
      </p>
    </div>
  );
}

/** The usage snippet, only for visitors who may copy the code. */
async function UsageSection({ resource, usage }: { resource: Resource; usage: string }) {
  const access = await getAccess(resource);
  if (access.entitled) return <CodeBlock code={usage} lang="tsx" filename="Usage" copyLabel="Copy usage" />;
  if (needsAccountForFree(access.reason)) return <SignInGate reason={access.reason} next={`/resources/${resource.slug}`} what="the usage code" />;
  return <p className="text-sm text-graphite">The usage example unlocks with the code.</p>;
}

/** The @font-face snippet for a font resource, only for visitors who may copy it. */
async function FontUsage({ resource }: { resource: Resource }) {
  const f = getFontFamily(resource.slug);
  if (!f) return null;
  const access = await getAccess(resource);
  if (access.entitled) return <CodeBlock code={usageCss(f)} lang="css" filename={`${f.slug}.css`} copyLabel="Copy CSS" />;
  if (needsAccountForFree(access.reason)) return <SignInGate reason={access.reason} next={`/resources/${resource.slug}`} what="the CSS and the ZIP" />;
  return <p className="text-sm text-graphite">The CSS unlocks with the font.</p>;
}

async function ReviewsSection({ resource }: { resource: Resource }) {
  const access = await getAccess(resource);
  return <Reviews slug={resource.slug} access={access} />;
}


async function PurchasePanel({ resource }: { resource: Resource }) {
  const access: Access = await getAccess(resource);
  const license = licenses[resource.license];
  const owned = resource.tier === "premium" && access.entitled;

  return (
    <div className="flex flex-col gap-6 rounded-[20px] border border-rule bg-mat p-7 shadow-[0_1px_2px_rgb(22_22_26/0.04),0_24px_48px_-32px_rgb(22_22_26/0.18)]">
      <div className="flex flex-col gap-2">
        <TierChip premium={resource.tier === "premium"} className="self-start" />
        <div className="flex items-baseline justify-between gap-3">
          <p className="tabular font-display text-[2.75rem] font-semibold leading-none tracking-[-0.05em]">{resource.tier === "free" ? "Free" : formatPrice(resource.price)}</p>
          <p className="text-[0.8125rem] text-graphite">{resource.tier === "premium" ? "USD, one-time" : "commercial use included"}</p>
        </div>
      </div>

      {owned && (
        <p className="flex items-center gap-2 rounded-full bg-success-wash px-3 py-1.5 text-sm font-medium text-success">
          <IconShieldCheck aria-hidden className="size-4" /> {access.reason === "purchased" ? "You own this resource" : access.reason === "subscription" ? "Included with DesignLike Pro" : "Full access"}
        </p>
      )}

      {access.entitled ? (
        <ul className="flex flex-col gap-2">
          {resource.files.map((f) => (
            <li key={f.name}>
              <a
                href={`/api/resources/${resource.slug}/download?file=${encodeURIComponent(f.name)}`}
                className={buttonClass("primary", "md", "h-auto min-h-12 w-full justify-start whitespace-normal rounded-[16px] py-3 text-left")}
                download
              >
                <IconDownload aria-hidden className="size-4 shrink-0" />
                <span className="flex min-w-0 flex-col">
                  <span className="break-all">{f.name}</span>
                  <span className="text-xs font-normal opacity-75">{f.description}</span>
                </span>
              </a>
            </li>
          ))}
          {resource.files.length === 0 && <li className="text-sm text-graphite">Everything for this resource is on this page.</li>}
        </ul>
      ) : needsAccountForFree(access.reason) ? (
        <SignInGate reason={access.reason} next={`/resources/${resource.slug}`} what={resource.files.length > 0 ? "the files" : "the code"} className="p-5" />
      ) : resource.tier === "free" ? (
        <p className="text-sm text-graphite">This account can&apos;t download resources right now. Contact support if you think that&apos;s a mistake.</p>
      ) : (
        <div className="flex flex-col gap-3">
          <Link href={`/checkout/${resource.slug}`} className={buttonClass("primary", "lg", "w-full")}>
            <IconLock aria-hidden className="size-4" /> buy with PayPal
          </Link>
          <p className="text-xs leading-relaxed text-graphite">
            Checkout runs on PayPal in USD. Your download unlocks as soon as PayPal confirms the payment.
          </p>
          {isSubscriptionConfigured() && (
            <p className="text-sm text-ink-2">
              Or unlock every premium piece with{" "}
              <Link href="/pricing" className="font-medium text-cobalt underline-offset-4 hover:underline">
                DesignLike Pro
              </Link>
              .
            </p>
          )}
        </div>
      )}

      {access.user && <CollectionPicker userId={access.user.id} slug={resource.slug} />}

      <div className="flex flex-col gap-3 border-t border-rule pt-5">
        <h2 className="font-sans text-[0.8125rem] font-medium lowercase tracking-normal text-ink">licence and details</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-[0.875rem]">
          <dt className="text-graphite">licence</dt>
          <dd>
            <Link href="/legal/license" className="text-ink underline-offset-4 hover:text-cobalt hover:underline">
              {license.name}
            </Link>
          </dd>
          <dt className="text-graphite">creator</dt>
          <dd>
            <Link href={`/creators/${resource.creator.slug}`} className="text-ink underline-offset-4 hover:text-cobalt hover:underline">
              {resource.creator.name}
            </Link>
          </dd>
          <dt className="text-graphite">updated</dt>
          <dd>{formatDate(resource.updatedAt)}</dd>
          {resource.tech.length > 0 && (
            <>
              <dt className="text-graphite">built with</dt>
              <dd>{resource.tech.join(", ")}</dd>
            </>
          )}
        </dl>
        <p className="text-xs leading-relaxed text-graphite">{license.short}</p>
      </div>

      <Link href={`/report?resource=${resource.slug}`} className="inline-flex items-center gap-1.5 self-start text-sm text-graphite hover:text-ink">
        <IconFlag aria-hidden className="size-3.5" /> report this resource
      </Link>
    </div>
  );
}

/** The signed-in user's collections, read through RLS. */
async function CollectionPicker({ userId, slug }: { userId: string; slug: string }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("collections").select("id, name").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
  if (!data || data.length === 0) {
    return (
      <p className="text-sm text-graphite">
        Group resources for a project in{" "}
        <Link href="/dashboard/collections" className="font-medium text-cobalt underline-offset-4 hover:underline">
          a collection
        </Link>
        .
      </p>
    );
  }
  return <AddToCollection slug={slug} collections={data} />;
}
