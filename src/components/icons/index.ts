/**
 * Quire — DesignLike's own icon family.
 *
 *   import { IconSearch, AnimatedBell } from "@/components/icons";
 *   <IconSearch className="size-4" />                 // decorative, aria-hidden
 *   <IconTrash variant="solid" aria-label="Delete" /> // meaningful, role="img"
 *
 * Grid, rules and usage: docs/ICONS.md
 */
export * from "./icons";
export * from "./animated-icons";
export { QuireIcon, type IconProps } from "./icon";
export type { IconDef, IconVariant, IconCategory } from "./core";
