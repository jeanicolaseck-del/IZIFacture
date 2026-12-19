"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  updateStoreCompany,
  uploadCompanyLogo,
  type UpdateCompanyInput,
} from "@/lib/data/supabase-store";
import { updateCompanySchema } from "@/lib/validation/schemas";
import type { Company } from "@/types";

export async function updateCompanyAction(
  input: UpdateCompanyInput
): Promise<{ ok: true; company: Company } | { ok: false; error: string }> {
  try {
    const parsed = updateCompanySchema.parse(input);
    const company = await updateStoreCompany(parsed);
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    revalidatePath("/factures/nouvelle");
    revalidatePath("/clients");
    revalidatePath("/parametres");
    return { ok: true, company };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        ok: false,
        error: err.issues[0]?.message ?? "Paramètres invalides.",
      };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer les paramètres.",
    };
  }
}

export async function uploadCompanyLogoAction(
  formData: FormData
): Promise<{ ok: true; logoUrl: string } | { ok: false; error: string }> {
  try {
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, error: "Aucun fichier sélectionné." };
    }
    const logoUrl = await uploadCompanyLogo(file);
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    revalidatePath("/parametres");
    return { ok: true, logoUrl };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Échec du téléversement du logo.",
    };
  }
}
