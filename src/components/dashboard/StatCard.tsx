import * as React from "react";
import { cn } from "@/lib/utils";

export type StatCardTone = "default" | "brand" | "success" | "warning" | "danger";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  tone?: StatCardTone;
  alertText?: string;
}

const iconToneClasses: Record<StatCardTone, string> = {
  default: "bg-surface-muted text-ink-label border-line",
  brand: "bg-brand-soft text-brand border-brand-border",
  success: "bg-status-paidBg text-status-paidText border-status-paidBorder",
  warning: "bg-status-sentBg text-status-sentText border-status-sentBorder",
  danger: "bg-status-overdueBg text-status-overdueText border-status-overdueBorder",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "default",
  alertText,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border bg-surface p-5 shadow-card transition-colors",
        alertText ? "border-status-overdueBorder/80" : "border-line"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          {title}
        </span>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border",
            iconToneClasses[tone]
          )}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <p className="text-xl font-semibold tracking-tight text-ink tabular-nums sm:text-2xl">
          {value}
        </p>
        {subtitle ? (
          <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>
        ) : null}
      </div>

      {alertText ? (
        <div className="mt-3 inline-flex self-start items-center gap-1.5 rounded-md border border-status-overdueBorder bg-status-overdueBg px-2.5 py-1 text-xs font-medium text-status-overdueText">
          <span className="h-1.5 w-1.5 rounded-full bg-status-overdueText shrink-0" />
          <span className="tabular-nums">{alertText}</span>
        </div>
      ) : null}
    </div>
  );
}
