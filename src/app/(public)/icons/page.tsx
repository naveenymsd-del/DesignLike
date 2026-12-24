import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { IconBrowser } from "@/features/icons/icon-browser";
import { getFreeAccountGate } from "@/features/entitlements/check";
import { quireIcons } from "@/components/icons/registry";
import { animatedDefs } from "@/components/icons/animated";

export const metadata: Metadata = {
  title: "Quire icons",
  description: `Quire, DesignLike's original icon family: ${quireIcons.length} icons drawn on one 24 px grid, in outline and solid, with ${animatedDefs.length} animated. Free SVG, JSX and React components.`,
  alternates: { canonical: "/icons" },
};

const rules = [
  { k: "24 px grid", v: "2 px padding, live area 20 px" },
  { k: "1.5 stroke", v: "round caps, round joins" },
  { k: "Soft corners", v: "r 3 containers, r 2 parts, r 1 details" },
  { k: "Clearance", v: "lids, badges and handles float 1.5 off the body" },
];

export default function IconsPage() {
  return (
    <>
      <PageHeader
        title="Quire icons"
        intro={
          <p>
            {quireIcons.length} icons we drew ourselves on one grid, in outline and solid, and {animatedDefs.length} that move when you touch them. Pick one
            to copy its SVG or JSX, or take the whole set as a ZIP. Free for personal and commercial work.
          </p>
        }
        aside={
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm lg:w-[26rem]">
            {rules.map((r) => (
              <div key={r.k} className="flex flex-col gap-0.5 border-t border-rule-soft pt-2">
                <dt className="font-medium text-ink">{r.k}</dt>
                <dd className="text-graphite">{r.v}</dd>
              </div>
            ))}
          </dl>
        }
      />
      <section className="px-[var(--gutter)] pb-24 pt-2">
        <Suspense fallback={<IconBrowser exportGate="pending" />}>
          <IconBrowserWithAccess />
        </Suspense>
      </section>
    </>
  );
}

/**
 * Copy and download open once the visitor has a verified account (sign-in gate on).
 * The icon artwork itself renders for everyone, so this gate is about accounts,
 * not secrecy: the drawings ship to the browser to be displayed.
 */
async function IconBrowserWithAccess() {
  const gate = await getFreeAccountGate();
  return <IconBrowser exportGate={gate === "locked" ? "sign_in_required" : gate} />;
}
