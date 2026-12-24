import type { PromptSection } from "@/types/catalog";
import {
  aiToolOptions,
  animationOptions,
  deviceOptions,
  frameworkOptions,
  industryOptions,
  layoutOptions,
  themeOptions,
  typographyOptions,
  visualStyleOptions,
  websiteTypeOptions,
  type BuilderOption,
  type Palette,
} from "./options";
import { sectionTemplates } from "./templates";

export interface PromptBuilderOptions {
  industry: string;
  websiteType: string;
  visualStyle: string;
  theme: string;
  layout: string;
  typography: string;
  animation: string;
  framework: string;
  aiTool: string;
  device: string;
}

export type PromptBuilderOptionKey = keyof PromptBuilderOptions;

export const defaultPromptBuilderOptions: PromptBuilderOptions = {
  industry: "creative-studio",
  websiteType: "marketing-site",
  visualStyle: "editorial",
  theme: "light",
  layout: "asymmetric-grid",
  typography: "grotesk-display",
  animation: "subtle",
  framework: "nextjs",
  aiTool: "claude-code",
  device: "balanced",
};

/** Control metadata for each option group, in display order. */
export const optionGroups: { key: PromptBuilderOptionKey; label: string; options: BuilderOption[] }[] = [
  { key: "industry", label: "Industry", options: industryOptions },
  { key: "websiteType", label: "Website type", options: websiteTypeOptions },
  { key: "visualStyle", label: "Visual style", options: visualStyleOptions },
  { key: "theme", label: "Theme", options: themeOptions },
  { key: "layout", label: "Layout", options: layoutOptions },
  { key: "typography", label: "Typography direction", options: typographyOptions },
  { key: "animation", label: "Animation intensity", options: animationOptions },
  { key: "framework", label: "Framework", options: frameworkOptions },
  { key: "aiTool", label: "AI tool", options: aiToolOptions },
  { key: "device", label: "Device priority", options: deviceOptions },
];

/** Falls back to the first option when a value is unknown, so composePrompt never throws. */
function pick<T extends BuilderOption>(list: T[], value: string): T {
  return list.find((o) => o.value === value) ?? list[0];
}

function paletteLines(name: string, p: Palette): string {
  return [
    `${name}:`,
    `- --color-bg: ${p.background}`,
    `- --color-surface: ${p.surface}`,
    `- --color-text: ${p.text}`,
    `- --color-muted: ${p.muted}`,
    `- --color-rule: ${p.rule}`,
    `- --color-accent: ${p.accent} (text on accent: ${p.accentText})`,
    `- --color-secondary: ${p.secondary}`,
  ].join("\n");
}

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function fill(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, name: string) => tokens[name] ?? match);
}

/**
 * Deterministically assemble a build prompt from the selected options.
 * Pure: same options in, same title and sections out.
 */
export function composePrompt(options: PromptBuilderOptions): { title: string; sections: PromptSection[] } {
  const industry = pick(industryOptions, options.industry);
  const type = pick(websiteTypeOptions, options.websiteType);
  const style = pick(visualStyleOptions, options.visualStyle);
  const theme = pick(themeOptions, options.theme);
  const layout = pick(layoutOptions, options.layout);
  const typography = pick(typographyOptions, options.typography);
  const animation = pick(animationOptions, options.animation);
  const framework = pick(frameworkOptions, options.framework);
  const ai = pick(aiToolOptions, options.aiTool);
  const device = pick(deviceOptions, options.device);

  const paletteBlock =
    theme.value === "light"
      ? paletteLines("Light theme", style.light)
      : theme.value === "dark"
        ? paletteLines("Dark theme", style.dark)
        : `${paletteLines("Light theme", style.light)}\n\n${paletteLines("Dark theme", style.dark)}`;

  const tokens: Record<string, string> = {
    aiRole: ai.role,
    aiWorkflow: ai.workflow,
    websiteTypeLower: lowerFirst(type.label),
    industrySubject: industry.subject,
    primaryAction: type.primaryAction,
    styleLower: lowerFirst(style.label),
    audience: industry.audience,
    copyDirection: industry.copyDirection,
    trustSignals: industry.trustSignals,
    styleDirection: style.direction,
    radius: style.radius,
    themeInstruction: theme.instruction,
    layoutStructure: layout.structure,
    pages: type.pages,
    components: type.components,
    typeFamilies: typography.families,
    typeScale: typography.scale,
    typeDetails: typography.details,
    paletteBlock,
    interaction: animation.interaction,
    animationLabel: animation.label,
    animationSequence: animation.sequence,
    deviceLabel: device.label,
    responsive: device.responsive,
    stack: framework.stack,
    constraints: framework.constraints,
    frameworkDeliverables: framework.deliverables,
  };

  const sections = sectionTemplates.map((t) => ({ heading: t.heading, body: fill(t.body, tokens) }));
  const title = `${type.label} for ${industry.subject}: ${lowerFirst(style.label)} build brief (${framework.label}, ${ai.label})`;

  return { title, sections };
}

/**
 * Plain-text form of a composed prompt. Matches renderPrompt in @/content/prompts
 * (verified by tests) without pulling the whole prompt catalogue into the client bundle.
 */
export function renderComposedPrompt(p: { title: string; sections: PromptSection[] }): string {
  return [`# ${p.title}`, ...p.sections.map((s) => `## ${s.heading}\n\n${s.body.trim()}`)].join("\n\n") + "\n";
}
