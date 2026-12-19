import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintableInvoiceClient } from "@/components/invoices/PrintableInvoiceClient";
import {
  getClientById,
  getInvoiceById,
  getStoreCompany,
} from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  try {
    const invoice = await getInvoiceById(params.id);
    return {
      title: invoice?.number ? `Imprimer ${invoice.number}` : "Imprimer la facture",
    };
  } catch {
    return { title: "Imprimer la facture" };
  }
}

export default async function PrintInvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const invoice = await getInvoiceById(params.id);
  if (!invoice) {
    notFound();
  }

  const [company, client] = await Promise.all([
    getStoreCompany(),
    getClientById(invoice.clientId),
  ]);

  return (
    <PrintableInvoiceClient
      company={company}
      client={client}
      invoice={invoice}
    />
  );
}
