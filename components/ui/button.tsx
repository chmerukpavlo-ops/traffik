import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white shadow-[0_0_24px_-6px_rgba(0,85,255,0.65)] hover:bg-accent-hover hover:shadow-[0_0_28px_-4px_rgba(0,85,255,0.75)]",
  secondary:
    "border border-border-strong bg-surface-2/80 text-foreground hover:border-accent/40 hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2/80 hover:text-foreground",
  danger: "bg-error text-white hover:bg-[#ff6c84]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-11 px-3.5 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-sm",
};

export default function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  type = "button",
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        "focus-ring inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-45",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
    </button>
  );
}
