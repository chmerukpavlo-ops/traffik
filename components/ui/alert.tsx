import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type AlertTone = "success" | "error" | "info" | "warning";

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  tone?: AlertTone;
};

const toneClassMap: Record<AlertTone, string> = {
  success: "border-success/45 bg-success-soft text-success",
  error: "border-error/45 bg-error-soft text-error",
  info: "border-accent/45 bg-accent-soft text-accent-hover",
  warning: "border-warning/45 bg-warning-soft text-warning",
};

export default function Alert({ className, tone = "info", ...props }: AlertProps) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-lg border px-3 py-2 text-sm font-medium backdrop-blur-[1px]",
        toneClassMap[tone],
        className,
      )}
      {...props}
    />
  );
}
