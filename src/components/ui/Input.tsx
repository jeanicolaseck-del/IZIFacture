import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, rightElement, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <div className="relative flex items-center">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3 flex items-center text-ink-muted">
              {leftIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            className={cn(
              "h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle transition-colors",
              "focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15",
              "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted",
              leftIcon ? "pl-9" : "",
              rightElement ? "pr-9" : "",
              error ? "border-status-overdueBorder focus:border-status-overdueText focus:ring-red-200" : "",
              className
            )}
            {...props}
          />
          {rightElement ? (
            <span className="absolute right-3 flex items-center text-ink-muted">
              {rightElement}
            </span>
          ) : null}
        </div>
        {error ? (
          <p className="mt-1 text-xs text-status-overdueText">{error}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";
