import { requireAuthUser } from "@/lib/supabase/server";
import type { Database, Json } from "@/types/database";
import type {
  Client,
  Company,
  DiscountType,
  EffectiveInvoiceStatus,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentMethod,
  StoredInvoiceStatus,
} from "@/types";

type CompanyRow = Database["public"]["Tables"]["companies"]["Row"];
type ClientRow = Database["public"]["Tables"]["clients"]["Row"];
type InvoiceViewRow = Database["public"]["Views"]["invoices_view"]["Row"];
type InvoiceItemRow = Database["public"]["Tables"]["invoice_items"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

const ALLOWED_PAYMENT_METHODS: Set<string> = new Set([
  "Wave",
  "Orange Money",
  "MTN MoMo",
  "Virement bancaire",
  "Espèces",
]);

function mapPaymentMethods(raw: Json | null): PaymentMethod[] {
  if (!Array.isArray(raw)) {
    return ["Wave", "Orange Money", "Virement bancaire"];
  }
  const filtered = raw.filter(
    (item): item is PaymentMethod =>
      typeof item === "string" && ALLOWED_PAYMENT_METHODS.has(item)
  );
  return filtered.length > 0 ? filtered : ["Wave"];
}

function mapCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    city: row.city,
    country: row.country,
    phone: row.phone,
    email: row.email,
    taxId: row.tax_id ?? undefined,
    logoPath: row.logo_path,
    vatRate: Number(row.vat_rate),
    invoicePrefix: row.invoice_prefix,
    nextNumber: row.next_number,
    defaultTermsDays: row.default_terms_days,
    footerNote: row.footer_note,
    paymentMethods: mapPaymentMethods(row.payment_methods),
  };
}

function mapClient(row: ClientRow): Client {
  return {
    id: row.id,
    companyId: row.company_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    country: row.country,
    taxId: row.tax_id ?? undefined,
    archivedAt: row.archived_at,
    createdAt: row.created_at.slice(0, 10),
  };
}

function mapInvoiceItem(row: InvoiceItemRow): InvoiceItem {
  return {
    id: row.id,
    position: row.position,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
  };
}

function mapPayment(row: PaymentRow): Payment {
  const method: PaymentMethod = ALLOWED_PAYMENT_METHODS.has(row.method)
    ? (row.method as PaymentMethod)
    : "Wave";

  return {
    id: row.id,
    invoiceId: row.invoice_id,
    amount: Number(row.amount),
    paidOn: row.paid_on,
    method,
    reference: row.reference ?? undefined,
  };
}

function mapInvoice(
  row: InvoiceViewRow,
  items: InvoiceItem[] = [],
  payments: Payment[] = []
): Invoice {
  const storedStatus = (row.status ?? "draft") as StoredInvoiceStatus;
  const effectiveStatus = (row.effective_status ?? storedStatus) as EffectiveInvoiceStatus;
  const discountType = (row.discount_type ?? "amount") as DiscountType;

  return {
    id: row.id ?? "",
    companyId: row.company_id ?? "",
    clientId: row.client_id ?? "",
    clientName: row.client_name ?? "",
    clientCity: row.client_city ?? undefined,
    number: row.number,
    status: storedStatus,
    effectiveStatus,
    issueDate: row.issue_date ?? "",
    dueDate: row.due_date ?? "",
    discountType,
    discountValue: Number(row.discount_value ?? 0),
    vatRate: Number(row.vat_rate ?? 18),
    vatExempt: Boolean(row.vat_exempt),
    subtotal: Number(row.subtotal ?? 0),
    discountAmount: Number(row.discount_amount ?? 0),
    taxAmount: Number(row.tax_amount ?? 0),
    total: Number(row.total ?? 0),
    amountPaid: Number(row.amount_paid ?? 0),
    balanceDue: Number(row.balance_due ?? 0),
    notes: row.notes ?? undefined,
    items,
    payments,
    sentAt: row.sent_at,
    paidAt: row.paid_at,
    createdAt: (row.created_at ?? "").slice(0, 10),
  };
}

