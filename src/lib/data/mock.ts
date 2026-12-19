import { subDays, format } from "date-fns";
import { computeTotals, getEffectiveStatus, type InvoiceLineInput } from "@/lib/invoice";
import { parseISODate } from "@/lib/dates";
import type {
  Client,
  Company,
  DashboardPeriod,
  DashboardStats,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentMethod,
  StoredInvoiceStatus,
} from "@/types";

export const MOCK_COMPANY: Company = {
  id: "comp_ndar_01",
  name: "Studio Ndar Digital",
  address: "14 Rue Carnot, Plateau",
  city: "Dakar",
  country: "Sénégal",
  phone: "+221 77 642 18 90",
  email: "facturation@studiondar.sn",
  taxId: "NINEA 008492174 2G3",
  logoPath: null,
  vatRate: 18,
  invoicePrefix: "FAC",
  nextNumber: 24,
  defaultTermsDays: 15,
  footerNote:
    "Merci pour votre confiance. Règlement par Wave, Orange Money ou virement bancaire sous 15 jours.",
  paymentMethods: ["Wave", "Orange Money", "Virement bancaire"],
};

export const MOCK_CLIENTS: Client[] = [
  {
    id: "cli_01",
    companyId: MOCK_COMPANY.id,
    name: "Teranga Tech SARL",
    email: "comptabilite@terangatech.sn",
    phone: "+221 77 412 33 10",
    address: "Immeuble Fayçal, Almadies",
    city: "Dakar",
    country: "Sénégal",
    taxId: "NINEA 009182736",
    createdAt: "2026-01-12",
  },
  {
    id: "cli_02",
    companyId: MOCK_COMPANY.id,
    name: "Ivoire Agro-Industrie",
    email: "finance@ivoireagro.ci",
    phone: "+225 07 08 45 21 19",
    address: "Boulevard Lagunaire, Plateau",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    taxId: "CI-ABJ-2024-B-1182",
    createdAt: "2026-02-04",
  },
  {
    id: "cli_03",
    companyId: MOCK_COMPANY.id,
    name: "Atelier Sunu Design",
    email: "aminata@sunudesign.sn",
    phone: "+221 78 521 09 44",
    address: "Sacré-Cœur 3, Villa 88",
    city: "Dakar",
    country: "Sénégal",
    createdAt: "2026-03-19",
  },
  {
    id: "cli_04",
    companyId: MOCK_COMPANY.id,
    name: "Clinique du Plateau",
    email: "direction@cliniqueplateau.ci",
    phone: "+225 05 44 19 82 00",
    address: "Rue des Jardins, Cocody",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    taxId: "CI-ABJ-2021-A-4920",
    createdAt: "2026-04-08",
  },
  {
    id: "cli_05",
    companyId: MOCK_COMPANY.id,
    name: "Logistique Atlantique SA",
    email: "achats@logatlantique.sn",
    phone: "+221 33 821 44 09",
    address: "Zone Portuaire, Mole 2",
    city: "Dakar",
    country: "Sénégal",
    taxId: "NINEA 004512981",
    createdAt: "2026-05-15",
  },
  {
    id: "cli_06",
    companyId: MOCK_COMPANY.id,
    name: "Boulangerie Le Baobab",
    email: "contact@lebaobab.sn",
    phone: "+221 76 310 55 72",
    address: "Avenue Jean Mermoz",
    city: "Saint-Louis",
    country: "Sénégal",
    createdAt: "2026-06-22",
  },
  {
    id: "cli_07",
    companyId: MOCK_COMPANY.id,
    name: "Lagune Énergie CI",
    email: "factures@lagune-energie.ci",
    phone: "+225 01 42 78 90 11",
    address: "Zone 4C, Marcory",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    taxId: "CI-ABJ-2023-B-7741",
    createdAt: "2026-07-10",
  },
  {
    id: "cli_08",
    companyId: MOCK_COMPANY.id,
    name: "Cabinet Diop & Associés",
    email: "m.diop@cabinetdiop.sn",
    phone: "+221 77 509 12 88",
    address: "Place de l'Indépendance",
    city: "Dakar",
    country: "Sénégal",
    taxId: "NINEA 006731092",
    createdAt: "2026-08-03",
  },
  {
    id: "cli_09",
    companyId: MOCK_COMPANY.id,
    name: "Sénégal Équipements Pro",
    email: "commandes@senequip.sn",
    phone: "+221 33 845 71 20",
    address: "Route de Rufisque, Km 7",
    city: "Dakar",
    country: "Sénégal",
    taxId: "NINEA 005194022",
    createdAt: "2026-08-19",
  },
  {
    id: "cli_10",
    companyId: MOCK_COMPANY.id,
    name: "Ébène Distribution CI",
    email: "compta@ebenedistrib.ci",
    phone: "+225 07 79 34 11 08",
    address: "Rue des Brasseurs, Treichville",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    taxId: "CI-ABJ-2022-B-6631",
    createdAt: "2026-09-02",
  },
  {
    id: "cli_11",
    companyId: MOCK_COMPANY.id,
    name: "Sahel Solaire Ingénierie",
    email: "contact@sahelsolaire.ml",
    phone: "+223 76 18 44 90",
    address: "ACI 2000, Rue 312",
    city: "Bamako",
    country: "Mali",
    taxId: "NIF 084112940-M",
    createdAt: "2026-09-14",
  },
  {
    id: "cli_12",
    companyId: MOCK_COMPANY.id,
    name: "Hôtel Les Filaos",
    email: "gestion@lesfilaos.sn",
    phone: "+221 77 298 63 14",
    address: "Route de la Corniche",
    city: "Saly",
    country: "Sénégal",
    createdAt: "2026-09-27",
  },
  {
    id: "cli_13",
    companyId: MOCK_COMPANY.id,
    name: "Faso Bâtiment & TP",
    email: "tresorerie@fasobtp.bf",
    phone: "+226 70 41 25 83",
    address: "Avenue Kwame Nkrumah",
    city: "Ouagadougou",
    country: "Burkina Faso",
    taxId: "IFU 00148291A",
    createdAt: "2026-10-05",
  },
  {
    id: "cli_14",
    companyId: MOCK_COMPANY.id,
    name: "Lomé Maritime Services",
    email: "facturation@lomemaritime.tg",
    phone: "+228 90 33 17 45",
    address: "Boulevard du Mono, Zone Portuaire",
    city: "Lomé",
    country: "Togo",
    taxId: "NIF 1001829472",
    createdAt: "2026-10-18",
  },
  {
    id: "cli_15",
    companyId: MOCK_COMPANY.id,
    name: "Maison Kora Cosmétiques",
    email: "bonjour@maisonkora.sn",
    phone: "+221 78 144 92 01",
    address: "Mermoz Pyrotechnie, Lot 19",
    city: "Dakar",
    country: "Sénégal",
    createdAt: "2026-10-29",
  },
  {
    id: "cli_16",
    companyId: MOCK_COMPANY.id,
    name: "Cotonou Tech Hub",
    email: "admin@cotonoutech.bj",
    phone: "+229 97 62 08 31",
    address: "Quartier Haie Vive",
    city: "Cotonou",
    country: "Bénin",
    taxId: "IFU 3202194810212",
    createdAt: "2026-11-08",
  },
  {
    id: "cli_17",
    companyId: MOCK_COMPANY.id,
    name: "Transports Touba Express",
    email: "direction@toubaexpress.sn",
    phone: "+221 77 830 19 54",
    address: "Boulevard Général De Gaulle",
    city: "Thiès",
    country: "Sénégal",
    taxId: "NINEA 007291844",
    createdAt: "2026-11-21",
  },
  {
    id: "cli_18",
    companyId: MOCK_COMPANY.id,
    name: "Pharmacie du Rond-Point",
    email: "comptes@pharmacierondpoint.ci",
    phone: "+225 05 81 60 27 44",
    address: "Rue des Commerce, Yopougon",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    createdAt: "2026-12-02",
  },
];

