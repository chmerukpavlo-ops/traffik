import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "focus-ring h-11 w-full rounded-lg border border-border-subtle bg-surface-2/60 px-3.5 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-accent/70 focus:ring-1 focus:ring-accent/35 aria-[invalid=true]:border-error/75 aria-[invalid=true]:ring-error/35 sm:h-10",
        className,
      )}
      {...props}
    />
  );
}
