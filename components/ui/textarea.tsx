import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export default function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "focus-ring min-h-[96px] w-full rounded-lg border border-border-subtle bg-surface-2/60 px-3 py-2 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-accent/70 focus:ring-1 focus:ring-accent/35 aria-[invalid=true]:border-error/75 aria-[invalid=true]:ring-error/35",
        className,
      )}
      {...props}
    />
  );
}
