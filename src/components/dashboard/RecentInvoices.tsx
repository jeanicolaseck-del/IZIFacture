import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { formatDateFR } from "@/lib/dates";
import { formatFCFA } from "@/lib/money";
import type { Invoice } from "@/types";

interface RecentInvoicesProps {
  invoices: Invoice[];
}

export function RecentInvoices({ invoices }: RecentInvoicesProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div>
          <CardTitle>Dernières factures</CardTitle>
          <CardDescription>
            Suivi des factures récentes émises et en brouillon
          </CardDescription>
        </div>
        <Link
          href="/factures"
          className="group inline-flex items-center gap-1 rounded-md px-2 py-1 -mr-2 text-xs font-medium text-brand transition-all duration-150 hover:bg-brand-soft hover:text-brand-hover active:scale-[0.98]"
        >
          Voir toutes les factures
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </CardHeader>

      {invoices.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="Aucune facture sur cette période"
            description="Créez votre première facture en FCFA pour commencer le suivi."
          />
        </div>
      ) : (
        <>
          {/* Desktop & Tablet table */}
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
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id} className="group">
                    <TableCell className="font-medium text-ink whitespace-nowrap">
                      <Link
                        href={`/factures/${invoice.id}`}
                        className="hover:text-brand transition-colors"
                      >
                        {invoice.number ?? "Brouillon"}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[180px] lg:max-w-none">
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

          {/* Mobile card list */}
          <div className="divide-y divide-line md:hidden">
            {invoices.map((invoice) => (
              <Link
                key={invoice.id}
                href={`/factures/${invoice.id}`}
                className="block p-4 transition-colors hover:bg-surface-subtle"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">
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
                    Éch. {formatDateFR(invoice.dueDate)}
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
  );
}
