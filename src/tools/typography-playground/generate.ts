export type FontId = "bricolage" | "plex" | "jetbrains" | "serif" | "georgia" | "system" | "mono";
export type TextCase = "none" | "uppercase" | "lowercase" | "capitalize";
export type Align = "left" | "center" | "right";
export type Effect = "none" | "outline" | "shadow" | "gradient";

export interface FontOption {
  id: FontId;
  label: string;
  /** Stack used inside DesignLike (loaded via next/font). */
  stack: string;
  /** Family name to use in your own project. */
  family: string;
  loadedHere: boolean;
}

export const FONTS: ReadonlyArray<FontOption> = [
  { id: "bricolage", label: "Bricolage Grotesque", stack: "var(--font-bricolage), system-ui, sans-serif", family: '"Bricolage Grotesque", system-ui, sans-serif', loadedHere: true },
  { id: "plex", label: "IBM Plex Sans", stack: "var(--font-plex), system-ui, sans-serif", family: '"IBM Plex Sans", system-ui, sans-serif', loadedHere: true },
  { id: "jetbrains", label: "JetBrains Mono", stack: "var(--font-jetbrains), ui-monospace, monospace", family: '"JetBrains Mono", ui-monospace, monospace', loadedHere: true },
  { id: "serif", label: "System serif", stack: "ui-serif, serif", family: "ui-serif, serif", loadedHere: false },
  { id: "georgia", label: "Georgia", stack: 'Georgia, "Times New Roman", serif', family: 'Georgia, "Times New Roman", serif', loadedHere: false },
  { id: "system", label: "System UI", stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', loadedHere: false },
  { id: "mono", label: "System monospace", stack: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace', family: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace', loadedHere: false },
];

export interface TypeSettings {
  font: FontId;
  size: number; // px
  weight: number; // 100-900
  tracking: number; // em
  lineHeight: number; // unitless
  textCase: TextCase;
  align: Align;
  color: string;
  effect: Effect;
  accent: string; // second colour for outline/shadow/gradient
}

export const DEFAULT_TYPE: TypeSettings = {
  font: "bricolage",
  size: 72,
  weight: 700,
  tracking: -0.02,
  lineHeight: 1.05,
  textCase: "none",
  align: "left",
  color: "#141620",
  effect: "none",
  accent: "#2433ff",
};

export function getFont(id: FontId): FontOption {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

const num = (n: number) => String(Math.round(n * 1000) / 1000);

/** CSS declarations as [property, value] pairs. `forPreview` uses the loaded CSS variables. */
export function typeDeclarations(t: TypeSettings, forPreview = false): Array<[string, string]> {
  const font = getFont(t.font);
  const decl: Array<[string, string]> = [
    ["font-family", forPreview ? font.stack : font.family],
    ["font-size", `${num(t.size)}px`],
    ["font-weight", String(t.weight)],
    ["letter-spacing", t.tracking === 0 ? "0" : `${num(t.tracking)}em`],
    ["line-height", num(t.lineHeight)],
    ["text-align", t.align],
  ];
  if (t.textCase !== "none") decl.push(["text-transform", t.textCase]);
  switch (t.effect) {
    case "none":
      decl.push(["color", t.color]);
      break;
    case "outline":
      decl.push(["color", "transparent"], ["-webkit-text-stroke", `${num(Math.max(1, t.size / 48))}px ${t.color}`]);
      break;
    case "shadow":
      decl.push(["color", t.color], ["text-shadow", `0.04em 0.04em 0 ${t.accent}, 0.08em 0.08em 0.12em rgba(0, 0, 0, 0.25)`]);
      break;
    case "gradient":
      decl.push(
        ["color", "transparent"],
        ["background-image", `linear-gradient(90deg, ${t.color}, ${t.accent})`],
        ["-webkit-background-clip", "text"],
        ["background-clip", "text"],
      );
      break;
  }
  return decl;
}

export function typeCss(t: TypeSettings): string {
  const font = getFont(t.font);
  const note = font.loadedHere
    ? `/* ${font.label}: on DesignLike this is loaded as ${font.stack.split(",")[0]}.\n   In your project, load "${font.label}" (e.g. Google Fonts or next/font) first. */\n`
    : "";
  const body = typeDeclarations(t)
    .map(([p, v]) => `  ${p}: ${v};`)
    .join("\n");
  return `${note}.headline {\n${body}\n}`;
}

/** Convert declarations to a React style object (camelCase, vendor prefix -> Webkit). */
export function toStyleObject(decl: Array<[string, string]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [p, v] of decl) {
    const key = p.replace(/^-webkit-/, "Webkit-").replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    out[key.replace(/^Webkit-/, "Webkit")] = v;
  }
  return out;
}
