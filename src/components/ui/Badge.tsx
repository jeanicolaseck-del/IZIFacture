import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "paid"
  | "sent"
  | "draft"
  | "overdue"
  | "cancelled"
  | "brand"
  | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  paid: "bg-status-paidBg text-status-paidText border-status-paidBorder",
  sent: "bg-status-sentBg text-status-sentText border-status-sentBorder",
  draft: "bg-status-draftBg text-status-draftText border-status-draftBorder",
  overdue: "bg-status-overdueBg text-status-overdueText border-status-overdueBorder",
  cancelled: "bg-status-draftBg text-ink-muted border-line",
  brand: "bg-brand-soft text-brand-hover border-brand-border",
  neutral: "bg-surface-muted text-ink-label border-line",
};

const dotClasses: Record<BadgeVariant, string> = {
  paid: "bg-status-paidText",
  sent: "bg-brand",
  draft: "bg-ink-subtle",
  overdue: "bg-status-overdueText",
  cancelled: "bg-ink-subtle",
  brand: "bg-brand",
  neutral: "bg-ink-muted",
};

export function Badge({
  className,
  variant = "neutral",
  dot = true,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotClasses[variant])}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