export async function getStoreCompany(): Promise<Company> {
  const { supabase, user } = await requireAuthUser();

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Erreur chargement entreprise : ${error.message}`);
  }

  if (data) {
    return mapCompany(data);
  }

  // Fallback creation if user existed prior to trigger setup
  const metaName =
    typeof user.user_metadata?.company_name === "string" &&
    user.user_metadata.company_name.trim()
      ? user.user_metadata.company_name.trim()
      : user.email?.split("@")[0] || "Mon Entreprise";

  const { data: created, error: createError } = await supabase
    .from("companies")
    .insert({
      owner_id: user.id,
      name: metaName,
      email: user.email ?? "",
    })
    .select("*")
    .single();

  if (createError || !created) {
    throw new Error(
      `Impossible d'initialiser l'entreprise : ${createError?.message ?? "inconnue"}`
    );
  }

  return mapCompany(created);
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

export async function updateStoreCompany(
  input: UpdateCompanyInput
): Promise<Company> {
  const { supabase, user } = await requireAuthUser();
  const current = await getStoreCompany();

  const cleanPrefix = input.invoicePrefix.trim().toUpperCase() || "FAC";
  const safeVat = Math.min(100, Math.max(0, Number(input.vatRate) || 0));
  const safeTerms = Math.min(
    365,
    Math.max(0, Math.round(Number(input.defaultTermsDays) || 0))
  );

  const { data, error } = await supabase
    .from("companies")
    .update({
      name: input.name.trim(),
      address: input.address.trim(),
      city: input.city.trim() || "Dakar",
      country: input.country.trim() || "Sénégal",
      phone: input.phone.trim(),
      email: input.email.trim(),
      tax_id: input.taxId?.trim() || null,
      logo_path:
        input.logoPath !== undefined ? input.logoPath : current.logoPath ?? null,
      vat_rate: safeVat,
      invoice_prefix: cleanPrefix,
      default_terms_days: safeTerms,
      footer_note: input.footerNote.trim(),
      payment_methods:
        input.paymentMethods.length > 0 ? input.paymentMethods : ["Wave"],
    })
    .eq("id", current.id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Impossible de mettre à jour les paramètres : ${error?.message ?? "erreur"}`
    );
  }

  return mapCompany(data);
}

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
  "image/webp": "webp",
};

export async function uploadCompanyLogo(file: File): Promise<string> {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new Error("Format invalide (PNG, JPG, SVG ou WebP uniquement).");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Le logo ne doit pas dépasser 2 Mo.");
  }

  const { supabase, user } = await requireAuthUser();
  const company = await getStoreCompany();
  const objectPath = `${company.id}/logo.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("logos")
    .upload(objectPath, new Uint8Array(arrayBuffer), {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Échec de l'envoi du logo : ${uploadError.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("logos").getPublicUrl(objectPath);

  const versionedUrl = `${publicUrl}?v=${Date.now()}`;

  const { error: updateErr } = await supabase
    .from("companies")
    .update({ logo_path: versionedUrl })
    .eq("id", company.id)
    .eq("owner_id", user.id);

  if (updateErr) {
    throw new Error(`Logo envoyé mais profil non mis à jour : ${updateErr.message}`);
  }

  return versionedUrl;
}

export async function listClients(search?: string): Promise<Client[]> {
  const { supabase } = await requireAuthUser();
  const company = await getStoreCompany();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("company_id", company.id)
    .is("archived_at", null)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Erreur chargement clients : ${error.message}`);
  }

  const clients = (data ?? []).map(mapClient);
  const query = search?.trim().toLowerCase();
  if (!query) return clients;

  return clients.filter(
    (c) =>
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query) ||
      c.city.toLowerCase().includes(query)
  );
}

export async function getClientById(id: string): Promise<Client | null> {
  const { supabase } = await requireAuthUser();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  return mapClient(data);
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

export async function upsertClient(input: UpsertClientInput): Promise<Client> {
  const { supabase } = await requireAuthUser();
  const company = await getStoreCompany();

  if (input.id) {
    const { data, error } = await supabase
      .from("clients")
      .update({
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        city: input.city?.trim() || "Dakar",
        country: input.country?.trim() || company.country,
        tax_id: input.taxId?.trim() || null,
      })
      .eq("id", input.id)
      .eq("company_id", company.id)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(
        `Impossible de modifier ce client : ${error?.message ?? "introuvable"}`
      );
    }
    return mapClient(data);
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      company_id: company.id,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      city: input.city?.trim() || "Dakar",
      country: input.country?.trim() || company.country,
      tax_id: input.taxId?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Impossible d'ajouter ce client : ${error?.message ?? "erreur"}`
    );
  }

  return mapClient(data);
}

