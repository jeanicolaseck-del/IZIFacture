"use client";

import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { InvoicePreview } from "@/components/invoices/InvoicePreview";
import { Button } from "@/components/ui/Button";
import type { Client, Company, Invoice } from "@/types";

interface PrintableInvoiceClientProps {
  company: Company;
  client: Client | null;
  invoice: Invoice;
}

export function PrintableInvoiceClient({
  company,
  client,
  invoice,
}: PrintableInvoiceClientProps) {
  return (
    <div className="space-y-6">
      {/* Toolbar (hidden when printing) */}
      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface px-4 py-3.5 shadow-card print:hidden sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <Link
            href={`/factures/${invoice.id}`}
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand transition-colors"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Retour à la facture
          </Link>
          <span className="hidden text-line sm:inline">|</span>
          <span className="hidden text-xs text-ink-muted sm:inline">
            Mise en page A4 prête pour l&apos;impression ou l&apos;export PDF
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a href={`/factures/${invoice.id}/pdf`} download>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              Télécharger PDF
            </Button>
          </a>
          <Button
            variant="primary"
            size="md"
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
          >
            Imprimer
          </Button>
        </div>
      </div>

      {/* A4 Sheet Container */}
      <div className="mx-auto w-full max-w-[210mm] print:max-w-none">
        <InvoicePreview
          company={company}
          client={client}
          number={invoice.number}
          status={invoice.effectiveStatus}
          issueDate={invoice.issueDate}
          dueDate={invoice.dueDate}
          items={invoice.items}
          subtotal={invoice.subtotal}
          discountAmount={invoice.discountAmount}
          vatRate={invoice.vatRate}
          vatExempt={invoice.vatExempt}
          taxAmount={invoice.taxAmount}
          total={invoice.total}
          amountPaid={invoice.amountPaid}
          balanceDue={invoice.balanceDue}
          notes={invoice.notes}
        />
      </div>
    </div>
  );
}
