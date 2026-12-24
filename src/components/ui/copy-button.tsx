"use client";

import { IconCheck, IconCopy } from "@/components/icons";
import { useState } from "react";
import { useToast } from "./toast";
import { buttonClass } from "./button";

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without async clipboard permission
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

interface CopyButtonProps {
  text: string | (() => string);
  label?: string;
  copiedMessage?: string;
  variant?: "primary" | "outline" | "ghost" | "stage" | "ink";
  size?: "sm" | "md";
  className?: string;
  onCopied?: () => void;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedMessage = "Copied to clipboard",
  variant = "outline",
  size = "sm",
  className,
  onCopied,
}: CopyButtonProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handle() {
    const value = typeof text === "function" ? text() : text;
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      toast(copiedMessage);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast("Copy failed. Select the text and copy it manually.", "error");
    }
  }

  return (
    <button type="button" onClick={handle} className={buttonClass(variant, size, className)}>
      {copied ? <IconCheck aria-hidden className="size-4" /> : <IconCopy aria-hidden className="size-4" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
