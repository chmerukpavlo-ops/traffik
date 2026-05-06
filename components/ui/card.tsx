import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  elevated?: boolean;
};

export function Card({
  className,
  interactive = false,
  elevated = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "lux-card relative overflow-hidden p-5 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(80%_60%_at_0%_0%,rgba(0,85,255,0.08),transparent)]",
        interactive &&
          "cursor-pointer transition-transform duration-200 hover:-translate-y-[1px] hover:border-accent/45",
        elevated && "shadow-soft",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-semibold text-foreground", className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm leading-relaxed text-muted", className)} {...props} />;
}
