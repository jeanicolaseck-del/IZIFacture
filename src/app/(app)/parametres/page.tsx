import type { Metadata } from "next";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { getStoreCompany } from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paramètres",
};

export default async function SettingsPage() {
  const company = await getStoreCompany();
  return <SettingsClient company={company} />;
}
