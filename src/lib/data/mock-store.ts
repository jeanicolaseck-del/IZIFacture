import { computeTotals, getEffectiveStatus } from "@/lib/invoice";
import { getTodayISO } from "@/lib/dates";
import { MOCK_CLIENTS, MOCK_COMPANY, getMockInvoices } from "@/lib/data/mock";
import type {
  Client,
  Company,
  DiscountType,
  EffectiveInvoiceStatus,
  Invoice,
  InvoiceItem,
  PaymentMethod,
  StoredInvoiceStatus,
} from "@/types";

interface MockStore {
  company: Company;
  clients: Client[];
  invoices: Invoice[];
}

declare global {
  // eslint-disable-next-line no-var
  var __izifactureMockStore: MockStore | undefined;
}

function getStore(): MockStore {
  if (!globalThis.__izifactureMockStore) {
    globalThis.__izifactureMockStore = {
      company: { ...MOCK_COMPANY },
      clients: MOCK_CLIENTS.map((c) => ({ ...c })),
      invoices: getMockInvoices(new Date()),
    };
  }
  return globalThis.__izifactureMockStore;
}

function refreshInvoiceComputedFields(invoice: Invoice): Invoice {
  const todayISO = getTodayISO();
  return {
    ...invoice,
    effectiveStatus: getEffectiveStatus(invoice.status, invoice.dueDate, todayISO),
  };
}

export function getStoreCompany(): Company {
  const c = getStore().company;
  return { ...c, paymentMethods: [...c.paymentMethods] };
}

export interface UpdateCompanyInput {
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  taxId?: string;
  logoPath?: string | null;
  vatRate: number;
  invoicePrefix: string;
  defaultTermsDays: number;
  footerNote: string;
  paymentMethods: PaymentMethod[];
}

export function updateStoreCompany(input: UpdateCompanyInput): Company {
  const store = getStore();
  const cleanName = input.name.trim();
  if (!cleanName) {
    throw new Error("Le nom de l'entreprise est obligatoire.");
  }

  const cleanPrefix = input.invoicePrefix.trim().toUpperCase() || "FAC";
  const safeVat = Math.min(100, Math.max(0, Number(input.vatRate) || 0));
  const safeTerms = Math.min(365, Math.max(0, Math.round(Number(input.defaultTermsDays) || 0)));

  store.company = {
    ...store.company,
    name: cleanName,
    address: input.address.trim(),
    city: input.city.trim(),
    country: input.country.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    taxId: input.taxId?.trim() || undefined,
    logoPath: input.logoPath !== undefined ? input.logoPath : store.company.logoPath,
    vatRate: safeVat,
    invoicePrefix: cleanPrefix,
    defaultTermsDays: safeTerms,
    footerNote: input.footerNote.trim(),
    paymentMethods:
      input.paymentMethods.length > 0 ? [...input.paymentMethods] : ["Wave"],
  };

  return getStoreCompany();
}

export function listClients(search?: string): Client[] {
  const store = getStore();
  const active = store.clients.filter((c) => !c.archivedAt);
  const query = search?.trim().toLowerCase();
  if (!query) {
    return [...active].sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }
  return active
    .filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.city.toLowerCase().includes(query)
    )
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export function getClientById(id: string): Client | null {
  return getStore().clients.find((c) => c.id === id) ?? null;
}

export interface UpsertClientInput {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  country?: string;
  taxId?: string;
}

