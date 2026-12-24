import { createElement, useId, type ReactNode, type SVGProps } from "react";
import { buildChildren, f, type IconDef, type IconVariant, type SvgNode } from "./core";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children" | "ref"> {
  /** Width and height in px (or any CSS length). Default 24. */
  size?: number | string;
  /** Stroke width on the 24 px grid. Default 1.5. */
  strokeWidth?: number;
  /** "outline" (default) or "solid". */
  variant?: IconVariant;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  "aria-label"?: string;
}

const REACT_ATTR: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  class: "className",
};

export function renderNodes(nodes: SvgNode[]): ReactNode[] {
  return nodes.map((n, i) => {
    const props: Record<string, string | number> = { key: i };
    for (const [k, v] of Object.entries(n.attrs)) if (v !== undefined) props[REACT_ATTR[k] ?? k] = v;
    return createElement(n.tag, props, n.children ? renderNodes(n.children) : undefined);
  });
}

/** Renders any Quire definition. Server-safe (useId is allowed in Server Components). */
export function QuireIcon({
  def,
  size = 24,
  strokeWidth = 1.5,
  variant = "outline",
  className,
  "aria-label": label,
  ...rest
}: IconProps & { def: IconDef }) {
  const maskId = `q${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={f(strokeWidth)}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      data-icon={def.name}
      className={className ? `quire ${className}` : "quire"}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...rest}
    >
      {renderNodes(buildChildren(def, variant, strokeWidth, maskId))}
    </svg>
  );
}

export function createIcon(def: IconDef, displayName: string) {
  function Icon(props: IconProps) {
    return <QuireIcon def={def} {...props} />;
  }
  Icon.displayName = displayName;
  return Icon;
}
