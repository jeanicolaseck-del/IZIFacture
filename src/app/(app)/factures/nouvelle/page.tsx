import type { Metadata } from "next";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { getStoreCompany, listClients } from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nouvelle facture",
};

export default async function NewInvoicePage() {
  const [company, clients] = await Promise.all([
    getStoreCompany(),
    listClients(),
  ]);

  return <InvoiceForm company={company} clients={clients} />;
}
