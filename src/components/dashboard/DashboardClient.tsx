"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Wallet,
} from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentInvoices } from "@/components/dashboard/RecentInvoices";
import { OverdueInvoices } from "@/components/dashboard/OverdueInvoices";
import { formatFCFA } from "@/lib/money";
import { parseISODate } from "@/lib/dates";
import type { Company, Invoice } from "@/types";

type PeriodFilter = "all" | "month" | "quarter" | "year";

interface DashboardClientProps {
  company: Company;
  invoices: Invoice[];
  referenceDateISO: string;
}

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "month", label: "Ce mois" },
  { value: "quarter", label: "Ce trimestre" },
  { value: "year", label: "Cette année" },
];

function plural(count: number, singular: string, pluralWord: string): string {
  return count > 1 ? pluralWord : singular;
}

function isInCalendarPeriod(
  issueDateISO: string,
  period: PeriodFilter,
  refDate: Date
): boolean {
  if (period === "all") return true;
  const issued = parseISODate(issueDateISO);
  if (Number.isNaN(issued.getTime())) return false;

  const refYear = refDate.getFullYear();
  const issuedYear = issued.getFullYear();
  if (period === "year") {
    return issuedYear === refYear;
  }

  const refMonth = refDate.getMonth();
  const issuedMonth = issued.getMonth();
  if (period === "month") {
    return issuedYear === refYear && issuedMonth === refMonth;
  }

  // quarter
  const refQuarter = Math.floor(refMonth / 3);
  const issuedQuarter = Math.floor(issuedMonth / 3);
  return issuedYear === refYear && issuedQuarter === refQuarter;
}

export function DashboardClient({
  company,
  invoices,
  referenceDateISO,
}: DashboardClientProps) {
  const [period, setPeriod] = useState<PeriodFilter>("all");

  const { stats, recentInvoices, overdueInvoices } = useMemo(() => {
    const refDate = parseISODate(referenceDateISO);
    const scoped = invoices.filter((inv) =>
      isInCalendarPeriod(inv.issueDate, period, refDate)
    );

    const nonCancelled = scoped.filter(
      (inv) => inv.effectiveStatus !== "cancelled"
    );
    const billed = nonCancelled.filter((inv) => inv.status !== "draft");

    const totalBilled = billed.reduce((sum, inv) => sum + inv.total, 0);
    const totalPaid = billed.reduce((sum, inv) => sum + inv.amountPaid, 0);
    const totalPending = billed.reduce((sum, inv) => sum + inv.balanceDue, 0);

    const allOverdue = invoices.filter(
      (inv) => inv.effectiveStatus === "overdue"
    );
    const scopedOverdue = nonCancelled.filter(
      (inv) => inv.effectiveStatus === "overdue"
    );
    const totalOverdue = scopedOverdue.reduce(
      (sum, inv) => sum + inv.balanceDue,
      0
    );

    const paidCount = nonCancelled.filter(
      (inv) => inv.effectiveStatus === "paid"
    ).length;
    const sentCount = nonCancelled.filter(
      (inv) => inv.effectiveStatus === "sent"
    ).length;
    const overdueCount = scopedOverdue.length;
    const draftCount = nonCancelled.filter(
      (inv) => inv.effectiveStatus === "draft"
    ).length;
    const inProgressCount = sentCount + overdueCount;

    const collectionRate =
      totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;

    return {
      stats: {
        invoiceCount: nonCancelled.length,
        totalBilled,
        totalPaid,
        totalPending,
        totalOverdue,
        overdueCount,
        paidCount,
        sentCount,
        inProgressCount,
        draftCount,
        collectionRate,
      },
      recentInvoices: scoped.slice(0, 8),
      overdueInvoices: allOverdue,
    };
  }, [invoices, period, referenceDateISO]);

  const countBreakdown = [
    `${stats.paidCount} ${plural(stats.paidCount, "payée", "payées")}`,
    `${stats.inProgressCount} en cours`,
    `${stats.draftCount} ${plural(stats.draftCount, "brouillon", "brouillons")}`,
  ].join(" · ");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Suivez votre chiffre d&apos;affaires, vos encaissements et vos relances en FCFA.
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Période du tableau de bord"
          options={PERIOD_OPTIONS}
          value={period}
          onChange={setPeriod}
        />
      </div>

      {/* 4 StatCards */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="Nombre de factures"
          value={String(stats.invoiceCount)}
          subtitle={countBreakdown}
          icon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
          tone="default"
        />

        <StatCard
          title="Montant facturé"
          value={formatFCFA(stats.totalBilled)}
          subtitle="Total TTC émis sur la période"
          icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
          tone="brand"
        />

        <StatCard
          title="Montant payé"
          value={formatFCFA(stats.totalPaid)}
          subtitle={`Taux d'encaissement : ${stats.collectionRate}%`}
          icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          tone="success"
        />

        <StatCard
          title="Montant en attente"
          value={formatFCFA(stats.totalPending)}
          subtitle={
            stats.overdueCount > 0
              ? `${stats.sentCount} envoyée${stats.sentCount > 1 ? "s" : ""} · ${stats.overdueCount} en retard`
              : "Aucun retard sur cette période"
          }
          icon={<Clock className="h-4 w-4" aria-hidden="true" />}
          tone={stats.overdueCount > 0 ? "danger" : "warning"}
          alertText={
            stats.overdueCount > 0
              ? `Dont ${formatFCFA(stats.totalOverdue)} en retard (${stats.overdueCount})`
              : undefined
          }
        />
      </section>

      {/* Full-width Recent Invoices Table so all 6 columns fit comfortably across widths */}
      <RecentInvoices invoices={recentInvoices} />

      {/* Overdue & Payment Methods Row */}
      <OverdueInvoices
        invoices={overdueInvoices}
        company={company}
        referenceDateISO={referenceDateISO}
      />
    </div>
  );
}
