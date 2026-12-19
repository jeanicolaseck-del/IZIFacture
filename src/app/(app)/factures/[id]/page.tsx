import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceDetailClient } from "@/components/invoices/InvoiceDetailClient";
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
      title: invoice?.number ?? "Détail facture",
    };
  } catch {
    return { title: "Détail facture" };
  }
}

export default async function InvoiceDetailPage({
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
    <InvoiceDetailClient
      company={company}
      client={client}
      invoice={invoice}
    />
  );
}
