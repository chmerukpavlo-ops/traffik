"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

type CopyLinkButtonProps = {
  value: string;
};

export default function CopyLinkButton({ value }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "min-h-11 rounded-lg border border-border-strong bg-surface-2/60 px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent sm:min-h-10 sm:py-1.5 sm:text-xs",
        copied && "border-accent/40 text-accent",
      )}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
