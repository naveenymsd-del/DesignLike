import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/button";
import { MotionLab } from "@/features/motion-lab/motion-lab";
import { motionPacks } from "@/content/motion/packs";
import { motionPresets } from "@/content/motion/presets";

export const metadata: Metadata = {
  title: "Motion lab: spring animation presets",
  description: `${motionPresets.length} original motion presets in ${motionPacks.length} packs: entrances, exits, attention, text reveals, page transitions, list staggers, hover and press, and scroll-linked. Tune the spring, then copy CSS, WAAPI or a React hook.`,
  alternates: { canonical: "/animations" },
};

export default function AnimationsPage() {
  return (
    <>
      <PageHeader
        title="Motion lab"
        intro={
          <p>
            {motionPresets.length} original presets in {motionPacks.length} packs, each played on its own specimen. Hover a card to replay it, pick one to tune the spring, delay and
            stagger, then copy it as CSS keyframes, a Web Animations snippet or a React hook. Springs export as CSS <code className="font-mono text-[0.9em]">linear()</code> easings,
            so no library is needed.
          </p>
        }
        actions={
          <LinkButton href="/tools/spring-curve" variant="outline">
            Open the spring curve tool
          </LinkButton>
        }
      />
      <section className="px-[var(--gutter)] pb-24 pt-2">
        <MotionLab />
      </section>
    </>
  );
}
