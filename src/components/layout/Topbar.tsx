"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Company } from "@/types";

interface TopbarProps {
  company: Company;
  onOpenMobileNav: () => void;
}

export function Topbar({ company, onOpenMobileNav }: TopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const isNewInvoicePage = pathname === "/factures/nouvelle";

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/factures?q=${encodeURIComponent(trimmed)}` : "/factures");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 print:hidden sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Ouvrir le menu"
          className="group inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink-label transition-all duration-200 ease-out hover:bg-surface-muted hover:border-ink-subtle/60 active:scale-95 motion-reduce:transition-none motion-reduce:transform-none lg:hidden"
        >
          <Menu
            className="h-5 w-5 transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          />
        </button>

        <form onSubmit={handleSearchSubmit} className="hidden w-full max-w-sm sm:block">
          <Input
            id="topbar-quick-search"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une facture, un client..."
            leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            aria-label="Recherche rapide"
          />
        </form>
        <span className="text-sm font-semibold text-ink sm:hidden">
          IZIFacture
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-md border border-line bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-ink-muted md:inline-flex">
          <span className="h-2 w-2 rounded-full bg-status-paidText" />
          Zone FCFA · TVA {company.vatRate}%
        </span>

        {!isNewInvoicePage ? (
          <Link href="/factures/nouvelle">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              <span className="hidden sm:inline">Créer une facture</span>
              <span className="sm:hidden">Facture</span>
            </Button>
          </Link>
        ) : null}
      </div>
    </header>
  );
}
