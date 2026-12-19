"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpDown, FileText, Plus, Search } from "lucide-react";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { formatDateFR } from "@/lib/dates";
import { formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { EffectiveInvoiceStatus, Invoice } from "@/types";

type StatusFilter = "all" | "draft" | "sent" | "paid" | "overdue";
type SortOption = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

interface InvoicesListClientProps {
  invoices: Invoice[];
  initialStatus?: StatusFilter;
  initialSearch?: string;
}

const FILTER_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "draft", label: "Brouillon" },
  { value: "sent", label: "Envoyée" },
  { value: "paid", label: "Payée" },
  { value: "overdue", label: "En retard" },
];

export function InvoicesListClient({
  invoices,
  initialStatus = "all",
  initialSearch = "",
}: InvoicesListClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>(initialStatus);
  const [search, setSearch] = React.useState<string>(initialSearch);
  const [sortBy, setSortBy] = React.useState<SortOption>("date_desc");

  const counts = React.useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: invoices.length,
      draft: 0,
      sent: 0,
      paid: 0,
      overdue: 0,
    };
    for (const inv of invoices) {
      const s: EffectiveInvoiceStatus = inv.effectiveStatus;
      if (s === "draft" || s === "sent" || s === "paid" || s === "overdue") {
        map[s] += 1;
      }
    }
    return map;
  }, [invoices]);

  const filteredInvoices = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.effectiveStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        inv.clientName.toLowerCase().includes(q) ||
        (inv.number ?? "brouillon").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date_asc") return a.issueDate.localeCompare(b.issueDate);
      if (sortBy === "amount_desc") return b.total - a.total;
      if (sortBy === "amount_asc") return a.total - b.total;
      return b.issueDate.localeCompare(a.issueDate);
    });
  }, [invoices, statusFilter, search, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Factures
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Consultez, filtrez et gérez l&apos;ensemble de vos factures en FCFA.
        </p>
      </div>

      {/* Filters & Search Card */}
      <Card className="overflow-hidden">
        <div className="space-y-4 border-b border-line p-4 sm:p-5">
          {/* Status tabs with counts */}
          <div
            role="tablist"
            aria-label="Filtrer par statut"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97]",
                    isActive
                      ? "border-brand-border bg-brand-soft text-brand-hover shadow-card"
                      : "border-line bg-surface text-ink-label hover:bg-surface-muted hover:text-ink"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      isActive
                        ? "bg-brand text-white"
                        : "bg-surface-muted text-ink-muted"
                    )}
                  >
                    {counts[tab.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                id="invoices-search"
                name="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom de client ou numéro..."
                leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
                aria-label="Rechercher une facture"
              />
            </div>

            <div className="w-full sm:w-52">
              <Select
                id="invoices-sort"
                name="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                leftIcon={<ArrowUpDown className="h-4 w-4" aria-hidden="true" />}
                aria-label="Trier les factures"
              >
                <option value="date_desc">Plus récentes</option>
                <option value="date_asc">Plus anciennes</option>
                <option value="amount_desc">Montant décroissant</option>
                <option value="amount_asc">Montant croissant</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Results */}
        {filteredInvoices.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FileText className="h-5 w-5" aria-hidden="true" />}
              title="Aucune facture trouvée"
              description={
                search || statusFilter !== "all"
                  ? "Aucune facture ne correspond à vos critères actuels."
                  : "Créez votre première facture en FCFA dès maintenant."
              }
              action={
                search || statusFilter !== "all" ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                  >
                    Réinitialiser les filtres
                  </Button>
                ) : (
                  <Link href="/factures/nouvelle">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                    >
                      Créer une facture
                    </Button>
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Facture</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Émission</TableHead>
                    <TableHead>Échéance</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Montant TTC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow
                      key={invoice.id}
                      onClick={() => router.push(`/factures/${invoice.id}`)}
                      className="cursor-pointer group"
                    >
                      <TableCell className="font-medium text-ink whitespace-nowrap">
                        <Link
                          href={`/factures/${invoice.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="group-hover:text-brand transition-colors"
                        >
                          {invoice.number ?? "Brouillon"}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {invoice.clientName}
                          </p>
                          {invoice.clientCity ? (
                            <p className="truncate text-xs text-ink-muted">
                              {invoice.clientCity}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-ink-muted tabular-nums">
                        {formatDateFR(invoice.issueDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-ink-muted tabular-nums">
                        {formatDateFR(invoice.dueDate)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={invoice.effectiveStatus} />
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <span className="font-semibold text-ink tabular-nums">
                          {formatFCFA(invoice.total)}
                        </span>
                        {invoice.amountPaid > 0 && invoice.balanceDue > 0 ? (
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            Reste : {formatFCFA(invoice.balanceDue)}
                          </p>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-line md:hidden">
              {filteredInvoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/factures/${invoice.id}`}
                  className="block p-4 transition-colors hover:bg-surface-subtle"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {invoice.clientName}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {invoice.number ?? "Brouillon"}
                        {invoice.clientCity ? ` · ${invoice.clientCity}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={invoice.effectiveStatus} />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-ink-muted tabular-nums">
                      Émise {formatDateFR(invoice.issueDate)} · Éch.{" "}
                      {formatDateFR(invoice.dueDate)}
                    </span>
                    <span className="text-sm font-semibold text-ink tabular-nums">
                      {formatFCFA(invoice.total)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
