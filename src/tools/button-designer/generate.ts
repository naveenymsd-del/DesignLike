import { contrastRatio, rgba, wcagLevel, type WcagLevel } from "../_kit/color";

export interface ButtonState {
  label: string;
  padX: number;
  padY: number;
  fontSize: number;
  fontWeight: number;
  radius: number;
  bg: string;
  text: string;
  borderWidth: number;
  borderColor: string;
  shadowAlpha: number; // 0 = no shadow
  hoverBg: string;
  hoverLift: number; // px moved up on hover
  hoverShadowAlpha: number;
  activeScale: number;
  ringColor: string;
  ringWidth: number;
  ringOffset: number;
  duration: number; // ms
}

export const DEFAULT_BUTTON: ButtonState = {
  label: "Get started",
  padX: 22,
  padY: 12,
  fontSize: 16,
  fontWeight: 600,
  radius: 10,
  bg: "#2433ff",
  text: "#ffffff",
  borderWidth: 0,
  borderColor: "#1a24c2",
  shadowAlpha: 0.25,
  hoverBg: "#1a24c2",
  hoverLift: 1,
  hoverShadowAlpha: 0.35,
  activeScale: 0.97,
  ringColor: "#2433ff",
  ringWidth: 2,
  ringOffset: 2,
  duration: 150,
};

const px = (n: number) => (n === 0 ? "0" : `${n}px`);

function shadow(alpha: number, lift: number): string {
  if (alpha <= 0) return "none";
  return `0 ${px(2 + lift * 2)} ${px(6 + lift * 4)} ${rgba("#141620", alpha)}`;
}

/** Escape text for safe inclusion in HTML output. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function buttonCss(b: ButtonState, cls = "btn"): string {
  const border = b.borderWidth > 0 ? `${px(b.borderWidth)} solid ${b.borderColor}` : "0";
  return `.${cls} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: ${px(b.padY)} ${px(b.padX)};
  font: inherit;
  font-size: ${px(b.fontSize)};
  font-weight: ${b.fontWeight};
  line-height: 1.2;
  color: ${b.text};
  background-color: ${b.bg};
  border: ${border};
  border-radius: ${px(b.radius)};
  box-shadow: ${shadow(b.shadowAlpha, 0)};
  cursor: pointer;
  transition:
    background-color ${b.duration}ms ease,
    box-shadow ${b.duration}ms ease,
    transform ${b.duration}ms ease;
}

.${cls}:hover {
  background-color: ${b.hoverBg};
  box-shadow: ${shadow(b.hoverShadowAlpha, b.hoverLift)};
  transform: translateY(${px(-b.hoverLift)});
}

.${cls}:active {
  transform: translateY(0) scale(${b.activeScale});
  box-shadow: ${shadow(b.shadowAlpha, 0)};
}

.${cls}:focus-visible {
  outline: ${px(b.ringWidth)} solid ${b.ringColor};
  outline-offset: ${px(b.ringOffset)};
}

.${cls}:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

@media (prefers-reduced-motion: reduce) {
  .${cls} {
    transition: none;
  }
}`;
}

export function buttonHtml(b: ButtonState, cls = "btn"): string {
  return `<button type="button" class="${cls}">${escapeHtml(b.label || "Button")}</button>`;
}

export interface ContrastReport {
  ratio: number;
  level: WcagLevel;
  hoverRatio: number;
  hoverLevel: WcagLevel;
}

export function buttonContrast(b: ButtonState): ContrastReport {
  const ratio = contrastRatio(b.text, b.bg);
  const hoverRatio = contrastRatio(b.text, b.hoverBg);
  return { ratio, level: wcagLevel(ratio), hoverRatio, hoverLevel: wcagLevel(hoverRatio) };
}

export const BUTTON_PRESETS: ReadonlyArray<{ name: string; value: Partial<ButtonState>; swatch: string }> = [
  { name: "Cobalt", value: {}, swatch: "#2433ff" },
  {
    name: "Pill",
    value: { radius: 999, padX: 28, bg: "#141620", hoverBg: "#33384a", ringColor: "#141620" },
    swatch: "#141620",
  },
  {
    name: "Outline",
    value: { bg: "#ffffff", text: "#141620", hoverBg: "#f4f6f9", borderWidth: 1, borderColor: "#c7ccd6", shadowAlpha: 0, hoverShadowAlpha: 0.12, ringColor: "#2433ff" },
    swatch: "#ffffff",
  },
  {
    name: "Magenta",
    value: { bg: "#c8166a", hoverBg: "#a3105a", ringColor: "#c8166a", radius: 6 },
    swatch: "#c8166a",
  },
  {
    name: "Brutal",
    value: { bg: "#fff2c2", text: "#141620", hoverBg: "#ffe58a", borderWidth: 2, borderColor: "#141620", radius: 0, shadowAlpha: 0, hoverShadowAlpha: 0, hoverLift: 2, ringColor: "#141620" },
    swatch: "#fff2c2",
  },
];

/** CSS for the preview: real pseudo-classes plus `.is-*` classes so each state can be shown statically. */
export function previewCss(b: ButtonState, cls: string): string {
  let css = buttonCss(b, cls);
  for (const state of ["hover", "active", "focus-visible", "disabled"] as const) {
    css = css.replace(`.${cls}:${state} {`, `.${cls}:${state},\n.${cls}.is-${state} {`);
  }
  // Neutralise the host site's global :focus-visible ring so only the designed ring shows.
  css += `\n.${cls}:focus-visible,\n.${cls}.is-focus-visible {\n  border-radius: ${px(b.radius)};\n  box-shadow: ${shadow(b.shadowAlpha, 0)};\n}`;
  return css;
}
