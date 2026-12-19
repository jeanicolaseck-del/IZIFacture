"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = React.useCallback(
    (message: string, tone: ToastTone = "success") => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        dismiss(id);
      }, 3600);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-3 text-sm shadow-lg transition-all duration-200",
              toast.tone === "success" && "border-status-paidBorder",
              toast.tone === "error" && "border-status-overdueBorder",
              toast.tone === "info" && "border-brand-border"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.tone === "success" ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-status-paidText"
                  aria-hidden="true"
                />
              ) : toast.tone === "error" ? (
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-status-overdueText"
                  aria-hidden="true"
                />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              )}
              <span className="truncate font-medium text-ink">
                {toast.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Fermer la notification"
              className="group rounded p-1 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
            >
              <X
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:rotate-90"
                aria-hidden="true"
              />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
    };
  }
  return ctx;
}
