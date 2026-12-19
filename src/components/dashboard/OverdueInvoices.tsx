import Link from "next/link";
import { AlertCircle, CheckCircle2, Smartphone } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDateFR, getDaysOverdue } from "@/lib/dates";
import { formatFCFA } from "@/lib/money";
import type { Company, Invoice } from "@/types";

interface OverdueInvoicesProps {
  invoices: Invoice[];
  company: Company;
  referenceDateISO: string;
}

export function OverdueInvoices({
  invoices,
  company,
  referenceDateISO,
}: OverdueInvoicesProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4 text-status-overdueText shrink-0"
              aria-hidden="true"
            />
            <div>
              <CardTitle>Factures en retard</CardTitle>
              <CardDescription>Toutes périodes confondues</CardDescription>
            </div>
          </div>
          {invoices.length > 0 ? (
            <Badge variant="overdue" dot={false}>
              {invoices.length} à relancer
            </Badge>
          ) : null}
        </CardHeader>

        <CardContent className="p-0">
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-status-paidBg text-status-paidText">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-ink">Aucun retard de paiement</p>
              <p className="mt-1 text-xs text-ink-muted">
                Toutes vos factures échues ont été réglées.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {invoices.map((invoice) => {
                const daysLate = getDaysOverdue(invoice.dueDate, referenceDateISO);
                return (
                  <li key={invoice.id}>
                    <Link
                      href={`/factures/${invoice.id}`}
                      className="block px-5 py-3.5 transition-colors hover:bg-surface-subtle"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {invoice.clientName}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {invoice.number} · Éch. {formatDateFR(invoice.dueDate)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold text-status-overdueText tabular-nums">
                            {formatFCFA(invoice.balanceDue)}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-status-overdueText">
                            +{daysLate} j de retard
                          </p>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Payment methods active summary */}
      <Card className="lg:col-span-5 h-fit">
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
            <div>
              <CardTitle>Moyens d&apos;encaissement</CardTitle>
              <CardDescription>Affichés sur vos factures</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-2">
            {company.paymentMethods.map((method) => (
              <span
                key={method}
                className="inline-flex items-center rounded-md border border-brand-border bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-hover"
              >
                {method}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Préfixe actuel :{" "}
            <span className="font-medium text-ink">
              {company.invoicePrefix}-2026-00{company.nextNumber}
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