export async function deleteClientById(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAuthUser();
  const company = await getStoreCompany();

  const { count, error: countErr } = await supabase
    .from("invoices")
    .select("id", { count: "exact", head: true })
    .eq("company_id", company.id)
    .eq("client_id", id)
    .neq("status", "draft");

  if (countErr) {
    return { ok: false, error: countErr.message };
  }

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      error:
        "Impossible de supprimer un client ayant des factures émises ou payées.",
    };
  }

  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)
    .eq("company_id", company.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export interface ListInvoicesFilters {
  status?: EffectiveInvoiceStatus | "all";
  search?: string;
  clientId?: string;
}

export async function listInvoices(
  filters?: ListInvoicesFilters
): Promise<Invoice[]> {
  const { supabase } = await requireAuthUser();
  const company = await getStoreCompany();

  let query = supabase
    .from("invoices_view")
    .select("*")
    .eq("company_id", company.id)
    .order("issue_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters?.clientId) {
    query = query.eq("client_id", filters.clientId);
  }

  if (filters?.status && filters.status !== "all") {
    query = query.eq("effective_status", filters.status);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Erreur chargement factures : ${error.message}`);
  }

  let invoices = (data ?? []).map((row) => mapInvoice(row));

  const search = filters?.search?.trim().toLowerCase();
  if (search) {
    invoices = invoices.filter(
      (inv) =>
        inv.clientName.toLowerCase().includes(search) ||
        (inv.number ?? "brouillon").toLowerCase().includes(search)
    );
  }

  return invoices;
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const { supabase } = await requireAuthUser();

  const { data: viewRow, error: viewErr } = await supabase
    .from("invoices_view")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (viewErr || !viewRow) {
    return null;
  }

  const [{ data: itemsRows }, { data: paymentRows }] = await Promise.all([
    supabase
      .from("invoice_items")
      .select("*")
      .eq("invoice_id", id)
      .order("position", { ascending: true }),
    supabase
      .from("payments")
      .select("*")
      .eq("invoice_id", id)
      .order("paid_on", { ascending: false }),
  ]);

  return mapInvoice(
    viewRow,
    (itemsRows ?? []).map(mapInvoiceItem),
    (paymentRows ?? []).map(mapPayment)
  );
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

export async function saveInvoice(input: SaveInvoiceInput): Promise<Invoice> {
  const { supabase } = await requireAuthUser();

  const payload = {
    id: input.id ?? null,
    client_id: input.clientId,
    issue_date: input.issueDate,
    due_date: input.dueDate,
    discount_type: input.discountType ?? "amount",
    discount_value: input.discountValue ?? 0,
    vat_rate: input.vatRate ?? null,
    vat_exempt: Boolean(input.vatExempt),
    notes: input.notes ?? null,
    action: input.action,
    items: input.items.map((item) => ({
      description: item.description.trim(),
      quantity: item.quantity,
      unit_price: Math.round(item.unitPrice),
    })),
  };

  const { data: invoiceId, error } = await supabase.rpc("save_invoice", {
    payload,
  });

  if (error || !invoiceId) {
    throw new Error(error?.message ?? "Impossible d'enregistrer la facture.");
  }

  const saved = await getInvoiceById(invoiceId);
  if (!saved) {
    throw new Error("Facture enregistrée mais introuvable lors de la relecture.");
  }

  return saved;
}

export async function setInvoiceStatus(
  id: string,
  newStatus: StoredInvoiceStatus
): Promise<Invoice> {
  const { supabase } = await requireAuthUser();

  const { error } = await supabase.rpc("set_invoice_status", {
    p_invoice_id: id,
    p_status: newStatus,
  });

  if (error) {
    throw new Error(error.message);
  }

  const updated = await getInvoiceById(id);
  if (!updated) {
    throw new Error("Facture introuvable après mise à jour.");
  }

  return updated;
}

export async function deleteInvoiceById(id: string): Promise<boolean> {
  const { supabase } = await requireAuthUser();
  const company = await getStoreCompany();

  const { error, count } = await supabase
    .from("invoices")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("company_id", company.id);

  if (error) {
    throw new Error(error.message);
  }

  return (count ?? 0) > 0;
}
