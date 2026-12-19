export type StoredInvoiceStatus = "draft" | "sent" | "paid" | "cancelled";
export type EffectiveInvoiceStatus = StoredInvoiceStatus | "overdue";
export type DiscountType = "amount" | "percent";
export type InvoiceMode = "standard" | "split" | "recurring";
export type DashboardPeriod = "month" | "quarter" | "year";

export type PaymentMethod =
  | "Wave"
  | "Orange Money"
  | "MTN MoMo"
  | "Virement bancaire"
  | "Espèces";

export interface Company {
  id: string;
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
  nextNumber: number;
  defaultTermsDays: number;
  footerNote: string;
  paymentMethods: PaymentMethod[];
}

export interface Client {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId?: string;
  archivedAt?: string | null;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  position: number;
  description: string;
  quantity: number;
  unitPrice: number; // integer FCFA
  lineTotal: number; // integer FCFA
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number; // integer FCFA
  paidOn: string; // YYYY-MM-DD
  method: PaymentMethod;
  reference?: string;
}

export interface Invoice {
  id: string;
  companyId: string;
  clientId: string;
  clientName: string;
  clientCity?: string;
  number: string | null;
  status: StoredInvoiceStatus;
  effectiveStatus: EffectiveInvoiceStatus;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  discountType: DiscountType;
  discountValue: number;
  vatRate: number;
  vatExempt: boolean;
  subtotal: number; // integer FCFA
  discountAmount: number; // integer FCFA
  taxAmount: number; // integer FCFA
  total: number; // integer FCFA
  amountPaid: number; // integer FCFA
  balanceDue: number; // integer FCFA
  notes?: string;
  items: InvoiceItem[];
  payments: Payment[];
  sentAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
}

export interface DashboardStats {
  period: DashboardPeriod;
  invoiceCount: number;
  totalBilled: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  overdueCount: number;
  paidCount: number;
  sentCount: number;
  draftCount: number;
  collectionRate: number; // 0-100
}