export function upsertClient(input: UpsertClientInput): Client {
  const store = getStore();
  const cleanName = input.name.trim();
  if (!cleanName) {
    throw new Error("Le nom du client est obligatoire.");
  }

  if (input.id) {
    const idx = store.clients.findIndex((c) => c.id === input.id);
    if (idx === -1) {
      throw new Error("Client introuvable.");
    }
    const updated: Client = {
      ...store.clients[idx],
      name: cleanName,
      email: input.email.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      city: input.city?.trim() || store.clients[idx].city,
      country: input.country?.trim() || store.clients[idx].country,
      taxId: input.taxId?.trim() || undefined,
    };
    store.clients[idx] = updated;

    // Keep clientName synced in existing mock invoices
    store.invoices = store.invoices.map((inv) =>
      inv.clientId === updated.id
        ? { ...inv, clientName: updated.name, clientCity: updated.city }
        : inv
    );

    return updated;
  }

  const created: Client = {
    id: `cli_${Date.now().toString(36)}`,
    companyId: store.company.id,
    name: cleanName,
    email: input.email.trim(),
    phone: input.phone.trim(),
    address: input.address.trim(),
    city: input.city?.trim() || "Dakar",
    country: input.country?.trim() || store.company.country,
    taxId: input.taxId?.trim() || undefined,
    createdAt: getTodayISO(),
  };

  store.clients.unshift(created);
  return created;
}

export function deleteClientById(id: string): { ok: boolean; error?: string } {
  const store = getStore();
  const hasIssuedInvoices = store.invoices.some(
    (inv) => inv.clientId === id && inv.status !== "draft"
  );
  if (hasIssuedInvoices) {
    return {
      ok: false,
      error:
        "Impossible de supprimer un client ayant des factures émises ou payées.",
    };
  }
  store.clients = store.clients.filter((c) => c.id !== id);
  store.invoices = store.invoices.filter((inv) => inv.clientId !== id);
  return { ok: true };
}

export interface ListInvoicesFilters {
  status?: EffectiveInvoiceStatus | "all";
  search?: string;
  clientId?: string;
}

export function listInvoices(filters?: ListInvoicesFilters): Invoice[] {
  const store = getStore();
  let result = store.invoices.map(refreshInvoiceComputedFields);

  if (filters?.clientId) {
    result = result.filter((inv) => inv.clientId === filters.clientId);
  }

  if (filters?.status && filters.status !== "all") {
    result = result.filter((inv) => inv.effectiveStatus === filters.status);
  }

  const query = filters?.search?.trim().toLowerCase();
  if (query) {
    result = result.filter(
      (inv) =>
        inv.clientName.toLowerCase().includes(query) ||
        (inv.number ?? "brouillon").toLowerCase().includes(query)
    );
  }

  return result.sort((a, b) => b.issueDate.localeCompare(a.issueDate));
}

export function getInvoiceById(id: string): Invoice | null {
  const found = getStore().invoices.find((inv) => inv.id === id);
  return found ? refreshInvoiceComputedFields(found) : null;
}

export interface SaveInvoiceInput {
  id?: string;
  clientId: string;
  issueDate: string;
  dueDate: string;
  discountType?: DiscountType;
  discountValue?: number;
  vatRate?: number;
  vatExempt?: boolean;
  notes?: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  action: "draft" | "send";
}

function allocateNextNumber(company: Company): string {
  const year = new Date().getFullYear();
  const padded = String(company.nextNumber).padStart(4, "0");
  company.nextNumber += 1;
  return `${company.invoicePrefix}-${year}-${padded}`;
}

