import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  leftIcon?: React.ReactNode;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, leftIcon, error, children, ...props }, ref) => {
    return (
      <div className="w-full">
        <div className="relative flex items-center">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3 flex items-center text-ink-muted">
              {leftIcon}
            </span>
          ) : null}
          <select
            ref={ref}
            className={cn(
              "h-10 w-full appearance-none rounded-md border border-line bg-surface pr-9 pl-3 text-sm text-ink transition-colors",
              "focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15",
              "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted",
              leftIcon ? "pl-9" : "",
              error ? "border-status-overdueBorder" : "",
              className
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 h-4 w-4 text-ink-muted"
            aria-hidden="true"
          />
        </div>
        {error ? (
          <p className="mt-1 text-xs text-status-overdueText">{error}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";