interface SeedSpec {
  id: string;
  number: string | null;
  clientId: string;
  status: StoredInvoiceStatus;
  daysAgoIssued: number;
  termDays: number;
  items: { description: string; quantity: number; unitPrice: number }[];
  vatExempt?: boolean;
  discountType?: "amount" | "percent";
  discountValue?: number;
  partialPaidAmount?: number;
  paymentMethod?: PaymentMethod;
}

function buildSeedInvoice(spec: SeedSpec, referenceDate: Date): Invoice {
  const client = MOCK_CLIENTS.find((c) => c.id === spec.clientId) ?? MOCK_CLIENTS[0];
  const issueDateObj = subDays(referenceDate, spec.daysAgoIssued);
  const dueDateObj = subDays(referenceDate, spec.daysAgoIssued - spec.termDays);
  const issueDate = format(issueDateObj, "yyyy-MM-dd");
  const dueDate = format(dueDateObj, "yyyy-MM-dd");
  const todayISO = format(referenceDate, "yyyy-MM-dd");

  const vatRate = MOCK_COMPANY.vatRate;
  const lineInputs: InvoiceLineInput[] = spec.items.map((i) => ({
    quantity: i.quantity,
    unitPrice: i.unitPrice,
  }));

  const preTotals = computeTotals({
    items: lineInputs,
    discountType: spec.discountType,
    discountValue: spec.discountValue,
    vatRate,
    vatExempt: spec.vatExempt,
    amountPaid: 0,
  });

  const amountPaid =
    spec.status === "paid"
      ? preTotals.total
      : Math.min(preTotals.total, spec.partialPaidAmount ?? 0);

  const totals = computeTotals({
    items: lineInputs,
    discountType: spec.discountType,
    discountValue: spec.discountValue,
    vatRate,
    vatExempt: spec.vatExempt,
    amountPaid,
  });

  const items: InvoiceItem[] = spec.items.map((item, idx) => ({
    id: `${spec.id}_item_${idx + 1}`,
    position: idx + 1,
    description: item.description,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: totals.lineTotals[idx],
  }));

  const payments: Payment[] =
    amountPaid > 0
      ? [
          {
            id: `${spec.id}_pay_1`,
            invoiceId: spec.id,
            amount: amountPaid,
            paidOn: issueDate,
            method: spec.paymentMethod ?? "Wave",
            reference: `TX-${spec.id.toUpperCase()}`,
          },
        ]
      : [];

  return {
    id: spec.id,
    companyId: MOCK_COMPANY.id,
    clientId: client.id,
    clientName: client.name,
    clientCity: client.city,
    number: spec.number,
    status: spec.status,
    effectiveStatus: getEffectiveStatus(spec.status, dueDate, todayISO),
    issueDate,
    dueDate,
    discountType: spec.discountType ?? "amount",
    discountValue: spec.discountValue ?? 0,
    vatRate,
    vatExempt: Boolean(spec.vatExempt),
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    total: totals.total,
    amountPaid: totals.amountPaid,
    balanceDue: totals.balanceDue,
    items,
    payments,
    sentAt: spec.status !== "draft" ? issueDate : null,
    paidAt: spec.status === "paid" ? issueDate : null,
    createdAt: issueDate,
  };
}

