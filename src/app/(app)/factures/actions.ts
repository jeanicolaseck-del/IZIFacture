"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  deleteInvoiceById,
  saveInvoice,
  setInvoiceStatus,
  type SaveInvoiceInput,
} from "@/lib/data/supabase-store";
import {
  saveInvoiceSchema,
  storedStatusSchema,
} from "@/lib/validation/schemas";
import type { Invoice, StoredInvoiceStatus } from "@/types";

export async function saveInvoiceAction(
  input: SaveInvoiceInput
): Promise<{ ok: true; invoice: Invoice } | { ok: false; error: string }> {
  try {
    const parsed = saveInvoiceSchema.parse(input);
    const invoice = await saveInvoice(parsed);
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    revalidatePath(`/factures/${invoice.id}`);
    return { ok: true, invoice };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        ok: false,
        error: err.issues[0]?.message ?? "Données de facture invalides.",
      };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la facture.",
    };
  }
}

export async function setInvoiceStatusAction(
  id: string,
  status: StoredInvoiceStatus
): Promise<{ ok: true; invoice: Invoice } | { ok: false; error: string }> {
  try {
    const validId = z.string().uuid("Identifiant de facture invalide.").parse(id);
    const validStatus = storedStatusSchema.parse(status);
    const invoice = await setInvoiceStatus(validId, validStatus);
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    revalidatePath(`/factures/${validId}`);
    return { ok: true, invoice };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { ok: false, error: err.issues[0]?.message ?? "Statut invalide." };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de changer le statut.",
    };
  }
}

export async function deleteInvoiceAction(
  id: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const validId = z.string().uuid("Identifiant de facture invalide.").parse(id);
    const deleted = await deleteInvoiceById(validId);
    if (!deleted) {
      return { ok: false, error: "Facture introuvable." };
    }
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de supprimer la facture.",
    };
  }
}
