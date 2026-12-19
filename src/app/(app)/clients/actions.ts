"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  deleteClientById,
  upsertClient,
  type UpsertClientInput,
} from "@/lib/data/supabase-store";
import { upsertClientSchema } from "@/lib/validation/schemas";
import type { Client } from "@/types";

export async function upsertClientAction(
  input: UpsertClientInput
): Promise<{ ok: true; client: Client } | { ok: false; error: string }> {
  try {
    const parsed = upsertClientSchema.parse(input);
    const client = await upsertClient(parsed);
    revalidatePath("/clients");
    revalidatePath("/factures");
    revalidatePath("/factures/nouvelle");
    revalidatePath("/dashboard");
    return { ok: true, client };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        ok: false,
        error: err.issues[0]?.message ?? "Données client invalides.",
      };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer le client.",
    };
  }
}

export async function deleteClientAction(
  id: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const validId = z.string().uuid("Identifiant client invalide.").parse(id);
    const res = await deleteClientById(validId);
    if (!res.ok) {
      return { ok: false, error: res.error ?? "Suppression impossible." };
    }
    revalidatePath("/clients");
    revalidatePath("/factures");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Suppression client impossible.",
    };
  }
}
