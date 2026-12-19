const fcfaFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/**
 * Formats an integer amount with French thousand separators (e.g. "1 350 000")
 * without currency suffix. Normalizes narrow non-breaking spaces (U+202F) to U+00A0.
 */
export function formatAmount(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.round(amount) : 0;
  return fcfaFormatter.format(safeInt).replace(/\u202F/g, "\u00A0");
}

/**
 * Formats an integer FCFA amount as "250 000 FCFA".
 */
export function formatFCFA(amount: number): string {
  return `${formatAmount(amount)}\u00A0FCFA`;
}

/**
 * Formats a compact integer FCFA amount for dense UI contexts if needed,
 * while keeping full precision readable.
 */
export function formatFCFAPlain(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${fcfaFormatter.format(safeInt).replace(/\u202F/g, " ")} FCFA`;
}

/**
 * Computes a single line item total in integer FCFA.
 * Supports decimal quantities (e.g. 1.5 days * 40 000 = 60 000).
 */
export function computeLineTotal(quantity: number, unitPrice: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) {
    return 0;
  }
  const safeQty = Math.max(0, quantity);
  const safePrice = Math.max(0, Math.round(unitPrice));
  return Math.round(safeQty * safePrice);
}
