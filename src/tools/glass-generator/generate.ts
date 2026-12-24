import { rgba } from "../_kit/color";

export interface GlassSettings {
  blur: number; // px
  saturation: number; // %
  tint: string; // #rrggbb
  tintAlpha: number; // 0-1
  borderAlpha: number; // 0-1
  radius: number; // px
  shadow: boolean;
}

export const DEFAULT_GLASS: GlassSettings = {
  blur: 16,
  saturation: 160,
  tint: "#ffffff",
  tintAlpha: 0.18,
  borderAlpha: 0.35,
  radius: 20,
  shadow: true,
};

export const GLASS_PRESETS: ReadonlyArray<{ name: string; value: GlassSettings }> = [
  { name: "Frosted", value: DEFAULT_GLASS },
  { name: "Clear", value: { blur: 6, saturation: 120, tint: "#ffffff", tintAlpha: 0.08, borderAlpha: 0.25, radius: 16, shadow: false } },
  { name: "Heavy frost", value: { blur: 32, saturation: 180, tint: "#ffffff", tintAlpha: 0.35, borderAlpha: 0.5, radius: 24, shadow: true } },
  { name: "Smoked", value: { blur: 20, saturation: 140, tint: "#0d0f1e", tintAlpha: 0.4, borderAlpha: 0.15, radius: 18, shadow: true } },
  { name: "Cobalt", value: { blur: 18, saturation: 200, tint: "#2433ff", tintAlpha: 0.2, borderAlpha: 0.3, radius: 28, shadow: true } },
];

/** Declarations shared by CSS output and the live preview. */
export function glassDeclarations(g: GlassSettings): Array<[string, string]> {
  const filter = `blur(${g.blur}px) saturate(${g.saturation}%)`;
  const decl: Array<[string, string]> = [
    ["background", rgba(g.tint, g.tintAlpha)],
    ["-webkit-backdrop-filter", filter],
    ["backdrop-filter", filter],
    ["border", `1px solid ${rgba("#ffffff", g.borderAlpha)}`],
    ["border-radius", `${g.radius}px`],
  ];
  if (g.shadow) decl.push(["box-shadow", "0 8px 32px rgba(0, 0, 0, 0.18)"]);
  return decl;
}

export function glassCss(g: GlassSettings): string {
  return `.glass {\n${glassDeclarations(g)
    .map(([p, v]) => `  ${p}: ${v};`)
    .join("\n")}\n}`;
}
