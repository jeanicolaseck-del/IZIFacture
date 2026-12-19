import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import {
  getInvoiceById,
  getStoreCompany,
  listClients,
} from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier la facture",
};

export default async function EditInvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const invoice = await getInvoiceById(params.id);
  if (!invoice) {
    notFound();
  }

  const [company, clients] = await Promise.all([
    getStoreCompany(),
    listClients(),
  ]);

  return (
    <InvoiceForm
      company={company}
      clients={clients}
      initialInvoice={invoice}
    />
  );
}
