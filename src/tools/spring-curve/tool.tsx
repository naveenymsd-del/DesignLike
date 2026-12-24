"use client";

import { IconPlay } from "@/components/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { springEasing } from "@/lib/motion/easing";
import { overshoot, springFromFeel, type SpringParams } from "@/lib/motion/spring";
import { SPRING_TOKENS, type SpringTokenName } from "@/lib/motion/tokens";
import { prefersReducedMotion } from "@/lib/motion/waapi";
import { SpringGraph } from "@/features/motion-lab/spring-graph";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { ControlGroup, Panel, PreviewFrame, Slider, ToolWorkspace } from "../_kit/kit";

type Spring = Required<SpringParams>;

export default function SpringCurveTool() {
  const [spring, setSpring] = useState<Spring>({ ...SPRING_TOKENS.bouncy.spring });
  const [feel, setFeel] = useState({ duration: 0.6, bounce: 0.3 });
  const puck = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const { easing, duration } = useMemo(() => springEasing(spring), [spring]);
  const over = useMemo(() => Math.round(overshoot(spring) * 1000) / 10, [spring]);

  const play = useCallback(() => {
    const reduce = prefersReducedMotion();
    const opts: KeyframeAnimationOptions = { duration: reduce ? 1 : duration, easing, fill: "both" };
    puck.current?.animate([{ transform: "translateX(0)" }, { transform: "translateX(calc(100cqw - 1.75rem))" }], opts);
    card.current?.animate([{ transform: "translateY(40px) scale(0.92)", opacity: 0 }, { transform: "none", opacity: 1 }], opts);
  }, [duration, easing]);

  useEffect(() => {
    const t = window.setTimeout(play, 200);
    return () => window.clearTimeout(t);
  }, [play]);

  const set = (k: keyof Spring, v: number) => setSpring((s) => ({ ...s, [k]: v }));
  const css = `/* Spring: stiffness ${spring.stiffness}, damping ${spring.damping}, mass ${spring.mass}${spring.velocity ? `, velocity ${spring.velocity}` : ""} */\n:root {\n  --spring-ease: ${easing};\n  --spring-duration: ${duration}ms;\n}\n\n.thing {\n  transition: transform var(--spring-duration) var(--spring-ease);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .thing { transition-duration: 1ms; }\n}`;
  const js = `const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;\nel.animate(\n  [{ transform: "translateY(40px)" }, { transform: "none" }],\n  { duration: reduce ? 1 : ${duration}, easing: "${easing}", fill: "both" },\n);`;

  return (
    <ToolWorkspace
      preview={
        <PreviewFrame label="Spring preview" className="flex flex-col bg-[#F1ECE4]">
          <div className="grid flex-1 gap-6 p-6 md:grid-cols-[1fr_200px] md:items-center">
            <div className="rounded-[10px] border border-[#E2DBCF] bg-white/70 p-2">
              <SpringGraph spring={spring} onChange={setSpring} accent="#1F6F6B" label="Spring curve, draggable" />
            </div>
            <div className="flex flex-col items-center gap-6">
              <div ref={card} className="grid h-28 w-36 place-items-center rounded-[14px] bg-[linear-gradient(160deg,#2C8A85,#1F6F6B_55%,#175955)] text-sm font-medium text-[#F4EFE6] shadow-[0_14px_30px_-14px_rgba(17,74,71,0.7),inset_0_1px_0_rgba(255,255,255,0.3)]">
                enters on the spring
              </div>
              <div className="w-full rounded-full bg-[#E2DBCF] p-1">
                <div className="[container-type:inline-size]">
                <div ref={puck} className="size-7 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFB199,#E8735A_60%,#B94E36)] shadow-[0_4px_10px_-4px_rgba(185,78,54,0.8)]" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DBCF] px-6 py-3 text-sm text-[#5B5244]">
            <span className="tabular-nums" aria-live="polite">
              settles in {duration} ms, {over > 0 ? `${over}% overshoot` : "no overshoot"}
            </span>
            <Button size="sm" variant="primary" onClick={play} icon={<IconPlay aria-hidden className="size-3.5" />}>
              Replay
            </Button>
          </div>
        </PreviewFrame>
      }
      controls={
        <>
          <Panel title="Physics">
            <ControlGroup>
              <Slider label="Stiffness" value={spring.stiffness} min={10} max={1000} step={5} onChange={(v) => set("stiffness", v)} hint="How hard the spring pulls toward the target." />
              <Slider label="Damping" value={spring.damping} min={1} max={100} step={0.5} onChange={(v) => set("damping", v)} hint="Friction. Lower values bounce more." />
              <Slider label="Mass" value={spring.mass} min={0.2} max={5} step={0.1} onChange={(v) => set("mass", v)} hint="Heavier objects are slower and carry more momentum." />
              <Slider label="Initial velocity" value={spring.velocity} min={-20} max={20} step={0.5} onChange={(v) => set("velocity", v)} hint="A flick toward the target (positive) or a pull back (negative)." />
            </ControlGroup>
          </Panel>
          <Panel title="By feel">
            <ControlGroup>
              <Slider label="Duration" unit="s" value={feel.duration} min={0.15} max={2} step={0.05} onChange={(v) => setFeel((f) => ({ ...f, duration: v }))} />
              <Slider label="Bounce" value={feel.bounce} min={0} max={0.8} step={0.05} onChange={(v) => setFeel((f) => ({ ...f, bounce: v }))} />
              <Button variant="outline" size="sm" onClick={() => setSpring(springFromFeel(feel.duration, feel.bounce, spring.mass))}>
                Apply duration and bounce
              </Button>
            </ControlGroup>
          </Panel>
          <Panel title="DesignLike tokens">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SPRING_TOKENS) as SpringTokenName[]).map((k) => {
                const on = (Object.keys(SPRING_TOKENS[k].spring) as Array<keyof Spring>).every((p) => SPRING_TOKENS[k].spring[p] === spring[p]);
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={on}
                    title={SPRING_TOKENS[k].use}
                    onClick={() => setSpring({ ...SPRING_TOKENS[k].spring })}
                    className={cn("h-9 rounded-full border px-3.5 text-sm", on ? "border-cobalt bg-cobalt-wash text-cobalt-ink" : "border-rule bg-sheet text-ink-2 hover:border-ink")}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-graphite">
              See them at work on 48 presets in the{" "}
              <Link href="/animations" className="text-cobalt underline-offset-4 hover:underline">
                motion lab
              </Link>
              .
            </p>
          </Panel>
        </>
      }
      output={
        <Panel title="Export" actions={<><CopyButton text={easing} label="Copy linear()" copiedMessage="Easing copied" /><CopyButton text={css} label="Copy CSS" copiedMessage="CSS copied" /><CopyButton text={js} label="Copy JS" copiedMessage="JavaScript copied" /></>}>
          <pre className="max-h-72 overflow-auto rounded-[10px] bg-[#16161A] p-4 font-mono text-[0.78rem] leading-relaxed text-[#E9E7E1]">
            <code>{css}</code>
          </pre>
        </Panel>
      }
    />
  );
}
