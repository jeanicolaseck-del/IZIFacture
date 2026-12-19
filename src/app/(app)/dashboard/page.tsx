import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getStoreCompany, listInvoices } from "@/lib/data/supabase-store";
import { toISODate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export default async function DashboardPage() {
  const referenceDate = new Date();
  const [company, invoices] = await Promise.all([
    getStoreCompany(),
    listInvoices(),
  ]);

  return (
    <DashboardClient
      company={company}
      invoices={invoices}
      referenceDateISO={toISODate(referenceDate)}
    />
  );
}
