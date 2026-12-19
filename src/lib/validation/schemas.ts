import { z } from "zod";
import type { PaymentMethod } from "@/types";

export const PAYMENT_METHODS: readonly [PaymentMethod, ...PaymentMethod[]] = [
  "Wave",
  "Orange Money",
  "MTN MoMo",
  "Virement bancaire",
  "Espèces",
];

export const upsertClientSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Le nom du client est obligatoire.").max(160),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.string().email().safeParse(v).success, {
      message: "Adresse email invalide.",
    })
    .default(""),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(240).default(""),
  city: z.string().trim().max(80).default("Dakar"),
  country: z.string().trim().max(80).default("Sénégal"),
  taxId: z.string().trim().max(80).optional(),
});

export const invoiceItemInputSchema = z.object({
  description: z.string().trim().min(1, "Chaque ligne doit avoir une description.").max(400),
  quantity: z.number().positive("La quantité doit être supérieure à 0.").max(100000),
  unitPrice: z.number().int().min(0, "Le prix unitaire ne peut pas être négatif."),
});

export const saveInvoiceSchema = z.object({
  id: z.string().uuid().optional(),
  clientId: z.string().uuid("Veuillez sélectionner un client valide."),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date d'émission invalide."),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date d'échéance invalide."),
  discountType: z.enum(["amount", "percent"]).default("amount"),
  discountValue: z.number().min(0).default(0),
  vatRate: z.number().min(0).max(100).optional(),
  vatExempt: z.boolean().default(false),
  notes: z.string().max(2000).optional(),
  items: z.array(invoiceItemInputSchema).min(1, "Ajoutez au moins une ligne de facture."),
  action: z.enum(["draft", "send"]),
});

export const storedStatusSchema = z.enum(["draft", "sent", "paid", "cancelled"]);

export const recordPaymentSchema = z.object({
  invoiceId: z.string().uuid(),
  amount: z.number().int().positive("Le montant doit être positif."),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  method: z.enum(PAYMENT_METHODS).default("Wave"),
  reference: z.string().max(120).optional(),
});

export const updateCompanySchema = z.object({
  name: z.string().trim().min(1, "Le nom de l'entreprise est obligatoire.").max(160),
  address: z.string().trim().max(240).default(""),
  city: z.string().trim().max(80).default("Dakar"),
  country: z.string().trim().max(80).default("Sénégal"),
  phone: z.string().trim().max(40).default(""),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.string().email().safeParse(v).success, {
      message: "Adresse email invalide.",
    })
    .default(""),
  taxId: z.string().trim().max(80).optional(),
  logoPath: z.string().nullable().optional(),
  vatRate: z.number().min(0).max(100),
  invoicePrefix: z.string().trim().min(1).max(12),
  defaultTermsDays: z.number().int().min(0).max(365),
  footerNote: z.string().max(1000).default(""),
  paymentMethods: z.array(z.enum(PAYMENT_METHODS)).min(1),
});