export function saveInvoice(input: SaveInvoiceInput): Invoice {
  const store = getStore();
  const client = store.clients.find((c) => c.id === input.clientId);
  if (!client) {
    throw new Error("Veuillez sélectionner un client valide.");
  }

  const validItems = input.items.filter((item) => item.description.trim() !== "");
  if (validItems.length === 0) {
    throw new Error("Ajoutez au moins une ligne de facture avec une description.");
  }

  const existingIndex = input.id
    ? store.invoices.findIndex((inv) => inv.id === input.id)
    : -1;
  const existing = existingIndex >= 0 ? store.invoices[existingIndex] : null;

  const vatRate = input.vatRate ?? store.company.vatRate;
  const amountPaid = existing?.amountPaid ?? 0;

  const totals = computeTotals({
    items: validItems.map((i) => ({
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
    discountType: input.discountType ?? "amount",
    discountValue: input.discountValue ?? 0,
    vatRate,
    vatExempt: Boolean(input.vatExempt),
    amountPaid,
  });

  const nextStatus: StoredInvoiceStatus =
    input.action === "send"
      ? existing?.status === "paid"
        ? "paid"
        : "sent"
      : existing?.status && existing.status !== "draft"
        ? existing.status
        : "draft";

  let nextNumber = existing?.number ?? null;
  if (nextStatus !== "draft" && !nextNumber) {
    nextNumber = allocateNextNumber(store.company);
  }

  const invoiceId = existing?.id ?? `inv_${Date.now().toString(36)}`;
  const todayISO = getTodayISO();

  const items: InvoiceItem[] = validItems.map((item, idx) => ({
    id: `${invoiceId}_item_${idx + 1}`,
    position: idx + 1,
    description: item.description.trim(),
    quantity: item.quantity,
    unitPrice: Math.round(item.unitPrice),
    lineTotal: totals.lineTotals[idx],
  }));

  const saved: Invoice = {
    id: invoiceId,
    companyId: store.company.id,
    clientId: client.id,
    clientName: client.name,
    clientCity: client.city,
    number: nextNumber,
    status: nextStatus,
    effectiveStatus: getEffectiveStatus(nextStatus, input.dueDate, todayISO),
    issueDate: input.issueDate,
    dueDate: input.dueDate,
    discountType: input.discountType ?? "amount",
    discountValue: input.discountValue ?? 0,
    vatRate,
    vatExempt: Boolean(input.vatExempt),
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    total: totals.total,
    amountPaid: totals.amountPaid,
    balanceDue: totals.balanceDue,
    notes: input.notes?.trim() || undefined,
    items,
    payments: existing?.payments ?? [],
    sentAt: nextStatus !== "draft" ? existing?.sentAt ?? todayISO : null,
    paidAt: nextStatus === "paid" ? existing?.paidAt ?? todayISO : null,
    createdAt: existing?.createdAt ?? todayISO,
  };

  if (existingIndex >= 0) {
    store.invoices[existingIndex] = saved;
  } else {
    store.invoices.unshift(saved);
  }

  return saved;
}

export function setInvoiceStatus(
  id: string,
  newStatus: StoredInvoiceStatus
): Invoice {
  const store = getStore();
  const idx = store.invoices.findIndex((inv) => inv.id === id);
  if (idx === -1) {
    throw new Error("Facture introuvable.");
  }

  const current = store.invoices[idx];
  const todayISO = getTodayISO();
  let nextNumber = current.number;
  if (newStatus !== "draft" && !nextNumber) {
    nextNumber = allocateNextNumber(store.company);
  }

  const amountPaid =
    newStatus === "paid"
      ? current.total
      : newStatus === "sent" || newStatus === "draft"
        ? 0
        : current.amountPaid;

  const balanceDue = Math.max(0, current.total - amountPaid);

  const updated: Invoice = {
    ...current,
    number: nextNumber,
    status: newStatus,
    effectiveStatus: getEffectiveStatus(newStatus, current.dueDate, todayISO),
    amountPaid,
    balanceDue,
    sentAt: newStatus !== "draft" ? current.sentAt ?? todayISO : null,
    paidAt: newStatus === "paid" ? todayISO : null,
    payments:
      newStatus === "paid" && current.payments.length === 0
        ? [
            {
              id: `${current.id}_pay_auto`,
              invoiceId: current.id,
              amount: current.total,
              paidOn: todayISO,
              method: "Wave",
              reference: `REG-${nextNumber ?? current.id}`,
            },
          ]
        : newStatus === "sent" || newStatus === "draft"
          ? []
          : current.payments,
  };

  store.invoices[idx] = updated;
  return updated;
}

export function deleteInvoiceById(id: string): boolean {
  const store = getStore();
  const before = store.invoices.length;
  store.invoices = store.invoices.filter((inv) => inv.id !== id);
  return store.invoices.length < before;
}