const SEED_SPECS: SeedSpec[] = [
  {
    id: "inv_23",
    number: "FAC-2026-0023",
    clientId: "cli_01",
    status: "sent",
    daysAgoIssued: 2,
    termDays: 15,
    items: [
      { description: "Refonte interface portail client B2B", quantity: 2, unitPrice: 175000 },
      { description: "Intégration API Wave & Orange Money", quantity: 1, unitPrice: 250000 },
    ],
  },
  {
    id: "inv_22",
    number: null,
    clientId: "cli_03",
    status: "draft",
    daysAgoIssued: 3,
    termDays: 15,
    items: [
      { description: "Direction artistique & charte graphique", quantity: 1, unitPrice: 320000 },
      { description: "Déclinaisons réseaux sociaux (pack 12)", quantity: 1, unitPrice: 95000 },
    ],
  },
  {
    id: "inv_21",
    number: "FAC-2026-0021",
    clientId: "cli_02",
    status: "paid",
    daysAgoIssued: 5,
    termDays: 15,
    paymentMethod: "Virement bancaire",
    items: [
      { description: "Audit performance plateforme e-commerce", quantity: 2, unitPrice: 150000 },
      { description: "Atelier formation équipe produit (1,5 j)", quantity: 1.5, unitPrice: 120000 },
    ],
  },
  {
    id: "inv_20",
    number: "FAC-2026-0020",
    clientId: "cli_05",
    status: "sent",
    daysAgoIssued: 22,
    termDays: 15, // En retard de 7 jours
    items: [
      { description: "Tableau de bord suivi flotte maritime", quantity: 3, unitPrice: 200000 },
      { description: "Maintenance mensuelle infrastructure", quantity: 1, unitPrice: 125000 },
    ],
  },
  {
    id: "inv_19",
    number: "FAC-2026-0019",
    clientId: "cli_04",
    status: "paid",
    daysAgoIssued: 9,
    termDays: 15,
    paymentMethod: "Orange Money",
    items: [
      { description: "Module prise de rendez-vous patients", quantity: 1, unitPrice: 450000 },
    ],
  },
  {
    id: "inv_18",
    number: "FAC-2026-0018",
    clientId: "cli_07",
    status: "sent",
    daysAgoIssued: 28,
    termDays: 15, // En retard de 13 jours
    partialPaidAmount: 150000,
    paymentMethod: "Wave",
    items: [
      { description: "Développement calculateur tarifaire", quantity: 2, unitPrice: 180000 },
      { description: "Hébergement & supervision cloud", quantity: 1, unitPrice: 80000 },
    ],
  },
  {
    id: "inv_17",
    number: "FAC-2026-0017",
    clientId: "cli_08",
    status: "paid",
    daysAgoIssued: 12,
    termDays: 15,
    paymentMethod: "Wave",
    items: [
      { description: "Site vitrine & prise de contact sécurisée", quantity: 1, unitPrice: 270000 },
    ],
  },
  {
    id: "inv_16",
    number: "FAC-2026-0016",
    clientId: "cli_06",
    status: "paid",
    daysAgoIssued: 14,
    termDays: 0,
    paymentMethod: "Wave",
    items: [
      { description: "Catalogue digital & commande WhatsApp", quantity: 1, unitPrice: 140000 },
    ],
  },
  {
    id: "inv_15",
    number: "FAC-2026-0015",
    clientId: "cli_01",
    status: "sent",
    daysAgoIssued: 34,
    termDays: 30, // En retard de 4 jours
    items: [
      { description: "Accompagnement SEO technique Q4", quantity: 2, unitPrice: 110000 },
    ],
  },
  {
    id: "inv_14",
    number: "FAC-2026-0014",
    clientId: "cli_02",
    status: "paid",
    daysAgoIssued: 42,
    termDays: 15,
    paymentMethod: "Virement bancaire",
    items: [
      { description: "Application mobile suivi récoltes", quantity: 4, unitPrice: 225000 },
    ],
  },
  {
    id: "inv_13",
    number: "FAC-2026-0013",
    clientId: "cli_05",
    status: "paid",
    daysAgoIssued: 65,
    termDays: 30,
    paymentMethod: "Virement bancaire",
    items: [
      { description: "Connecteur ERP douane & facturation", quantity: 3, unitPrice: 250000 },
    ],
  },
  {
    id: "inv_12",
    number: "FAC-2026-0012",
    clientId: "cli_04",
    status: "paid",
    daysAgoIssued: 120,
    termDays: 15,
    paymentMethod: "Orange Money",
    items: [
      { description: "Portail intranet médical & docs", quantity: 2, unitPrice: 310000 },
    ],
  },
];

