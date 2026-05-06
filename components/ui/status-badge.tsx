import { cn } from "@/lib/cn";

type StatusType =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "PAID"
  | "INFO"
  | "SUCCESS"
  | "WARNING"
  | "ERROR";

type StatusBadgeProps = {
  status: StatusType;
  label?: string;
  className?: string;
};

const statusClassMap: Record<StatusType, string> = {
  PENDING: "border-warning/45 bg-warning-soft text-warning",
  APPROVED: "border-success/45 bg-success-soft text-success",
  REJECTED: "border-error/45 bg-error-soft text-error",
  PAID: "border-success/45 bg-success-soft text-success",
  INFO: "border-accent/45 bg-accent-soft text-accent-hover",
  SUCCESS: "border-success/45 bg-success-soft text-success",
  WARNING: "border-warning/45 bg-warning-soft text-warning",
  ERROR: "border-error/45 bg-error-soft text-error",
};

export default function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <span className={cn("status-pill", statusClassMap[status], className)}>
      {label ?? status}
    </span>
  );
}
