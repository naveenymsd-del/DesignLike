import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ink" | "outline" | "ghost" | "danger" | "stage";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none rounded-full " +
  "transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out-dl " +
  "active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  // Primary action: an ink-black pill with white text (17.9:1). The cobalt accent is never a fill for actions.
  primary:
    "bg-ink text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(22_22_26/0.2)] hover:bg-[#2a2a31] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_6px_18px_-8px_rgb(22_22_26/0.5)]",
  ink: "bg-ink text-white hover:bg-[#2a2a31]",
  outline: "bg-mat text-ink border border-[#dcdce1] hover:border-ink",
  ghost: "text-ink hover:bg-sheet-2",
  danger: "bg-danger text-white hover:brightness-110",
  stage: "bg-white/10 text-stage-text border border-white/15 backdrop-blur-md hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[3.25rem] px-7 text-[1rem] tracking-[-0.005em]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size; icon?: ReactNode };

export function Button({ variant, size, className, icon, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size; icon?: ReactNode };

export function LinkButton({ variant, size, className, icon, children, ...rest }: LinkButtonProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
