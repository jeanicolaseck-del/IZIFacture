import { computeLineTotal } from "@/lib/money";
import { getTodayISO } from "@/lib/dates";
import type {
  DiscountType,
  EffectiveInvoiceStatus,
  StoredInvoiceStatus,
} from "@/types";

export interface InvoiceLineInput {
  quantity: number;
  unitPrice: number;
}

export interface ComputeTotalsInput {
  items: InvoiceLineInput[];
  discountType?: DiscountType;
  discountValue?: number;
  vatRate?: number;
  vatExempt?: boolean;
  amountPaid?: number;
}

export interface ComputeTotalsResult {
  lineTotals: number[];
  subtotal: number;
  discountAmount: number;
  taxableBase: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
}

/**
 * Deterministic integer FCFA calculation for invoices.
 * Mirrors the server-side SQL calculation rules.
 */
export function computeTotals(input: ComputeTotalsInput): ComputeTotalsResult {
  const lineTotals = input.items.map((item) =>
    computeLineTotal(item.quantity, item.unitPrice)
  );
  const subtotal = lineTotals.reduce((acc, value) => acc + value, 0);

  const discountType = input.discountType ?? "amount";
  const rawDiscount = Math.max(0, input.discountValue ?? 0);

  let discountAmount = 0;
  if (discountType === "percent") {
    const boundedPct = Math.min(100, rawDiscount);
    discountAmount = Math.round(subtotal * (boundedPct / 100));
  } else {
    discountAmount = Math.round(rawDiscount);
  }
  discountAmount = Math.min(subtotal, Math.max(0, discountAmount));

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const vatRate = input.vatExempt ? 0 : Math.max(0, input.vatRate ?? 18);
  const taxAmount = input.vatExempt ? 0 : Math.round(taxableBase * (vatRate / 100));
  const total = taxableBase + taxAmount;

  const amountPaid = Math.min(total, Math.max(0, Math.round(input.amountPaid ?? 0)));
  const balanceDue = Math.max(0, total - amountPaid);

  return {
    lineTotals,
    subtotal,
    discountAmount,
    taxableBase,
    taxAmount,
    total,
    amountPaid,
    balanceDue,
  };
}

/**
 * Derives effective invoice status without needing a cron job.
 * A sent (or partially paid) invoice past its due date is "overdue".
 */
export function getEffectiveStatus(
  status: StoredInvoiceStatus,
  dueDateISO: string,
  referenceDateISO = getTodayISO()
): EffectiveInvoiceStatus {
  if (status === "sent" && dueDateISO < referenceDateISO) {
    return "overdue";
  }
  return status;
}

export const STATUS_LABELS: Record<EffectiveInvoiceStatus, string> = {
  paid: "Payée",
  sent: "Envoyée",
  draft: "Brouillon",
  overdue: "En retard",
  cancelled: "Annulée",
};