export function getMockInvoices(referenceDate = new Date()): Invoice[] {
  return SEED_SPECS.map((spec) => buildSeedInvoice(spec, referenceDate));
}

export function filterInvoicesByPeriod(
  invoices: Invoice[],
  period: DashboardPeriod,
  referenceDate = new Date()
): Invoice[] {
  const daysLimit = period === "month" ? 30 : period === "quarter" ? 90 : 365;
  return invoices.filter((inv) => {
    const issued = parseISODate(inv.issueDate);
    if (Number.isNaN(issued.getTime())) return false;
    const diffDays = (referenceDate.getTime() - issued.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= -1 && diffDays <= daysLimit;
  });
}

export function getMockDashboardStats(
  period: DashboardPeriod,
  referenceDate = new Date()
): DashboardStats {
  const all = getMockInvoices(referenceDate);
  const scoped = filterInvoicesByPeriod(all, period, referenceDate);

  const nonCancelled = scoped.filter((inv) => inv.effectiveStatus !== "cancelled");
  const billedInvoices = nonCancelled.filter((inv) => inv.status !== "draft");

  const totalBilled = billedInvoices.reduce((acc, inv) => acc + inv.total, 0);
  const totalPaid = billedInvoices.reduce((acc, inv) => acc + inv.amountPaid, 0);
  const totalPending = billedInvoices.reduce((acc, inv) => acc + inv.balanceDue, 0);

  const overdueInvoices = nonCancelled.filter((inv) => inv.effectiveStatus === "overdue");
  const totalOverdue = overdueInvoices.reduce((acc, inv) => acc + inv.balanceDue, 0);

  const paidCount = nonCancelled.filter((inv) => inv.effectiveStatus === "paid").length;
  const sentCount = nonCancelled.filter((inv) => inv.effectiveStatus === "sent").length;
  const draftCount = nonCancelled.filter((inv) => inv.effectiveStatus === "draft").length;

  const collectionRate =
    totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;

  return {
    period,
    invoiceCount: nonCancelled.length,
    totalBilled,
    totalPaid,
    totalPending,
    totalOverdue,
    overdueCount: overdueInvoices.length,
    paidCount,
    sentCount,
    draftCount,
    collectionRate,
  };
}
