"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { SidebarContent } from "@/components/layout/Sidebar";
import type { Company } from "@/types";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  company: Company;
}

export function MobileNav({ open, onClose, company }: MobileNavProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navigation"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le menu"
          className="group absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink-muted transition-all duration-200 ease-out hover:bg-surface-muted hover:text-ink active:scale-95 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <X
            className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </button>
        <SidebarContent company={company} onNavigate={onClose} />
      </div>
    </div>
  );
}
