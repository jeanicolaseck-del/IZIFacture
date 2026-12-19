import { StatusBadge } from "@/components/invoices/StatusBadge";
import { formatDateFR } from "@/lib/dates";
import { formatAmount, formatFCFA } from "@/lib/money";
import type { Client, Company, EffectiveInvoiceStatus } from "@/types";

export interface PreviewLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface InvoicePreviewProps {
  company: Company;
  client: Client | null;
  number: string | null;
  status: EffectiveInvoiceStatus;
  issueDate: string;
  dueDate: string;
  items: PreviewLineItem[];
  subtotal: number;
  discountAmount: number;
  vatRate: number;
  vatExempt: boolean;
  taxAmount: number;
  total: number;
  amountPaid?: number;
  balanceDue?: number;
  notes?: string;
}

export function InvoicePreview({
  company,
  client,
  number,
  status,
  issueDate,
  dueDate,
  items,
  subtotal,
  discountAmount,
  vatRate,
  vatExempt,
  taxAmount,
  total,
  amountPaid = 0,
  balanceDue,
  notes,
}: InvoicePreviewProps) {
  const companyInitials = company.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const effectiveBalance =
    typeof balanceDue === "number" ? balanceDue : Math.max(0, total - amountPaid);

  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-card sm:p-7 print:rounded-none print:border-0 print:p-0 print:shadow-none">
      {/* Top Document Header */}
      <div className="flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          {company.logoPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={company.logoPath}
              alt={`Logo ${company.name}`}
              className="h-12 w-12 shrink-0 rounded-lg border border-line bg-surface object-contain p-1"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ink text-sm font-bold tracking-wider text-white">
              {companyInitials || "IZ"}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{company.name}</p>
            <p className="text-xs text-ink-muted">{company.address}</p>
            <p className="text-xs text-ink-muted">
              {company.city}, {company.country}
            </p>
            {company.taxId ? (
              <p className="mt-0.5 text-[11px] text-ink-subtle">{company.taxId}</p>
            ) : null}
          </div>
        </div>

        <div className="sm:text-right">
          <div className="flex items-center gap-2 sm:justify-end">
            <h3 className="text-lg font-semibold tracking-tight text-ink">
              {number ? `Facture ${number}` : "Facture (Brouillon)"}
            </h3>
            <StatusBadge status={status} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-1 text-xs sm:inline-grid">
            <dt className="text-ink-muted">Émission :</dt>
            <dd className="font-medium text-ink tabular-nums">
              {formatDateFR(issueDate)}
            </dd>
            <dt className="text-ink-muted">Échéance :</dt>
            <dd className="font-medium text-ink tabular-nums">
              {formatDateFR(dueDate)}
            </dd>
          </dl>
        </div>
      </div>

      {/* From / To */}
      <div className="grid grid-cols-1 gap-4 border-b border-line-subtle py-5 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Émetteur
          </p>
          <p className="mt-1 text-sm font-medium text-ink">{company.name}</p>
          <p className="text-xs text-ink-muted">{company.phone}</p>
          <p className="text-xs text-ink-muted">{company.email}</p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Facturé à
          </p>
          {client ? (
            <>
              <p className="mt-1 text-sm font-medium text-ink">{client.name}</p>
              {client.address ? (
                <p className="text-xs text-ink-muted">{client.address}</p>
              ) : null}
              <p className="text-xs text-ink-muted">
                {[client.city, client.country].filter(Boolean).join(", ")}
              </p>
              {client.email ? (
                <p className="text-xs text-ink-muted">{client.email}</p>
              ) : null}
              {client.phone ? (
                <p className="text-xs text-ink-muted">{client.phone}</p>
              ) : null}
              {client.taxId ? (
                <p className="mt-0.5 text-[11px] text-ink-subtle">{client.taxId}</p>
              ) : null}
            </>
          ) : (
            <p className="mt-1 text-xs italic text-ink-subtle">
              Aucun client sélectionné
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="mt-5 overflow-x-auto rounded-md border border-line">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead className="bg-surface-muted border-b border-line">
            <tr>
              <th className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Article
              </th>
              <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Qté
              </th>
              <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Prix unit.
              </th>
              <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-xs text-ink-subtle"
                >
                  Ajoutez des lignes pour visualiser le détail de la facture.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 text-ink">
                    {item.description.trim() || (
                      <span className="italic text-ink-subtle">
                        Description de la prestation...
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right text-ink-label tabular-nums whitespace-nowrap">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right text-ink-label tabular-nums whitespace-nowrap">
                    {formatAmount(item.unitPrice)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium text-ink tabular-nums whitespace-nowrap">
                    {formatAmount(item.lineTotal)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-5 flex justify-end print-avoid-break">
        <div className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex items-center justify-between text-ink-label">
            <span>Sous-total</span>
            <span className="tabular-nums font-medium">{formatAmount(subtotal)}</span>
          </div>

          {discountAmount > 0 ? (
            <div className="flex items-center justify-between text-status-paidText">
              <span>Remise</span>
              <span className="tabular-nums font-medium">
                -{formatAmount(discountAmount)}
              </span>
            </div>
          ) : null}

          <div className="flex items-center justify-between text-ink-label">
            <span>{vatExempt ? "TVA (Exonérée)" : `TVA (${vatRate}%)`}</span>
            <span className="tabular-nums font-medium">{formatAmount(taxAmount)}</span>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-2.5 text-base font-semibold text-ink">
            <span>Total TTC</span>
            <span className="tabular-nums">{formatFCFA(total)}</span>
          </div>

          {amountPaid > 0 ? (
            <>
              <div className="flex items-center justify-between text-xs text-status-paidText">
                <span>Déjà payé</span>
                <span className="tabular-nums font-medium">
                  {formatFCFA(amountPaid)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span>Reste à payer</span>
                <span className="tabular-nums">{formatFCFA(effectiveBalance)}</span>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Notes & Payment Methods */}
      <div className="mt-6 border-t border-line-subtle pt-4 space-y-3">
        {notes ? (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Notes
            </p>
            <p className="mt-1 whitespace-pre-line text-xs text-ink-label">
              {notes}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-ink-label">Paiement :</span>
            {company.paymentMethods.map((method) => (
              <span
                key={method}
                className="rounded border border-brand-border bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand-hover"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-ink-subtle">{company.footerNote}</p>
      </div>
    </div>
  );
}
