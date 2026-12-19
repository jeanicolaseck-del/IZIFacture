import { addDays, format } from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Parses an ISO date string (YYYY-MM-DD) as a local Date at midnight
 * without UTC timezone shift.
 */
export function parseISODate(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) {
    return new Date(NaN);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) or Date into "jj/mm/aaaa".
 */
export function formatDateFR(input: string | Date): string {
  const date = typeof input === "string" ? parseISODate(input) : input;
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return format(date, "dd/MM/yyyy", { locale: fr });
}

/**
 * Formats a Date as YYYY-MM-DD in local time.
 */
export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO(): string {
  return toISODate(new Date());
}

/**
 * Adds a payment term (e.g., 0, 15, 30, 45 days) to an issue date (YYYY-MM-DD).
 */
export function addPaymentTermDays(issueDateISO: string, days: number): string {
  const base = parseISODate(issueDateISO);
  if (Number.isNaN(base.getTime())) {
    return issueDateISO;
  }
  return toISODate(addDays(base, Math.max(0, Math.round(days))));
}

/**
 * Computes the number of days overdue relative to referenceDateISO (default: today).
 * Returns 0 if not overdue.
 */
export function getDaysOverdue(dueDateISO: string, referenceDateISO = getTodayISO()): number {
  const due = parseISODate(dueDateISO);
  const ref = parseISODate(referenceDateISO);
  if (Number.isNaN(due.getTime()) || Number.isNaN(ref.getTime())) {
    return 0;
  }
  const diffMs = ref.getTime() - due.getTime();
  if (diffMs <= 0) {
    return 0;
  }
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export const PAYMENT_TERM_PRESETS = [
  { label: "À réception", days: 0 },
  { label: "15 jours", days: 15 },
  { label: "30 jours", days: 30 },
  { label: "45 jours", days: 45 },
] as const;
