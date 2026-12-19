import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "relative overflow-hidden bg-brand text-white border border-transparent shadow-sm " +
    "hover:bg-brand-hover hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand/20 " +
    "active:translate-y-0 active:scale-[0.97] active:shadow-sm " +
    "before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full " +
    "before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent " +
    "hover:before:translate-x-full before:transition-transform before:duration-500 before:ease-out " +
    "focus-visible:ring-brand/30",
  secondary:
    "bg-surface text-ink border border-line shadow-card " +
    "hover:bg-surface-subtle hover:border-ink-subtle/60 hover:-translate-y-0.5 hover:shadow-sm " +
    "active:translate-y-0 active:scale-[0.97] " +
    "focus-visible:ring-line",
  soft:
    "bg-brand-soft text-brand-hover border border-brand-border " +
    "hover:bg-brand-soft/90 hover:border-brand/50 hover:-translate-y-0.5 " +
    "active:translate-y-0 active:scale-[0.97] " +
    "focus-visible:ring-brand/20",
  ghost:
    "bg-transparent text-ink-label border border-transparent " +
    "hover:bg-surface-muted hover:text-ink active:scale-[0.97] " +
    "focus-visible:ring-line",
  danger:
    "bg-status-overdueBg text-status-overdueText border border-status-overdueBorder " +
    "hover:bg-red-100 hover:-translate-y-0.5 hover:shadow-sm " +
    "active:translate-y-0 active:scale-[0.97] " +
    "focus-visible:ring-red-200",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-md",
  md: "h-10 px-4 text-sm gap-2 rounded-md",
  lg: "h-11 px-5 text-sm gap-2 rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      leftIcon,
      rightIcon,
      isLoading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          "group inline-flex items-center justify-center font-medium transform-gpu transition-all duration-200 ease-out",
          "motion-reduce:transition-none motion-reduce:transform-none motion-reduce:before:hidden",
          "focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap select-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transform-none">
            {leftIcon}
          </span>
        ) : null}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          {children}
        </span>
        {!isLoading && rightIcon ? (
          <span className="shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none">
            {rightIcon}
          </span>
        ) : null}
      </button>
    );
  }
);
Button.displayName = "Button";
