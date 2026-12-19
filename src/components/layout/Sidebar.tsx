"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Plus, Receipt, UserPlus } from "lucide-react";
import { APP_NAV_ITEMS } from "@/components/layout/nav-items";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Company } from "@/types";

interface SidebarProps {
  company: Company;
  onNavigate?: () => void;
  className?: string;
}

export function SidebarContent({ company, onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    onNavigate?.();
    router.push("/login");
    router.refresh();
  }

  const initials = company.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r border-line bg-surface",
        className
      )}
    >
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 group"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white shadow-sm">
            <Receipt className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold tracking-tight text-ink">
              IZIFacture
            </span>
            <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-hover">
              FCFA
            </span>
          </div>
        </Link>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2 px-4 pt-4 pb-2">
        <Link href="/factures/nouvelle" onClick={onNavigate} className="block">
          <Button
            variant="primary"
            className="w-full justify-center"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Nouvelle facture
          </Button>
        </Link>
        <Link href="/clients?nouveau=1" onClick={onNavigate} className="block">
          <Button
            variant="soft"
            className="w-full justify-center"
            leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
          >
            Nouveau client
          </Button>
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Navigation principale"
        className="min-h-0 flex-1 overflow-y-auto space-y-1 px-3 py-3"
      >
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
          Menu
        </p>
        {APP_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:transform-none",
                isActive
                  ? "bg-brand-soft text-brand-hover border border-brand-border/60"
                  : "text-ink-label border border-transparent hover:bg-surface-muted hover:text-ink hover:translate-x-0.5"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110 motion-reduce:transform-none",
                  isActive ? "text-brand" : "text-ink-muted"
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Company summary footer */}
      <div className="space-y-2 border-t border-line p-4">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-subtle p-3">
          {company.logoPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={company.logoPath}
              alt={`Logo ${company.name}`}
              className="h-9 w-9 shrink-0 rounded-md border border-line bg-surface object-contain p-0.5"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ink text-xs font-semibold text-white">
              {initials || "IZ"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">
              {company.name}
            </p>
            <p className="truncate text-[11px] text-ink-muted">
              {company.city} · TVA {company.vatRate}%
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-label transition-colors hover:bg-surface-muted hover:text-ink active:scale-[0.98]"
        >
          <LogOut className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ company }: { company: Company }) {
  return (
    <aside className="hidden print:hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
      <SidebarContent company={company} />
    </aside>
  );
}
